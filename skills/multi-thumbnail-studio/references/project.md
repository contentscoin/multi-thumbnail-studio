# 프레임프레스 프로젝트

편집기의 **프로젝트 저장**은 공통 문구, 모든 규격의 픽셀 좌표, 사진과 생성 이미지를 JSON에 담는다. 새 요청에서는 필요한 값만 쓴 부분 JSON으로 시작해도 된다. 생략한 값은 선택한 템플릿과 출력 크기에서 계산한다. 최종 편집 상태를 복원할 때는 편집기에서 저장한 전체 JSON을 쓴다.

버전 2에서 공통 제목이나 보조 문구의 값이 `null`이면 선택한 디자인의 예문을 사용한다. `""`를 지정하면 해당 문구가 사라진다. 규격 전용 `layers.title.text`와 `layers.subtitle.text`는 공통 문구보다 우선한다. 버전 1 저장본은 기존 여섯 템플릿과 좌표, 문구, 이미지를 사용해 다시 열 수 있다.

## 여러 규격에 스타일 복사

웹 위젯에서 한 규격의 디자인을 여러 채널에 적용하려면 원본 규격을 편집한 뒤 **출력 규격**에서 받을 규격을 체크한다. **스타일 → 다른 규격에 스타일 복사**에 대상 목록이 표시된다. ‘체크한 규격에 적용’을 누르면 템플릿·색·서체·배치를 복사한다. 편집 중인 규격은 체크 상태와 관계없이 원본으로 사용한다. 각 규격에서 직접 입력한 문구와 불러온 사진을 보존하며, 되돌리기 한 번으로 이번 복사 전체를 취소할 수 있다. 같은 체크 목록을 미리보기와 ZIP 출력에도 사용한다.

## 명령줄

스킬 폴더에서 다음 예시를 실행한다. 다른 디렉터리에서 실행할 때는 `scripts/studio.py`에 설치된 경로를 넣는다. 입력 이미지와 출력 경로는 명령을 실행한 디렉터리를 기준으로 해석한다.

```powershell
python scripts/studio.py --html .\campaign.html --project .\campaign.json --image .\main.jpg --format-image "shorts=.\portrait.webp" --select youtube,shorts --format jpeg --zip .\thumbnails.zip
```

- `--html`만 지정하면 Python 표준 라이브러리로 독립 실행 HTML을 만든다. 파일을 브라우저에서 열면 카드 선택·이미지 교체·개별 저장·ZIP 저장을 할 수 있다. HTML에는 편집용 예제 사진이 포함된다. 비교 원본은 공개 웹 주소에서 불러온다. 원본 선택은 비교 보기에만 적용되고 오른쪽 제작 캔버스만 이미지로 내보낸다.
- `--zip`은 같은 HTML을 Python Playwright와 로컬 Chromium·Chrome·Edge 중 하나로 열어 선택한 규격을 렌더링한다. 저장한 ZIP의 파일 목록과 CRC를 확인한다. 브라우저가 없는 환경에서도 HTML을 전달해 다른 컴퓨터에서 열 수 있다.
- `--title`, `--subtitle`, `--brief`, `--format`, `--select`를 지정하면 같은 이름에 해당하는 프로젝트 값을 덮어쓴다. `--format`은 `png`와 `jpeg`를 지원한다.
- `--image`는 공통 이미지를 지정한다. `--format-image ID=경로`는 특정 규격 이미지를 지정하며 여러 번 쓸 수 있다. 파일 내용을 HTML에 포함하므로 원본 경로가 바뀌어도 열 수 있다. 공통 이미지와 규격 전용 이미지를 함께 지정하면 해당 규격은 전용 이미지를 쓴다.
- 두 사진을 사선으로 나란히 놓는 릴스 템플릿은 위젯의 **이미지 → 오른쪽 사진 불러오기**에서 두 번째 사진을 지정한다. CLI에서는 해당 템플릿을 지정한 프로젝트와 함께 `--format-image "reels=left.jpg" --second-image "reels=right.jpg"`를 사용한다. ‘같은 사진을 두 장면에 사용’을 누르면 기본 분할 방식으로 돌아간다.

## 부분 프로젝트 예시

아래 예시는 유튜브 가로형에 전용 제목을 두고 쇼츠에는 공통 제목을 가운데로 정렬한다. 쇼츠에 쓸 별도 세로 생성 이미지는 위 명령의 `--format-image`로 넣는다. `brief`는 편집기가 이미지 생성용 지시문을 구성할 때 사용하는 텍스트다.

