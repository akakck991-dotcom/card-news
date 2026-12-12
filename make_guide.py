"""포스트 JSON의 guide 필드로 DM용 가이드 페이지를 만든다.
docs/guide/index.html (최신, 매니챗 DM 고정 링크) + docs/guide/<이름>.html (보관)
사용: python3 make_guide.py posts/2026-12-19.json
"""
import json, sys, os, html, urllib.parse

src = sys.argv[1]
post = json.load(open(src, encoding="utf-8"))
g = post["guide"]
name = os.path.splitext(os.path.basename(src))[0]
e = html.escape

def maps(q):
    return "https://www.google.com/maps/search/?api=1&query=" + urllib.parse.quote(q)

places = "".join(f"""
<section class="card">
  <div class="tag">{e(p.get('country',''))}</div>
  <h2>{e(p['name'])}</h2>
  <dl>
    {f'<dt>추천 시기</dt><dd>{e(p["best_time"])}</dd>' if p.get('best_time') else ''}
    {f'<dt>꿀팁</dt><dd>{e(p["tip"])}</dd>' if p.get('tip') else ''}
  </dl>
  <a class="map" href="{maps(p['maps_query'])}" target="_blank" rel="noopener">구글맵에서 보기</a>
</section>""" for p in g["places"])

checklist = "".join(f"<li>{e(c)}</li>" for c in g.get("checklist", []))
sources = "".join(f'<li><a href="{e(s["url"])}" target="_blank" rel="noopener">{e(s["name"])}</a></li>' for s in g.get("sources", []))

page = f"""<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(g['title'])} | World Traveler</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css">
<style>
*{{box-sizing:border-box}}body{{margin:0;font-family:Pretendard,-apple-system,sans-serif;background:#f4f5f7;color:#1c2333;line-height:1.6}}
header{{background:#14213d;color:#fff;padding:32px 20px 28px}}header small{{opacity:.7;letter-spacing:.08em}}
header h1{{margin:6px 0 0;font-size:24px;line-height:1.35}}header p{{margin:10px 0 0;opacity:.85;font-size:15px}}
main{{max-width:640px;margin:0 auto;padding:16px}}
.card{{background:#fff;border-radius:16px;padding:20px;margin:12px 0;box-shadow:0 1px 3px rgba(0,0,0,.06)}}
.tag{{display:inline-block;font-size:12px;font-weight:600;color:#14213d;background:#e8ecf5;border-radius:99px;padding:2px 10px}}
h2{{margin:8px 0 6px;font-size:20px}}dl{{margin:0}}dt{{font-size:13px;font-weight:700;color:#5a6478;margin-top:8px}}dd{{margin:2px 0 0;font-size:15px}}
.map{{display:block;text-align:center;margin-top:14px;padding:11px;border-radius:10px;background:#14213d;color:#fff;text-decoration:none;font-weight:600}}
h3{{font-size:18px;margin:4px 0 8px}}ul{{margin:0;padding-left:20px}}li{{margin:6px 0}}
.src a{{color:#3556a8}}footer{{text-align:center;font-size:13px;color:#8a93a6;padding:24px 0 40px}}
</style></head><body>
<header><small>WORLD TRAVELER GUIDE</small><h1>{e(g['title'])}</h1>{f'<p>{e(g["intro"])}</p>' if g.get('intro') else ''}</header>
<main>
{places}
{f'<section class="card"><h3>출발 전 체크리스트</h3><ul>{checklist}</ul></section>' if checklist else ''}
{f'<section class="card src"><h3>공식 출처</h3><ul>{sources}</ul><p style="font-size:13px;color:#8a93a6;margin:10px 0 0">입국 규정은 바뀔 수 있으니 출발 전 공식 사이트에서 다시 확인하세요.</p></section>' if sources else ''}
</main>
<footer>@world_traveler_._ · 매일 여행정보</footer>
</body></html>"""

os.makedirs("docs/guide", exist_ok=True)
for out in (f"docs/guide/{name}.html", "docs/guide/index.html"):
    open(out, "w", encoding="utf-8").write(page)
    print("wrote", out)
