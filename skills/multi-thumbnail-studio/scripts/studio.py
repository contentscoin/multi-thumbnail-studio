"""Build the offline Framepress editor and optionally render its selected formats."""

import argparse
import base64
import binascii
import json
import math
import os
from pathlib import Path
import re
import shutil
import sys
from tempfile import NamedTemporaryFile
from zipfile import BadZipFile, ZipFile


ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"
REFERENCES = ROOT / "references"
FORMAT_ID = re.compile(r"[a-z][a-z0-9_-]{0,44}")
DATA_IMAGE = re.compile(r"data:image/(png|jpeg|webp);base64,(.*)", re.I | re.S)


def fail(message):
    raise ValueError(message)


def read_json(path):
    def no_constant(value):
        fail(f"{path}: JSON 숫자 {value}는 사용할 수 없습니다.")

    try:
        return json.loads(path.read_text(encoding="utf-8-sig"), parse_constant=no_constant)
    except json.JSONDecodeError as exc:
        fail(f"{path}: JSON {exc.lineno}행 {exc.colno}열을 확인하세요 ({exc.msg}).")


def mime_type(data):
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "png"
    if data.startswith(b"\xff\xd8\xff"):
        return "jpeg"
    if data.startswith(b"RIFF") and data[8:12] == b"WEBP":
        return "webp"
    return None


def embed_image(path):
    data = path.read_bytes()
    kind = mime_type(data)
    if not kind:
        fail(f"{path}: PNG, JPEG, WebP 파일을 사용하세요.")
    return f"data:image/{kind};base64," + base64.b64encode(data).decode("ascii")


def check_image(value, label):
    if value is None:
        return
    match = DATA_IMAGE.fullmatch(value) if isinstance(value, str) else None
    if not match:
        fail(f"{label}: PNG, JPEG, WebP data URL 또는 null을 사용하세요.")
    try:
        data = base64.b64decode("".join(match[2].split()), validate=True)
    except (binascii.Error, ValueError):
        fail(f"{label}: base64 인코딩을 확인하세요.")
    if mime_type(data) != match[1].lower():
        fail(f"{label}: 이미지 형식과 내용이 일치하지 않습니다.")


def object_fields(value, allowed, label):
    if not isinstance(value, dict):
        fail(f"{label}: JSON 객체가 필요합니다.")
    unexpected = set(value) - set(allowed)
    if unexpected:
        fail(f"{label}: 알 수 없는 항목 {', '.join(sorted(unexpected))}")


def range_fields(data, ranges, label):
    for key, (low, high) in ranges.items():
        if key not in data:
            continue
        v = data[key]
        if type(v) not in (int, float) or not math.isfinite(v) or not low <= v <= high:
            fail(f"{label}.{key}: {low}~{high} 범위의 숫자가 필요합니다.")


def enum_field(data, key, options, label):
    if key in data and data[key] not in options:
        fail(f"{label}.{key}: {', '.join(map(str, options))} 중 하나를 사용하세요.")


def color_field(data, key, label):
    if key in data and not (isinstance(data[key], str) and re.fullmatch("#[0-9a-fA-F]{6}", data[key])):
        fail(f"{label}.{key}: #RRGGBB 색상을 사용하세요.")


