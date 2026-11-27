# 캔버스와 게시 위치

| 출력 ID | 작업 캔버스 | 실제로 쓸 곳 |
|---|---|---|
| naver | 1080×1080 | 본문에 사진으로 올린 뒤 대표 사진으로 지정한다. 정방형 앨범 목록에 맞춘 제작 크기다. [네이버 대표 사진](https://help.naver.com/service/5593/contents/15464?lang=ko&osType=COMMONOS) · [앨범형 노출](https://help.naver.com/service/5593/contents/15235?lang=ko&osType=PC) |
| youtube · yt-hd | 3840×2160 · 1280×720 | 16:9 맞춤 썸네일. 전자는 YouTube의 권장 해상도이며 후자는 스튜디오가 제공하는 경량 변형이다. [YouTube 고객센터](https://support.google.com/youtube/answer/72431?hl=ko) |
| threads | 1080×1350 | 이미지 게시물 또는 첫 번째 첨부 이미지로 사용한다. 4:5는 편집기 기본값이다. 텍스트 단독 글은 이미지 표지가 필요할 때만 추가한다. [Threads 사진·캐러셀 안내](https://about.fb.com/news/2024/10/find-your-community-with-new-threads-educational-insights/) |
| instagram · ig-square | 1080×1350 · 1080×1080 | 사진 게시물이나 캐러셀 첫 장. 피드에서 원하는 구도에 따라 4:5 또는 1:1을 선택한다. [Instagram 사진 해상도 도움말](https://help.instagram.com/1631821640426723) |
| shorts | 2160×3840 | 9:16 맞춤 쇼츠 썸네일. 인증 계정은 데스크톱 YouTube Studio에서 업로드할 수 있다. 영상 내 타이틀 프레임으로도 사용할 수 있다. [YouTube 고객센터](https://support.google.com/youtube/answer/72431?hl=ko) |
| reels · reel-cover | 1080×1920 · 420×654 | 전자는 세로 원본과 같은 구도로 만드는 고해상도 작업판, 후자는 커버 변형이다. 프로필과 피드의 표시 상태는 실제 앱의 자르기 미리보기에서 확인한다. [Instagram 릴스 크기 도움말](https://help.instagram.com/1038071743007909) |

위젯의 점선은 중앙 정사각형 크롭을 가정한 작업 가이드다. 가이드는 다운로드 이미지에서 빠진다. 다른 규격은 위젯의 ‘사용자 규격 추가’에서 가로·세로 128~4096px로 지정한다.

전용 템플릿은 Threads와 인스타그램 피드에서 4:5, 쇼츠와 릴스에서 9:16으로 시작한다. 원본이 가로·정방형이어도 비교 왼쪽은 원래 비율로 보여 주고, 오른쪽 제작 캔버스는 내보낼 규격으로 배치한다. 편집용 사진의 원문과 사용 조건은 자산별로 확인할 수 있다. 버전 1 프로젝트의 기본 우주인 사진에는 NASA AS11-40-5903을 사용한다. [예제 사진 크레디트](photos.json) · [NASA 사진](https://eol.jsc.nasa.gov/SearchPhotos/photo.pl?frame=5903&mission=AS11&roll=40)
