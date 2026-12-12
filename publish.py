"""카드뉴스 캐러셀을 Instagram API(Instagram 로그인 방식)로 게시합니다.

사용법:
  python3 publish.py posts/2026-12-12.json

환경 변수:
  IG_USER_ID     인스타그램 계정 ID(숫자)
  IG_TOKEN       액세스 토큰 (클라우드 세션에서는 프록시가 자동 주입하므로 아무 값이나 가능)
  IMAGE_BASE_URL 이미지 공개 URL 앞부분, 예: https://raw.githubusercontent.com/<user>/<repo>/main
                 → <IMAGE_BASE_URL>/posts/2026-12-12/01.jpg 형태로 접근 가능해야 함
  IG_API_VER     기본 v23.0
"""
import json, os, sys, time, glob, urllib.request, urllib.parse

API = f"https://graph.facebook.com/{os.environ.get('IG_API_VER', 'v23.0')}"
UID = os.environ.get("IG_USER_ID", "17841463910767124")
TOKEN = os.environ.get("IG_TOKEN")  # 없으면 프록시가 Authorization 헤더를 주입
BASE = os.environ["IMAGE_BASE_URL"].rstrip("/")


def call(method, path, **params):
    if TOKEN:
        params["access_token"] = TOKEN
    data = urllib.parse.urlencode(params).encode()
    url = f"{API}/{path}"
    if method == "GET":
        req = urllib.request.Request(url + "?" + data.decode())
    else:
        req = urllib.request.Request(url, data=data, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        sys.exit(f"API 오류 {e.code} {path}: {e.read().decode()}")


def wait_ready(cid):
    for _ in range(30):
        s = call("GET", cid, fields="status_code").get("status_code")
        if s == "FINISHED":
            return
        if s in ("ERROR", "EXPIRED"):
            sys.exit(f"컨테이너 {cid} 상태: {s}")
        time.sleep(5)
    sys.exit(f"컨테이너 {cid} 준비 시간 초과")


def main(src):
    post = json.load(open(src, encoding="utf-8"))
    name = os.path.splitext(os.path.basename(src))[0]
    imgs = sorted(glob.glob(os.path.join(os.path.dirname(src), name, "*.jpg")))
    if not 2 <= len(imgs) <= 10:
        sys.exit(f"캐러셀 이미지는 2~10장이어야 합니다 (현재 {len(imgs)}장)")
    children = []
    for p in imgs:
        url = f"{BASE}/posts/{name}/{os.path.basename(p)}"
        c = call("POST", f"{UID}/media", image_url=url, is_carousel_item="true")
        children.append(c["id"])
        print("item", url, c["id"])
    for c in children:
        wait_ready(c)
    car = call("POST", f"{UID}/media", media_type="CAROUSEL",
               children=",".join(children), caption=post.get("caption", ""))
    wait_ready(car["id"])
    res = call("POST", f"{UID}/media_publish", creation_id=car["id"])
    print("게시 완료 media id:", res["id"])
    comment = post.get("comment") or os.environ.get("IG_COMMENT")
    if comment:
        time.sleep(5)
        c = call("POST", f"{res['id']}/comments", message=comment)
        print("댓글 작성 완료 comment id:", c.get("id"), "(고정은 앱에서 직접)")
        reply = post.get("comment_reply")
        if reply and c.get("id"):
            time.sleep(3)
            r = call("POST", f"{c['id']}/replies", message=reply)
            print("대댓글(해시태그) 작성 완료 id:", r.get("id"))
    info = call("GET", res["id"], fields="permalink")
    print("링크:", info.get("permalink"))


if __name__ == "__main__":
    main(sys.argv[1])
