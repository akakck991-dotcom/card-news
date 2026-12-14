# Visit Japan Web 모바일 캡처(사용자 촬영, 672px 폭)에 빨간 주석을 얹는다.
# 사용법: python3 -I annotate-japan-vjw-user.py <캡처 폴더> [번호 ...]
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

FONT = '/home/user/card-news/fonts/Pretendard-Bold.otf'
RED = (225, 20, 30)
OUT = '/home/user/card-news/blog/screens/japan-vjw-user/'
K = 1.6


def run(n, src, ops, keep=None, cuts=()):
    im = Image.open(SRC + src).convert('RGB')
    d = ImageDraw.Draw(im)
    f = ImageFont.truetype(FONT, int(14 * K))
    for op in ops:
        t = op[0]
        if t == 'mask':  # 불투명 가림 상자
            _, x1, y1, x2, y2, label = op
            d.rectangle([x1, y1, x2, y2], fill=(225, 225, 225))
            d.text(((x1 + x2) / 2, (y1 + y2) / 2), label, font=f, fill=(110, 110, 110), anchor='mm')
        elif t == 'pix':  # 모자이크 후 흐림
            _, x1, y1, x2, y2, label = op
            reg = im.crop((x1, y1, x2, y2))
            w, h = reg.size
            reg = reg.resize((max(1, w // 40), max(1, h // 40)), Image.BILINEAR).resize((w, h), Image.NEAREST)
            reg = reg.filter(ImageFilter.GaussianBlur(12))
            im.paste(reg, (x1, y1))
            d = ImageDraw.Draw(im)
            bb = d.textbbox((0, 0), label, font=f)
            cx, cy = (x1 + x2) / 2, (y1 + y2) / 2
            tw = bb[2] - bb[0]
            d.rounded_rectangle([cx - tw / 2 - 14, cy - 22, cx + tw / 2 + 14, cy + 22], radius=10, fill=(90, 90, 90))
            d.text((cx, cy), label, font=f, fill='white', anchor='mm')
        elif t == 'u':
            _, x1, x2, y = op
            d.rectangle([x1, y, x2, y + int(3 * K)], fill=RED)
        elif t == 'box':
            _, x1, y1, x2, y2 = op
            p = int(4 * K)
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
    # 남길 세로 구간 = keep 범위에서 cuts(빈 여백) 제거
    y0, y1 = keep or (0, im.height)
    parts, cur = [], y0
    for a, b in sorted(cuts):
        if a > cur:
            parts.append((cur, a))
        cur = max(cur, b)
    if cur < y1:
        parts.append((cur, y1))
    H = sum(b - a for a, b in parts)
    out = Image.new('RGB', (im.width, H), 'white')
    y = 0
    for a, b in parts:
        out.paste(im.crop((0, a, im.width, b)), (0, y))
        y += b - a
    out.save(OUT + f'{n:02d}.png')
    print(n, src, out.size)


J = [
 (1, '01_login.png', [('box', 329, 76, 464, 104), ('pill', '한국어 선택', 480, 90, 'l'),
   ('pill', '계정이 있으면 이메일·비밀번호로 로그인', 624, 426, 'r'),
   ('box', 48, 618, 624, 674), ('pill', '처음이면 여기', 624, 588, 'r')], (0, 760)),
 (2, '02_signup_terms.png', [('box', 40, 224, 330, 314), ('pill', '두 항목 모두 체크', 350, 269, 'l'),
   ('box', 340, 857, 640, 913), ('pill', '체크하면 다음 활성화', 640, 828, 'r')], None, [(340, 790)]),
 (3, '03_signup_form.png', [('box', 32, 198, 640, 254), ('pill', '이메일 주소', 620, 226, 'r'),
   ('box', 30, 303, 296, 341), ('pill', '10자 이상', 640, 298, 'r'), ('pill', '대·소문자+숫자+기호', 640, 346, 'r'),
   ('box', 32, 714, 334, 790), ('pill', '사람입니다 체크 (hCaptcha)', 640, 752, 'r')]),
 (4, '06_home.png', [('box', 25, 165, 633, 239), ('pill', '① 본인 여권 정보 등록', 250, 202, 'l'),
   ('box', 25, 255, 633, 329), ('pill', '가족과 가면 동반가족 추가', 250, 292, 'l'),
   ('box', 25, 503, 289, 551), ('pill', '② 여행 일정 등록', 310, 527, 'l')], (0, 600)),
 (5, '07_family_list.png', [('box', 32, 266, 149, 314), ('pill', '가족 여권 정보 추가', 170, 290, 'l'),
   ('u', 32, 244, 366), ('pill', '대표 포함 최대 11명', 262, 356, 'l')], None, [(390, 840)]),
 (6, '09_procedure_type2.png', [('box', 344, 264, 640, 320), ('pill', '한국 여권이면 없음', 640, 228, 'r'),
   ('box', 344, 408, 640, 464), ('pill', '재입국 허가 없으면 없음', 640, 500, 'r'),
   ('box', 340, 857, 640, 913)], None, [(530, 840)]),
 (7, '10_reg_method.png', [('box', 32, 264, 640, 320), ('pill', '권장: 여권을 카메라로 읽기', 570, 292, 'r'),
   ('box', 32, 338, 640, 394), ('pill', '안 되면 직접 입력', 620, 366, 'r'),
   ('box', 340, 857, 640, 913)], None, [(450, 840)]),
 (8, '12_passport_form_filled.png', [('box', 25, 266, 633, 530), ('pill', '여권과 똑같이 영문으로', 633, 236, 'r'),
   ('pill', '국적 선택', 585, 606, 'r'), ('pill', '연·월·일 목록에서 선택', 130, 664, 'l'),
   ('box', 25, 710, 633, 946),
   ('pill', '미리 넣어두면 이후 입력이 편하다', 633, 1000, 'r'),
   ('box', 333, 1382, 633, 1438)]),
 (9, '13_passport_confirm.png', [('box', 569, 242, 633, 270), ('box', 569, 511, 633, 539),
   ('pill', '틀린 곳은 편집', 555, 525, 'r'),
   ('box', 320, 555, 640, 780), ('pill', '여권과 한 번 더 대조', 640, 630, 'r'),
   ('box', 333, 991, 633, 1047)], (180, 1079)),
 (10, '15_visa_question.png', [('box', 344, 210, 640, 266), ('pill', '무비자 입국이면 없음', 640, 302, 'r')], (0, 340)),
 (11, '19_trip_form_filled.png', [('pill', '여행 이름은 자유', 620, 246, 'r'),
   ('box', 25, 326, 633, 382), ('pill', '일본 도착 날짜', 580, 354, 'r'),
   ('box', 25, 560, 633, 616), ('pill', '항공사는 목록에서 선택', 590, 588, 'r'),
   ('box', 25, 692, 633, 748), ('pill', '편명은 숫자만 (LJ383 → 383)', 620, 720, 'r'),
   ('box', 25, 844, 633, 900), ('pill', '출발 공항', 620, 872, 'r')], (110, 945)),
 (12, '21_stay_filled.png', [('box', 25, 272, 633, 328), ('pill', '우편번호 7자리', 620, 300, 'r'),
   ('box', 457, 341, 633, 366), ('pill', '누르면 주소 자동 입력', 440, 354, 'r'),
   ('box', 25, 418, 633, 690), ('pill', '자동으로 채워짐', 585, 446, 'r'),
   ('pill', '숙소 이름', 620, 770, 'r'), ('pill', '하이픈 없이', 620, 896, 'r')], (110, 1068)),
 (13, '22_family_select.png', [('mask', 33, 299, 638, 345, '본인 실명 가림'),
   ('box', 36, 356, 640, 386), ('pill', '함께 가는 가족 체크', 640, 424, 'r'),
   ('box', 340, 857, 640, 913)], None, [(460, 840)]),
 (14, '23_trip_confirm.png', [('box', 320, 230, 640, 420), ('pill', '항공편 다시 확인', 300, 325, 'r'),
   ('box', 340, 857, 640, 913)]),
 (15, '24_procedure.png', [('box', 32, 248, 640, 304), ('pill', '가족은 대상자 바꿔 반복', 500, 354, 'r'),
   ('box', 32, 653, 640, 727), ('pill', '입국심사·세관신고 입력', 565, 683, 'r')], (0, 800)),
 (16, '26_basic_info.png', [('u', 290, 366, 172), ('pill', '한 사람당 12페이지', 280, 161, 'r'),
   ('pill', '여정 정보가 자동 입력, 확인만', 633, 218, 'r'),
   ('box', 25, 600, 633, 656), ('box', 25, 802, 633, 858)], (0, 880)),
 (17, '28_entry_info.png', [('box', 32, 312, 640, 368), ('pill', '도항 목적: 관광', 590, 340, 'r'),
   ('box', 32, 548, 640, 604), ('pill', '체류 일수 (90일 이하)', 620, 576, 'r'),
   ('box', 340, 857, 640, 913)], None, [(640, 840)]),
 (18, '29_entry_questions.png', [('box', 344, 312, 640, 368), ('box', 344, 456, 640, 512),
   ('box', 344, 600, 640, 656), ('pill', "해당 없으면 모두 '아니오'", 640, 702, 'r')], None, [(745, 840)]),
 (19, '30_customs_q1.png', [('u', 32, 447, 316), ('pill', '세관 질문 5단계 중 1', 150, 218, 'l'),
   ('box', 344, 726, 640, 782), ('pill', '해당 없으면 없음', 640, 808, 'r')], (0, 835)),
 (20, '33_customs_q4.png', [('u', 24, 400, 316), ('box', 24, 462, 640, 672),
   ('pill', '1인당 면세 범위', 640, 436, 'r'),
   ('box', 336, 998, 633, 1054), ('pill', '범위 안이면 없음', 640, 935, 'r')], (0, 1070)),
 (21, '35_confirm_4.png', [('box', 24, 772, 634, 826), ('pill', "'사실과 다름이 없습니다' 체크", 634, 744, 'r'),
   ('box', 333, 857, 633, 913)], (440, 945)),
 (22, '37_procedure_done.png', [('box', 552, 690, 625, 712),
   ('box', 440, 743, 640, 791), ('pill', '등록 끝나면 QR코드 표시', 430, 767, 'r')], (0, 830)),
 (23, '38_qr_guide.png', [('box', 52, 579, 620, 635), ('pill', '입국 당일 공항에서 누르기', 620, 745, 'r')], (200, 800)),
 (24, '39_qr_code.png', [('pix', 190, 154, 482, 446, 'QR 가림'),
   ('pill', '이 QR을 입국심사·세관에 제시', 336, 488, 'c'),
   ('u', 32, 640, 582), ('pill', '동반가족은 여기서 바꿔 표시', 336, 625, 'c')], None, [(665, 840)]),
]

if __name__ == '__main__':
    SRC = sys.argv[1].rstrip('/') + '/'
    only = set(map(int, sys.argv[2:])) or None
    for j in J:
        if only and j[0] not in only:
            continue
        run(*j)
