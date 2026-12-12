"""포스트 JSON의 각 카드에 있는 photo_query로 Unsplash 사진을 찾아 내려받고
photo / credit 필드를 채워 넣습니다. (Unsplash API 가이드라인: 사용 시 download_location 호출. 출처는 사용자 결정에 따라 "Unsplash"만 표기, 작가 정보는 JSON photo_meta에 기록)

사용법: python3 fetch_photos.py posts/2026-12-12.json
인증: Authorization 헤더는 클라우드 프록시가 주입 (로컬 실행 시 UNSPLASH_ACCESS_KEY 사용)
"""
import json, os, sys, urllib.request, urllib.parse

API = "https://api.unsplash.com"
KEY = os.environ.get("UNSPLASH_ACCESS_KEY")


def get(url, raw=False):
    req = urllib.request.Request(url, headers={"Accept-Version": "v1", "User-Agent": "card-news/1.0"})
    if KEY and url.startswith(API):
        req.add_header("Authorization", f"Client-ID {KEY}")
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read() if raw else json.load(r)


def main(src):
    post = json.load(open(src, encoding="utf-8"))
    name = os.path.splitext(os.path.basename(src))[0]
    pdir = os.path.join(os.path.dirname(src), name + "_photos")
    os.makedirs(pdir, exist_ok=True)
    square = post.get("size") == "square"  # 네이버 블로그용 정사각형
    used = set()
    credits = []
    for i, c in enumerate(post["cards"]):
        q = c.get("photo_query")
        if c.get("photo") or not (q or c.get("photo_id")):
            continue
        if c.get("photo_id"):
            p = get(f"{API}/photos/{c['photo_id']}")
        else:
            qs = urllib.parse.urlencode({"query": q, "per_page": 10, "orientation": "squarish" if square else "portrait", "content_filter": "high"})
            res = get(f"{API}/search/photos?{qs}")["results"]
            if not res:
                qs = urllib.parse.urlencode({"query": q, "per_page": 10, "content_filter": "high"})
                res = get(f"{API}/search/photos?{qs}")["results"]
            res = [r for r in res if r["id"] not in used]
            place = [w.lower() for w in c.get("photo_place", [])]
            p = None
            if place:  # 촬영 위치가 실제 장소와 맞는 사진만 사용 (최대 5장 확인)
                for r in res[:5]:
                    d = get(f"{API}/photos/{r['id']}")
                    loc = json.dumps(d.get("location") or {}, ensure_ascii=False).lower()
                    if any(w in loc for w in place):
                        p = d
                        break
            elif res:
                p = res[0]
            if not p:
                print(f"[{i}] 조건에 맞는 사진 없음: {q} {place}", file=sys.stderr)
                c["photo_missing"] = True
                continue
        used.add(p["id"])
        img = get(p["urls"]["raw"] + ("&w=2160&h=2160" if square else "&w=2160&h=2700") + "&fit=crop&crop=entropy&fm=jpg&q=92", raw=True)
        fn = os.path.join(pdir, f"{i + 1:02d}.jpg")
        open(fn, "wb").write(img)
        get(p["links"]["download_location"])  # 다운로드 집계(가이드라인 필수)
        author = p["user"]["name"]
        c["photo"] = os.path.relpath(fn, os.path.dirname(src))
        c["credit"] = "Photo: Unsplash"
        c["photo_meta"] = {"id": p["id"], "location": (p.get("location") or {}).get("name"), "page": p["links"]["html"], "author": author,
                           "author_url": p["user"]["links"]["html"], "desc": p.get("alt_description")}
        credits.append(author)
        print(f"[{i}] {q} → {p['id']} by {author} ({p.get('alt_description')})")
    if credits:
        line = "photo by Unsplash"
        cap = post.get("caption", "")
        if "Unsplash" not in cap:
            post["caption"] = cap.rstrip() + "\n\n" + line
    json.dump(post, open(src, "w", encoding="utf-8"), ensure_ascii=False, indent=2)


if __name__ == "__main__":
    main(sys.argv[1])
