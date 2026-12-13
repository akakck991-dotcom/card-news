# card-news

여행 정보 인스타그램 카드뉴스 자동 제작·게시

- `render.js` : 포스트 JSON → 1080x1350 JPEG 카드 (Pretendard, 사진형 레이아웃)
- `fetch_photos.py` : Unsplash 실사 사진 검색·다운로드 (촬영 위치 확인, 출처 Unsplash 표기)
- `publish.py` : 캐러셀 게시 + 댓글 작성 (Instagram Graph API)
- `DAILY_PROMPT.md` : 매일 제작 지시문
- `blog/YYYY-MM-DD-*.json` + 같은 이름 폴더의 JPEG : 네이버 블로그 정보성 글용 이미지 (`"size": "square"`, 1440x1440, `"overlay": "label"`=작은 라벨만 / `"none"`=사진만)
- `posts/YYYY-MM-DD*.json` + 같은 이름 폴더의 JPEG : 게시물 기록

```bash
python3 fetch_photos.py posts/<날짜>.json
node render.js posts/<날짜>.json
IMAGE_BASE_URL=https://raw.githubusercontent.com/akakck991-dotcom/card-news/main python3 publish.py posts/<날짜>.json
```

폰트: Pretendard (SIL Open Font License, `fonts/Pretendard-LICENSE.txt`)
사진: Unsplash License (출처 Unsplash 표기, 작가 정보는 각 포스트 JSON의 photo_meta에 기록)