def validate_project(spec, definitions, styles):
    object_fields(spec, ("version", "title", "subtitle", "brief", "primaryImage", "active",
                         "selected", "fileType", "formats"), "프로젝트")
    version = spec.get("version", 1)
    if type(version) is not int or version not in (1, 2):
        fail("version: 숫자 1 또는 2가 필요합니다.")
    for key in ("title", "subtitle", "brief"):
        if key in spec and not isinstance(spec[key], str):
            if version != 2 or spec[key] is not None:
                expected = "문자열 또는 null" if version == 2 else "문자열"
                fail(f"{key}: {expected} 값이 필요합니다.")
    check_image(spec.get("primaryImage"), "primaryImage")
    enum_field(spec, "fileType", ("png", "jpeg"), "프로젝트")
    patches = spec.get("formats", {})
    if not isinstance(patches, dict):
        fail("formats: 규격 ID별 객체가 필요합니다.")
    ids = {d["id"] for d in definitions} | patches.keys()
    enum_field(spec, "active", sorted(ids), "프로젝트")
    selected = spec.get("selected", [d["id"] for d in definitions if d.get("on")])
    if (not isinstance(selected, list) or not all(isinstance(i, str) and i in ids for i in selected)
            or len(selected) != len(set(selected))):
        fail("selected: 중복 없는 등록 규격 ID 배열을 사용하세요.")
    frame = {"x": (-8192, 8192), "y": (-8192, 8192), "width": (1, 16384)}
    image_limits = {**frame, "height": (1, 16384), "zoom": (100, 500),
                    "focusX": (0, 100), "focusY": (0, 100),
                    "secondaryFocusX": (0, 100), "secondaryFocusY": (0, 100)}
    text_limits = {**frame, "size": (1, 4096), "lineHeight": (.6, 3), "stroke": (0, 96)}
    for fid, patch in patches.items():
        if not FORMAT_ID.fullmatch(fid) or fid in ("constructor", "prototype"):
            fail(f"formats.{fid}: a-z로 시작하는 1~45자의 영소문자·숫자·밑줄·하이픈 ID가 필요합니다.")
        object_fields(patch, ("label", "template", "width", "height", "background", "accent",
                              "shade", "image", "layers", "arrow"), fid)
        if "label" in patch and not (isinstance(patch["label"], str) and patch["label"].strip()):
            fail(f"{fid}.label: 이름이 필요합니다.")
        enum_field(patch, "template", [s["id"] for s in styles], fid)
        range_fields(patch, {"width": (128, 4096), "height": (128, 4096), "shade": (0, 95)}, fid)
        for key in ("width", "height"):
            if key in patch and not float(patch[key]).is_integer():
                fail(f"{fid}.{key}: 정수 픽셀이 필요합니다.")
        for key in ("background", "accent"):
            color_field(patch, key, fid)
        im = patch.get("image", {})
        object_fields(im, (*image_limits, "fit", "src", "secondarySrc", "usePrimaryOnRight", "rotation"), f"{fid}.image")
        enum_field(im, "rotation", (0, 180), f"{fid}.image")
        if "usePrimaryOnRight" in im and type(im["usePrimaryOnRight"]) is not bool:
            fail(f"{fid}.image.usePrimaryOnRight: true 또는 false가 필요합니다.")
        range_fields(im, image_limits, f"{fid}.image")
        enum_field(im, "fit", ("cover", "contain"), f"{fid}.image")
        check_image(im.get("src"), f"{fid}.image.src")
        check_image(im.get("secondarySrc"), f"{fid}.image.secondarySrc")
        if "arrow" in patch:
            limits = dict.fromkeys(("startX", "startY", "endX", "endY"), (0, 100))
            object_fields(patch["arrow"], limits, f"{fid}.arrow")
            range_fields(patch["arrow"], limits, f"{fid}.arrow")
        layers = patch.get("layers", {})
        object_fields(layers, ("title", "subtitle"), f"{fid}.layers")
        for key, layer in layers.items():
            loc = f"{fid}.layers.{key}"
            object_fields(layer, (*text_limits, "color", "weight", "family", "align",
                                  "visible", "text"), loc)
            range_fields(layer, text_limits, loc)
            color_field(layer, "color", loc)
            enum_field(layer, "weight", (400, 600, 700, 900), loc)
            enum_field(layer, "family", ("sans", "serif", "mono", "display", "book"), loc)
            enum_field(layer, "align", ("left", "center", "right"), loc)
            if "visible" in layer and not isinstance(layer["visible"], bool):
                fail(f"{loc}.visible: true 또는 false가 필요합니다.")
            if layer.get("text") is not None and not isinstance(layer["text"], str):
                fail(f"{loc}.text: 문자열 또는 null이 필요합니다.")
    return selected


