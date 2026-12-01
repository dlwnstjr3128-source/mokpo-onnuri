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
- **첫 화면 큰 영어 글자**: `bigWord: "ONNURI"` 를 바꾸면 됩니다. 글자 수에 맞춰 크기가 저절로 맞춰집니다.
- **사역 화면**: `ministries` 안의 `en`(크게 나오는 영어 단어), `title`, `text`, `photo`(배경 사진 주소)
- **사진 바꾸기**: `heroPhoto`(첫 화면), `visitPhoto`(오시는 길 배경)에 사진 주소를 넣습니다.
  교회 사진을 `images` 폴더에 올리고 `"images/사진이름.jpg"` 처럼 적어도 됩니다.

## 홈페이지 주소
https://dlwnstjr3128-source.github.io/mokpo-onnuri/

## 새가족 · 교제 사진 올리는 법
1. 깃허브에서 `images` 폴더를 누르고, 오른쪽 위 **Add file → Upload files**로 사진을 올립니다. (파일 이름은 영어·숫자로. 예: `newfamily-1.jpg`)
2. `content.js`의 `fellowship` → `photos` 안에 한 줄을 적습니다.
   `{ photo: "images/newfamily-1.jpg", caption: "새가족 환영회", date: "2026-12-06" },`
3. **Commit changes**를 누르면 1~2분 뒤 홈페이지에 나옵니다. 사진을 누르면 크게 보입니다.

## 설교 영상
유튜브 채널에 새 영상을 올리면 홈페이지 '최근 영상'에 저절로 나옵니다. 따로 고칠 것이 없습니다.
