# 대만 이민서 TWAC 사용자 매뉴얼(PDF, twac.immigration.gov.tw/files/7f314150-...pdf) 모바일 화면 그림에 빨간 표시.
# 이메일 인증 뒤 화면은 인증코드 요청 없이 직접 찍을 수 없어 공식 매뉴얼 그림을 쓴다.
# 사용법: python3 -I annotate-taiwan-manual.py
import subprocess, tempfile, os
from PIL import Image, ImageDraw, ImageFont

FONT = '/home/user/card-news/fonts/Pretendard-Bold.otf'
RED = (225, 20, 30)
SRC = '/home/user/card-news/blog/screens/taiwan-manual-src/twac-user-manual.pdf'
OUT = '/home/user/card-news/blog/screens/taiwan-guide/'
RAW = '/home/user/card-news/blog/screens/'
K = 2.7

tmp = tempfile.mkdtemp()
subprocess.run(['pdfimages', '-j', '-f', '7', '-l', '16', SRC, tmp + '/im'], check=True)


def load(name):
    im = Image.open(os.path.join(tmp, name)).convert('RGB')
    return im.resize((1170, int(im.height * 1170 / im.width)), Image.LANCZOS)


def ann(n, im, ops, keep=None):
    cut = (lambda x: x.crop((0, keep[0], x.width, keep[1]))) if keep else (lambda x: x)
    cut(im).save(RAW + f'taiwan-{n:02d}.png')
    d = ImageDraw.Draw(im)
    f = ImageFont.truetype(FONT, int(14 * K))
    for op in ops:
        t = op[0]
        if t == 'u':
            _, x1, x2, y = op
            d.rectangle([x1, y, x2, y + int(3 * K)], fill=RED)
        elif t == 'box':
            _, x1, y1, x2, y2 = op
            p = int(3 * K)
            d.rounded_rectangle([x1 - p, y1 - p, x2 + p, y2 + p], radius=int(9 * K), outline=RED, width=int(3 * K))
        elif t == 'pill':
            _, txt, x, cy, anc = op
            bb = d.textbbox((0, 0), txt, font=f)
            tw = bb[2] - bb[0]
            th = int(14 * K)
            px, py = int(9 * K), int(7 * K)
            w, h = tw + 2 * px, th + 2 * py
            L = x if anc == 'l' else (x - w if anc == 'r' else x - w // 2)
            T = int(cy - h / 2)
            d.rounded_rectangle([L, T, L + w, T + h], radius=int(6 * K), fill=RED)
            d.text((L + px, T + h / 2), txt, font=f, fill='white', anchor='lm')
    im = cut(im)
    im.save(OUT + f'{n:02d}.png')
    print(n, im.size)


# 06 입국자 정보(국적~비자 유형)
ann(6, load('im-020.ppm'), [
    ('u', 56, 300, 88), ('pill', '한국(KOR) 선택', 1110, 60, 'r'),
    ('u', 56, 580, 380), ('pill', '출생 국가', 1110, 350, 'r'),
    ('u', 56, 578, 788), ('pill', '출생 도시 (필수 아님)', 1110, 670, 'r'),
    ('u', 56, 508, 1082), ('pill', '거주 국가', 1110, 1050, 'r'),
    ('box', 624, 1404, 1008, 1516), ('pill', '무비자면 No VISA', 1110, 1340, 'r'),
])
# 07 비자 유형: No VISA 선택 후 목록
ann(7, load('im-023.ppm'), [
    ('box', 630, 136, 1024, 252), ('pill', '무비자 입국', 1060, 300, 'r'),
    ('u', 50, 284, 412), ('pill', '목록에서 무비자(Visa-Exempt)', 1120, 385, 'r'),
])
# 08 여행 정보
ann(8, load('im-050.ppm'), [
    ('pill', '3단계: 여행 정보', 1100, 480, 'r'),
    ('u', 96, 904, 1214), ('pill', '대만 도착 항공편명', 1078, 1290, 'r'),
    ('u', 96, 1028, 1596), ('pill', '대만 출국(귀국) 항공편명', 1078, 1670, 'r'),
    ('u', 96, 994, 1980), ('pill', '대만 출국 날짜 (일/월/년)', 900, 2060, 'r'),
    ('u', 96, 438, 2362), ('pill', '방문 목적 (관광 등)', 1100, 2330, 'r'),
], keep=(160, 2518))
# 09 확인(리뷰) 화면: 선언 체크 후 SUBMIT
ann(9, load('im-065.ppm'), [
    ('box', 150, 1745, 1015, 2000), ('pill', '서약 내용 읽고 체크', 1080, 2040, 'r'),
    ('box', 350, 2218, 1122, 2328), ('pill', 'SUBMIT = 최종 제출', 736, 2150, 'c'),
    ('pill', '수정은 EDIT', 20, 2418, 'l'),
], keep=(1300, 2542))