def font_css(asset_url=None):
    fonts_dir = ASSETS / "fonts"
    faces = (
        ("Frame Display", "BlackHanSans-Regular.woff2", "blackhansans-OFL.txt"),
        ("Frame Book", "GowunBatang-Bold.woff2", "gowunbatang-OFL.txt"),
    )
    result = []
    for family, font_file, license_file in faces:
        font_path = fonts_dir / font_file
        if asset_url:
            url = asset_url(font_path)
        else:
            data = base64.b64encode(font_path.read_bytes()).decode("ascii")
            url = f"data:font/woff2;base64,{data}"
        license_text = (fonts_dir / license_file).read_text(encoding="utf-8-sig")
        result.append(f"/* {font_file}\n{license_text}\n*/")
        result.append(
            f"@font-face {{font-family:'{family}';font-style:normal;font-weight:100 900;"
            f"src:url({url}) format('woff2');}}"
        )
    return "\n".join(result)


def make_bundle(spec, definitions, styles, asset_url=None):
    photos = read_json(REFERENCES / "photos.json")
    preview_path = REFERENCES / "comparison-previews.json"
    image_url = asset_url or embed_image
    bundle = {
        "demo": image_url(ASSETS / "apollo.jpg"),
        "demos": {photo["key"]: image_url(ASSETS / photo["file"]) for photo in photos},
        "photos": photos,
        "designRefs": read_json(REFERENCES / "design-sources.json"),
        "referencePreviews": read_json(preview_path) if not asset_url and preview_path.is_file() else {},
        "platformStudies": read_json(REFERENCES / "platform-studies.json"),
        "formats": definitions, "styles": styles,
        "records": read_json(REFERENCES / "corpus.json"),
        "scopes": read_json(REFERENCES / "scopes.json"),
        "project": spec or None,
    }
    # Raw script text ends at </script> even for type="application/json".
    safe_json = (json.dumps(bundle, ensure_ascii=False, separators=(",", ":"), allow_nan=False)
                 .replace("&", "\\u0026").replace("<", "\\u003c").replace(">", "\\u003e"))
    replacements = {
        "/*__STUDIO_CSS__*/": font_css(asset_url) + "\n" + "\n".join(
            (ASSETS / name).read_text(encoding="utf-8-sig") for name in ("studio.css", "comparison.css")),
        "/*__STUDIO_JS__*/": "\n".join((ASSETS / file).read_text(encoding="utf-8-sig")
                                      for file in ("engine.js", "editorial.js", "workshop.js",
                                                   "feed-presets.js", "vertical-presets.js",
                                                   "feed-expansion.js", "vertical-expansion.js",
                                                   "comparison.js", "ui.js")),
        "__STUDIO_BUNDLE__": safe_json,
    }
    template = (ASSETS / "studio.html").read_text(encoding="utf-8-sig")
    for token in replacements:
        if template.count(token) != 1:
            fail(f"studio.html: {token} 자리 표시자가 하나 필요합니다.")
    return re.sub("|".join(map(re.escape, replacements)), lambda m: replacements[m[0]], template)


def temporary_output(target):
    target.parent.mkdir(parents=True, exist_ok=True)
    with NamedTemporaryFile(dir=target.parent, suffix=".tmp", delete=False) as stream:
        return Path(stream.name)


def write_html(target, html):
    temp = temporary_output(target)
    try:
        temp.write_text(html, encoding="utf-8")
        os.replace(temp, target)
    finally:
        temp.unlink(missing_ok=True)


def launch_browser(chromium):
    candidates = [("Chromium", {})]
    candidates.extend((name, {"channel": name}) for name in ("chrome", "msedge"))
    for name in ("chromium", "chromium-browser", "google-chrome"):
        if path := shutil.which(name):
            candidates.append((path, {"executable_path": path}))
    last_error = ""
    for name, kwargs in candidates:
        try:
            return chromium.launch(headless=True, **kwargs)
        except Exception as exc:
            last_error = f"{name}: {str(exc).splitlines()[0]}"
    fail("로컬 Chrome·Edge 또는 Playwright Chromium을 열 수 없습니다. "
         f"HTML의 ZIP 내보내기를 사용할 수 있습니다. ({last_error})")


