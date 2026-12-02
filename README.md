# Framepress · 썸네일 스튜디오

**[브라우저에서 썸네일 스튜디오 열기 →](https://contentscoin.github.io/multi-thumbnail-studio/)**

[화살표 해설 쇼츠 열기](https://contentscoin.github.io/multi-thumbnail-studio/?template=shorts-arrow-note) · [두 얼굴 사선 릴스 열기](https://contentscoin.github.io/multi-thumbnail-studio/?template=reels-diagonal-duo)

Codex에서 네이버 블로그, 유튜브, 쓰레드, 인스타그램 피드, 쇼츠, 릴스용 썸네일을 편집하고 PNG·JPEG로 일괄 출력하는 스킬입니다. 쓰레드·인스타 피드·쇼츠·릴스에는 플랫폼별 전용 템플릿 7종씩 있습니다.

## 위젯으로 첫 썸네일 만들기

1. 플랫폼과 템플릿을 고르고 왼쪽 원본과 오른쪽 시안을 비교합니다.
2. **비교하며 편집**을 눌러 내 사진과 문구를 넣습니다. 캔버스에서 글자를 끌거나 편집 도구에서 위치와 크기를 지정합니다.
3. 출력할 규격을 체크합니다. 여러 규격에 같은 디자인을 쓰려면 **스타일** 탭에서 체크한 규격에 적용합니다. **ZIP 내보내기**로 이미지 묶음을, **프로젝트 저장**으로 다음에 이어서 편집할 JSON을 받습니다.

사진 교체와 이미지 출력은 브라우저 안에서 처리합니다. 원본 레퍼런스는 해당 사이트에서 불러옵니다.

[![위젯에서 한 번에 확인한 여섯 가지 플랫폼별 출력 시안](docs/format-preview.webp)](https://contentscoin.github.io/multi-thumbnail-studio/)

## Codex에서 설치

Codex에서 다음 요청을 실행합니다.

> $skill-installer로 contentscoin/multi-thumbnail-studio 저장소의 skills/multi-thumbnail-studio를 설치해줘.

새 대화에서 `$multi-thumbnail-studio`를 호출하고 플랫폼, 문구, 사진을 지정합니다.

## 직접 실행

```sh
python skills/multi-thumbnail-studio/scripts/studio.py --html framepress.html
```

생성한 HTML을 브라우저에서 엽니다. 위젯은 로컬에서 편집과 ZIP 다운로드를 지원합니다. 원본 비교 이미지는 제공 사이트의 공개 주소에서 불러오며, 열리지 않으면 원 게시물 링크를 표시합니다. CLI에서 ZIP을 만들려면 Python Playwright와 로컬 Chromium·Chrome·Edge 중 하나가 필요합니다.

규격별 디자인을 명령줄에서 고를 수도 있습니다.

```sh
python skills/multi-thumbnail-studio/scripts/studio.py --list-templates
python skills/multi-thumbnail-studio/scripts/studio.py --template shorts=shorts-arrow-note --template reels=reels-diagonal-duo --select shorts,reels --html campaign.html --zip thumbnails.zip
```

- [스킬 사용법](skills/multi-thumbnail-studio/SKILL.md)
- [템플릿 및 설계 근거](skills/multi-thumbnail-studio/references/design.md)
- [예제 사진 출처와 라이선스](skills/multi-thumbnail-studio/references/photos.json). 사진을 제작 규격에 맞게 자르고 리사이즈했으며 일부 사진에 문구와 그래픽을 합성했습니다.
- [검은고딕 라이선스](skills/multi-thumbnail-studio/assets/fonts/blackhansans-OFL.txt) · [고운바탕 라이선스](skills/multi-thumbnail-studio/assets/fonts/gowunbatang-OFL.txt)
