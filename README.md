# 목포온누리교회 홈페이지 관리 방법

## 내용 고치기 (휴대폰·컴퓨터 모두 가능)
1. 깃허브 저장소에 들어갑니다: https://github.com/dlwnstjr3128-source/mokpo-onnuri
2. `content.js` 파일을 누릅니다.
3. 오른쪽 위 연필(✏️) 단추를 누릅니다.
4. 따옴표 `" "` 안의 글자만 바꿉니다. (따옴표·쉼표는 그대로)
5. 초록색 **Commit changes** 단추를 누릅니다.
6. 1~2분 뒤 홈페이지에 반영됩니다.

## 자주 하는 일
- **예배 시간**: `worship` 안의 `time: ""` 에 `"오전 11:00"` 처럼 적기
- **설교 영상 올리기**: `sermons` 안에 한 줄 추가
  `{ title: "제목", date: "2026-12-06", text: "본문", youtube: "영상번호" },`
  (유튜브 주소 `youtube.com/watch?v=ABC123` 에서 `ABC123` 부분)
- **교회 소식**: `news` 맨 위에 한 줄 추가
- **목사님 사진**: `images` 폴더에 사진 올리고 `photo: "images/pastor.jpg"`

## 홈페이지 주소
https://dlwnstjr3128-source.github.io/mokpo-onnuri/