def render_zip(html_path, target, expected):
    try:
        from playwright.sync_api import Error, sync_playwright
    except ImportError:
        fail("자동 ZIP 출력에는 Python playwright가 필요합니다. 생성한 HTML을 열어 "
             "‘ZIP 내보내기’를 누르거나 playwright와 로컬 Chromium/Chrome/Edge를 준비하세요.")
    temp = temporary_output(target)
    diagnostics = []
    try:
        with sync_playwright() as playwright:
            browser = launch_browser(playwright.chromium)
            try:
                page = browser.new_page(accept_downloads=True)
                page.on("pageerror", lambda err: diagnostics.append(str(err)))
                page.goto(html_path.resolve().as_uri(), wait_until="load", timeout=45000)
                page.wait_for_function("() => !!window.framepress", timeout=15000)
                page.evaluate("""() => Promise.race([window.framepress.ready,
                    new Promise((_, reject) => setTimeout(() => reject(Error('편집기 준비 시간 초과')),45000))
                ]).then(() => true)""")
                with page.expect_download(timeout=150000) as event:
                    batch = page.evaluate("() => window.framepress.batch()")
                event.value.save_as(temp)
                for warning in (batch or {}).get("warnings", []):
                    print(f"배치 확인: {warning}", file=sys.stderr)
            finally:
                browser.close()
        with ZipFile(temp) as archive:
            actual = {p for p in archive.namelist() if p.lower().endswith((".png", ".jpg", ".jpeg"))}
            if actual != expected:
                fail(f"내보낸 파일 목록이 선택한 규격과 다릅니다. 예상 {sorted(expected)}, 결과 {sorted(actual)}")
            corrupt = archive.testzip()
            if corrupt:
                fail(f"생성된 ZIP 파일을 확인할 수 없습니다: {corrupt}")
        os.replace(temp, target)
    except Error as exc:
        detail = diagnostics[-1] if diagnostics else str(exc).splitlines()[0]
        fail(f"브라우저 출력에 실패했습니다. HTML을 열어 상태를 확인하세요. {detail}")
    finally:
        temp.unlink(missing_ok=True)


def set_templates(spec, entries, definitions, styles):
    """Switch layouts while retaining the format's dimensions and user content."""
    if not entries:
        return
    defaults = {d["id"]: d["legacy" if spec.get("version") == 1 else "template"] for d in definitions}
    formats = spec.setdefault("formats", {})
    style_ids = {s["id"] for s in styles}
    choices = {}
    for entry in entries:
        fid, separator, name = entry.partition("=")
        if not separator or name not in style_ids or fid not in (defaults.keys() | formats.keys()):
            fail(f"--template {entry}: 등록된 규격ID=템플릿ID가 필요합니다. --list-templates로 확인하세요.")
        choices[fid] = name
    for fid, name in choices.items():
        current = formats.get(fid, {})
        if current.get("template", defaults.get(fid, "split")) == name:
            continue
        target = {k: current[k] for k in ("label", "width", "height") if k in current}
        target["template"] = name
        image = current.get("image", {})
        target["image"] = {k: image[k] for k in ("src", "secondarySrc", "usePrimaryOnRight") if k in image}
        target["layers"] = {k: {"text": v["text"]} for k, v in current.get("layers", {}).items() if "text" in v}
        formats[fid] = target
    spec.setdefault("active", next(iter(choices)))


