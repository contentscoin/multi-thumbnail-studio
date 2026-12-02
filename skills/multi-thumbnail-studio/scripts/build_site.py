"""Build a static public gallery. Personal projects stay in the standalone editor."""

import argparse
import hashlib
from pathlib import Path

from studio import ASSETS, make_bundle, read_json, write_html


def build(output):
    media = output / "media"
    media.mkdir(parents=True, exist_ok=True)

    def publish(path):
        data = path.read_bytes()
        digest = hashlib.sha256(data).hexdigest()[:12]
        name = f"{path.stem}.{digest}{path.suffix}"
        (media / name).write_bytes(data)
        return "media/" + name

    html = make_bundle({}, read_json(ASSETS / "formats.json"), read_json(ASSETS / "styles.json"), publish)
    write_html(output / "index.html", html)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Framepress 공개 위젯 정적 사이트 생성")
    parser.add_argument("output", type=Path, help="생성할 사이트 디렉터리")
    build(parser.parse_args().output)