```json
{
  "version": 2,
  "title": "비 온 뒤의 숲",
  "subtitle": "강원도 숲길 산책",
  "brief": "이른 아침 숲길. 안개 사이로 나무가 보이고 왼쪽에는 어두운 여백.",
  "active": "youtube",
  "selected": ["youtube", "shorts"],
  "fileType": "jpeg",
  "formats": {
    "youtube": {
      "template": "travel-journal",
      "width": 1920,
      "height": 1080,
      "background": "#17332B",
      "accent": "#E8C983",
      "image": {"x": 900, "y": 0, "width": 1020, "height": 1080, "focusX": 65, "focusY": 42, "zoom": 115},
      "layers": {
        "title": {"text": "비가 그친\n숲으로", "x": 100, "y": 250, "width": 770, "size": 138, "weight": 900, "color": "#FFF4DC"},
        "subtitle": {"x": 105, "y": 800, "size": 42}
      }
    },
    "shorts": {
      "template": "shorts-hook-stage",
      "width": 1080,
      "height": 1920,
      "layers": {
        "title": {"x": 70, "y": 210, "width": 940, "size": 110, "align": "center", "lineHeight": 1.15},
        "subtitle": {"visible": false}
      }
    }
  }
}
```

## 필드와 단위

좌표는 최종 출력의 좌상단에서 오른쪽·아래쪽으로 증가한다. 이미지 프레임과 텍스트 위치·크기는 전부 출력 픽셀이다. 규격 수치만 바꾸는 경우 템플릿의 기본 배치는 새 크기로 계산한다. 직접 지정한 픽셀 좌표는 입력값 그대로 적용한다.

| 범위 | 필드 | 동작 |
|---|---|---|
| 프로젝트 | `version`, `active`, `selected`, `fileType` | 새 프로젝트는 버전 2다. 버전 1 저장 파일도 열 수 있다. 현재 편집 규격과 ZIP에 담을 규격은 별도다. |
| 프로젝트 | `title`, `subtitle`, `brief`, `primaryImage` | 버전 2의 공통 문구·브리프가 null이면 선택한 디자인의 예문을 사용한다. 빈 문자열은 빈 값으로 유지한다. 사진을 지정하지 않으면 디자인의 예제 사진이 보인다. |
| 규격 | `label`, `width`, `height`, `template` | 폭·높이는 각각 128~4096 정수 픽셀. 현재 제공하는 ID와 템플릿은 [출력 규격](../assets/formats.json)과 [템플릿 목록](../assets/styles.json)에서 확인한다. |
| 규격 | `background`, `accent`, `shade` | 배경색과 템플릿 장식색은 `#RRGGBB`. 사진 음영은 0~95%. |
| 규격의 `image` | `src`, `x`, `y`, `width`, `height`, `fit` | `cover`는 프레임을 채우고 `contain`은 이미지 전체를 보인다. 프레임 바깥은 잘린다. `src: null`이면 공통 이미지를 쓴다. |
| 규격의 `image` | `focusX`, `focusY`, `zoom` | 초점 범위는 0~100%, 중심은 50%. 확대는 100~500%. |
| ‘위에서 내려온 얼굴’의 `image` | `rotation` | 0 또는 180도. ‘사진 180° 돌리기’를 사용하면 사진 프레임과 글자의 위치를 유지하면서 사진만 뒤집는다. |
| 두 사진을 쓰는 규격의 `image` | `secondarySrc`, `secondaryFocusX`, `secondaryFocusY`, `usePrimaryOnRight` | 오른쪽에 쓸 PNG·JPEG·WebP의 전체 data URL과 가로·세로 초점(0~100%). 견본은 두 사진을 사용한다. 주 사진만 교체하거나 `usePrimaryOnRight`를 켜면 주 사진 하나를 두 구도로 자른다. 오른쪽 사진을 따로 지정하면 그 사진을 사용한다. |
| 화살표 해설 규격의 `arrow` | `startX`, `startY`, `endX`, `endY` | 사진 프레임 안에서의 시작점과 화살촉 위치다. 0은 왼쪽 또는 위쪽, 100은 오른쪽 또는 아래쪽이며 편집기의 스타일 탭에서 조정할 수 있다. |
| `layers.title`·`layers.subtitle` | `text`, `visible`, `x`, `y`, `width`, `size` | `text: null`이면 공통 문구 또는 디자인 예문 사용. `visible`로 표시를 조절한다. `x`, `y`는 텍스트 상자의 좌상단, `width`는 자동 줄바꿈 영역, `size`는 글자 크기다. |
| 각 텍스트 레이어 | `color`, `align`, `family`, `weight`, `lineHeight`, `stroke` | 색상은 `#RRGGBB`. 정렬은 `left/center/right`, 글꼴은 `sans/serif/mono/display/book`. `display`는 검은고딕(Black Han Sans), `book`은 고운바탕(Gowun Batang)이다. 굵기는 400·600·700·900, 행간은 0.6~3배, 외곽선 두께는 0~96px. |

JSON에서 사진을 직접 교체할 때는 `primaryImage` 또는 `formats.<id>.image.src`에 `data:image/jpeg;base64,…` 등의 **전체** data URL을 넣는다. PNG·JPEG·WebP를 지원한다. 일반 파일 경로나 원격 URL을 쓰려면 먼저 이미지를 로컬에 준비해 `--image` 또는 `--format-image`로 전달한다. 규격 ID를 추가하려면 `formats` 아래에 `newsletter`처럼 영소문자로 시작하는 ID를 만들고 이름·폭·높이·템플릿을 지정한 뒤 `selected`에도 넣는다.