def run():
    parser = argparse.ArgumentParser(description="프레임프레스 단일 HTML 생성 및 선택 규격 일괄 출력")
    parser.add_argument("--html", type=Path, default=Path("thumbnail-studio.html"), help="편집기 출력 경로")
    parser.add_argument("--project", type=Path, help="저장한 전체 또는 부분 프로젝트 JSON")
    parser.add_argument("--title", help="공통 제목")
    parser.add_argument("--subtitle", help="공통 보조 문구")
    parser.add_argument("--brief", help="생성 이미지 지시문에 쓸 피사체·분위기")
    parser.add_argument("--image", type=Path, help="공통 PNG·JPEG·WebP 이미지")
    parser.add_argument("--format-image", metavar="ID=FILE", action="append", default=[],
                        help="규격별 대체 이미지. 여러 번 지정 가능")
    parser.add_argument("--second-image", metavar="ID=FILE", action="append", default=[],
                        help="두 사진을 쓰는 템플릿의 오른쪽 이미지")
    parser.add_argument("--format", choices=("png", "jpeg"), help="내보낼 이미지 형식")
    parser.add_argument("--select", help="내보낼 규격 ID를 쉼표로 연결")
    parser.add_argument("--list-templates", action="store_true", help="템플릿 ID, 기본 규격, 이름을 표시")
    parser.add_argument("--template", metavar="FORMAT=STYLE", action="append", default=[],
                        help="규격별 템플릿 지정. 여러 번 사용 가능")
    parser.add_argument("--zip", type=Path, help="선택한 규격을 브라우저에서 ZIP으로 렌더링")
    args = parser.parse_args()
    styles = read_json(ASSETS / "styles.json")
    if args.list_templates:
        print("템플릿 ID\t기본 규격\t이름")
        for style in styles:
            print(style["id"], style.get("format", "공통"), style["name"], sep="\t")
        return
    spec = read_json(args.project) if args.project else {}
    if not isinstance(spec, dict):
        fail("프로젝트 최상위에 JSON 객체가 필요합니다.")
    definitions = read_json(ASSETS / "formats.json")
    validate_project(spec, definitions, styles)
    set_templates(spec, args.template, definitions, styles)
    assets_read = [path for path in (args.project, args.image) if path]
    for key, value in (("title", args.title), ("subtitle", args.subtitle), ("brief", args.brief),
                       ("fileType", args.format)):
        if value is not None:
            spec[key] = value
    if args.image:
        spec["primaryImage"] = embed_image(args.image)
    if args.select is not None:
        spec["selected"] = [part.strip() for part in args.select.split(",")]
    registered = {d["id"] for d in definitions} | spec.get("formats", {}).keys()
    defaults = {d["id"]: d["template"] for d in definitions}
    paired_styles = {s["id"] for s in styles if s.get("secondaryImage")}
    for flag, key, entries in (("--format-image", "src", args.format_image),
                               ("--second-image", "secondarySrc", args.second_image)):
        for entry in entries:
            fid, separator, filename = entry.partition("=")
            if not separator or not filename or fid not in registered:
                fail(f"{flag} {entry}: 등록된 ID=파일경로를 사용하세요.")
            fmt = spec.setdefault("formats", {}).setdefault(fid, {})
            if key == "secondarySrc" and fmt.get("template", defaults.get(fid)) not in paired_styles:
                fail(f"{fid}: 오른쪽 사진을 지원하는 템플릿을 지정하세요.")
            source = Path(filename)
            assets_read.append(source)
            fmt.setdefault("image", {})[key] = embed_image(source)
    selected = validate_project(spec, definitions, styles)
    if args.zip and not selected:
        fail("ZIP으로 내보낼 규격을 --select 또는 프로젝트 selected에 지정하세요.")
    destinations = [p.resolve() for p in (args.html, args.zip) if p]
    if (len(set(destinations)) != len(destinations)
            or set(destinations).intersection(p.resolve() for p in assets_read)):
        fail("입력 파일, HTML 출력, ZIP 출력에는 서로 다른 경로를 지정하세요.")
    write_html(args.html, make_bundle(spec, definitions, styles))
    print(args.html.resolve(), flush=True)
    if args.zip:
        base = {d["id"]: d for d in definitions}
        ext = "jpg" if spec.get("fileType") == "jpeg" else "png"
        names = set()
        for fid in selected:
            settings = {**base.get(fid, {}), **spec.get("formats", {}).get(fid, {})}
            width, height = (int(settings.get(k, 1080)) for k in ("width", "height"))
            names.add(f"{fid}_{width}x{height}.{ext}")
        render_zip(args.html, args.zip, names)
        print(args.zip.resolve())


if __name__ == "__main__":
    try:
        run()
    except (ValueError, OSError, BadZipFile) as error:
        print(f"오류: {error}", file=sys.stderr)
        sys.exit(2)
