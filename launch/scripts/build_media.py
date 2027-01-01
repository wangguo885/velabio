"""Build real, ready-to-post launch media assets for 岁衡 · VelaBio.

Outputs:
  launch/media/xhs-slides/slide-01-cover.png       (1080x1350)
  launch/media/xhs-slides/slide-02-comparison.png  (1080x1350)
  launch/media/xhs-slides/slide-03-demo.png        (1080x1350)
  launch/media/xhs-slides/slide-04-cta.png         (1080x1350)
  launch/media/producthunt-gallery-1280x800.png    (1280x800)
  launch/media/og-card-1200x630.png                (1200x630)
  launch/media/velabio-promo-vertical-1080x1920.mp4 (20s 30fps H.264 yuv420p)
"""

from __future__ import annotations

import os
import shutil
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
SHOTS = ROOT / "qa" / "screenshots"
OUT_MEDIA = ROOT / "launch" / "media"
OUT_SLIDES = OUT_MEDIA / "xhs-slides"
OUT_FRAMES = OUT_MEDIA / "_tmp_video_frames"

LIVE_URL = os.environ.get("VELABIO_LIVE_URL", "https://velabio.vercel.app")
LIVE_HOST = LIVE_URL.replace("https://", "").replace("http://", "").rstrip("/")

# Palette: Editorial Swiss Clinical Luxury
BG = (247, 245, 240)       # #F7F5F0
SURFACE = (255, 255, 255)  # #FFFFFF
MUTED_BG = (240, 237, 229) # #F0EDE5
LINE = (228, 223, 213)     # #E4DFD5
INK = (20, 22, 21)         # #141615
INK_MUTED = (90, 97, 93)   # #5A615D
EMERALD = (14, 122, 95)    # #0E7A5F
EMERALD_SOFT = (230, 242, 238)
AMBER = (180, 83, 9)       # #B45309
AMBER_SOFT = (253, 241, 227)
VERMILION = (185, 28, 28)  # #B91C1C
BRONZE = (154, 123, 79)    # #9A7B4F


def find_font(candidates: list[str], size: int) -> ImageFont.FreeTypeFont:
    for path in candidates:
        if os.path.exists(path):
            return ImageFont.truetype(path, size=size)
    raise FileNotFoundError(f"None of these fonts exist: {candidates}")


def f_zh_bold(size: int) -> ImageFont.FreeTypeFont:
    return find_font(
        [
            r"C:\Windows\Fonts\msyhbd.ttc",
            r"C:\Windows\Fonts\msyh.ttc",
            r"C:\Windows\Fonts\simhei.ttf",
        ],
        size,
    )


def f_zh(size: int) -> ImageFont.FreeTypeFont:
    return find_font(
        [
            r"C:\Windows\Fonts\msyh.ttc",
            r"C:\Windows\Fonts\simhei.ttf",
        ],
        size,
    )


def f_serif(size: int) -> ImageFont.FreeTypeFont:
    return find_font(
        [
            r"C:\Windows\Fonts\georgiab.ttf",
            r"C:\Windows\Fonts\georgia.ttf",
            r"C:\Windows\Fonts\timesbd.ttf",
            r"C:\Windows\Fonts\msyhbd.ttc",
        ],
        size,
    )


def f_mono(size: int) -> ImageFont.FreeTypeFont:
    return find_font(
        [
            r"C:\Windows\Fonts\consolab.ttf",
            r"C:\Windows\Fonts\consola.ttf",
            r"C:\Windows\Fonts\courbd.ttf",
        ],
        size,
    )


def draw_brand_header(draw: ImageDraw.ImageDraw, W: int, pad: int = 64, y: int = 58, tag: str = "100% 本地零上传"):
    draw.rounded_rectangle([pad, y, pad + 52, y + 52], radius=12, fill=INK)
    draw.text((pad + 26, y + 26), "V", font=f_serif(30), fill=BG, anchor="mm")
    draw.text((pad + 68, y + 10), "岁衡 · VelaBio", font=f_zh_bold(26), fill=INK)
    draw.text((pad + 68, y + 40), "Clinical Blood Age & Longevity OS", font=f_zh(16), fill=INK_MUTED)

    badge_w = 240
    draw.rounded_rectangle([W - pad - badge_w, y + 6, W - pad, y + 46], radius=20, fill=EMERALD_SOFT, outline=EMERALD, width=2)
    draw.text((W - pad - badge_w // 2, y + 26), tag, font=f_zh_bold(17), fill=EMERALD, anchor="mm")


def draw_footer(draw: ImageDraw.ImageDraw, W: int, H: int, pad: int = 64, page: str = "01 / 04"):
    draw.line([pad, H - 96, W - pad, H - 96], fill=LINE, width=2)
    draw.text((pad, H - 64), LIVE_HOST, font=f_mono(24), fill=INK)
    draw.text((W - pad, H - 64), page, font=f_mono(22), fill=BRONZE, anchor="ra")


def fit_screenshot(img_path: Path, box_w: int, box_h: int) -> Image.Image:
    im = Image.open(img_path).convert("RGB")
    ratio = min(box_w / im.width, box_h / im.height)
    nw, nh = max(1, int(im.width * ratio)), max(1, int(im.height * ratio))
    return im.resize((nw, nh), Image.Resampling.LANCZOS)


def make_slide_01() -> Image.Image:
    W, H = 1080, 1350
    img = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(img)
    draw.rectangle([10, 10, W - 10, H - 10], outline=INK, width=10)
    draw_brand_header(draw, W, tag="纯本地计算 · 零上传")

    draw.text((64, 178), "LEVINE PHENOAGE 2018  ·  真实病例模型", font=f_zh_bold(20), fill=BRONZE)
    draw.text((64, 224), "体检报告显示", font=f_zh_bold(76), fill=INK)
    draw.text((64, 326), "「全部正常」？", font=f_zh_bold(76), fill=VERMILION)
    draw.text((64, 434), "为什么生物年龄", font=f_zh_bold(64), fill=INK)
    draw.text((64, 518), "已经老了 +4.1 岁", font=f_zh_bold(64), fill=INK)

    # Big clinical showcase card
    draw.rounded_rectangle([64, 646, W - 64, 1070], radius=28, fill=SURFACE, outline=LINE, width=3)
    draw.text((112, 690), "示例：34岁加班工程师（9/9 核心指标均在医院参考值内）", font=f_zh(23), fill=INK_MUTED)
    draw.text((112, 744), "38.1", font=f_serif(150), fill=INK)
    draw.text((466, 808), "岁 PhenoAge", font=f_zh_bold(32), fill=INK_MUTED)
    draw.rounded_rectangle([466, 864, 728, 922], radius=29, fill=VERMILION)
    draw.text((597, 893), "+4.1 岁 · 1.12×", font=f_zh_bold(25), fill=SURFACE, anchor="mm")

    pills = [
        ("空腹血糖", "5.65 mmol/L", "医院正常"),
        ("超敏 CRP", "2.30 mg/L", "偏高炎症"),
        ("RDW", "13.8%", "衰老重权"),
    ]
    for idx, (k, v, tag) in enumerate(pills):
        x0 = 112 + idx * 290
        draw.rounded_rectangle([x0, 962, x0 + 266, 1036], radius=16, fill=AMBER_SOFT, outline=AMBER, width=2)
        draw.text((x0 + 18, 976), k, font=f_zh(18), fill=INK_MUTED)
        draw.text((x0 + 18, 1002), f"{v}  · {tag}", font=f_zh_bold(20), fill=AMBER)

    draw.text((64, 1118), "医院的参考值是「没生病」底线，不是「老得慢」的最优区间。", font=f_zh_bold(28), fill=INK)
    draw.text((64, 1166), "粘贴任意体检单，60 秒算出你的真实衰老速率 →", font=f_zh(24), fill=EMERALD)

    draw_footer(draw, W, H, page="01 / 04")
    return img


def make_slide_02() -> Image.Image:
    W, H = 1080, 1350
    img = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(img)
    draw.rectangle([10, 10, W - 10, H - 10], outline=INK, width=10)
    draw_brand_header(draw, W, tag="顶刊文献对比")

    draw.text((64, 168), "DUAL-ZONE BENCHMARKS", font=f_mono(20), fill=BRONZE)
    draw.text((64, 206), "医院「正常」vs 长寿「最优」", font=f_zh_bold(52), fill=INK)
    draw.text((64, 282), "这 5 个指标最容易被忽视，却是衰老计算公式里权重最高的杠杆", font=f_zh(24), fill=INK_MUTED)

    rows = [
        ("空腹血糖 GLU", "3.9 – 6.1 mmol/L", "4.2 – 4.95 mmol/L", "Levine 2018"),
        ("超敏 CRP", "< 3.0 mg/L", "< 0.6 mg/L", "Ridker NEJM 2017"),
        ("RDW 分布宽度", "11.5 – 14.5 %", "11.5 – 12.8 %", "Patel 2009"),
        ("TyG 胰岛素指数", "医院不自动计算", "< 8.0", "Simental 2008"),
        ("载脂蛋白 B", "< 1.0 g/L", "< 0.75 g/L", "ESC/EAS 2019"),
    ]

    # Table container
    draw.rounded_rectangle([64, 348, W - 64, 1090], radius=24, fill=SURFACE, outline=LINE, width=3)
    draw.text((104, 384), "指标", font=f_zh_bold(22), fill=INK_MUTED)
    draw.text((390, 384), "医院常规参考", font=f_zh_bold(22), fill=INK_MUTED)
    draw.text((685, 384), "长寿最优区间", font=f_zh_bold(22), fill=EMERALD)
    draw.line([92, 428, W - 92, 428], fill=LINE, width=2)

    for i, (name, hosp, opt, cite) in enumerate(rows):
        y = 468 + i * 124
        if i > 0:
            draw.line([92, y - 22, W - 92, y - 22], fill=MUTED_BG, width=2)
        draw.text((104, y), name, font=f_zh_bold(28), fill=INK)
        draw.text((104, y + 40), cite, font=f_mono(17), fill=INK_MUTED)

        draw.rounded_rectangle([382, y + 4, 650, y + 60], radius=12, fill=MUTED_BG)
        draw.text((516, y + 32), hosp, font=f_zh_bold(22), fill=INK_MUTED, anchor="mm")

        draw.rounded_rectangle([676, y + 4, 976, y + 60], radius=12, fill=EMERALD_SOFT, outline=EMERALD, width=2)
        draw.text((826, y + 32), opt, font=f_zh_bold(22), fill=EMERALD, anchor="mm")

    draw.text((64, 1134), "医院化验单不会替你算的还有：", font=f_zh_bold(26), fill=INK)
    draw.text((64, 1180), "CKD-EPI 2021 eGFR  ·  HOMA-IR  ·  残余胆固醇  ·  FIB-4  ·  NLR", font=f_zh_bold(22), fill=EMERALD)
    draw_footer(draw, W, H, page="02 / 04")
    return img


def make_slide_03() -> Image.Image:
    W, H = 1080, 1350
    img = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(img)
    draw.rectangle([10, 10, W - 10, H - 10], outline=INK, width=10)
    draw_brand_header(draw, W, tag="真实界面截图")

    draw.text((64, 162), "INTERACTIVE LONGEVITY OS", font=f_mono(20), fill=BRONZE)
    draw.text((64, 200), "粘贴体检单 → 实时逆龄推演", font=f_zh_bold(50), fill=INK)
    draw.text((64, 272), "支持三甲医院中文 SI 单位 与 美国 Quest/LabCorp US 单位自动识别", font=f_zh(23), fill=INK_MUTED)

    # Frame real dashboard screenshot
    dash_path = SHOTS / "desktop-dashboard.png"
    sim_path = SHOTS / "desktop-simulator.png"
    if dash_path.exists():
        dash = fit_screenshot(dash_path, W - 148, 430)
        x = (W - dash.width) // 2
        draw.rounded_rectangle([x - 6, 330, x + dash.width + 6, 330 + dash.height + 12], radius=20, fill=SURFACE, outline=INK, width=3)
        img.paste(dash, (x, 336))

    if sim_path.exists():
        sim = fit_screenshot(sim_path, W - 148, 390)
        x2 = (W - sim.width) // 2
        draw.rounded_rectangle([x2 - 6, 782, x2 + sim.width + 6, 782 + sim.height + 12], radius=20, fill=SURFACE, outline=EMERALD, width=3)
        img.paste(sim, (x2, 788))

    draw.text((64, 1196), "一键拖动滑块：实时看空腹血糖、hs-CRP、RDW 各能省下多少年。", font=f_zh_bold(24), fill=INK)
    draw_footer(draw, W, H, page="03 / 04")
    return img


def make_slide_04() -> Image.Image:
    W, H = 1080, 1350
    img = Image.new("RGB", (W, H), INK)
    draw = ImageDraw.Draw(img)
    draw.rectangle([14, 14, W - 14, H - 14], outline=(62, 68, 64), width=4)

    draw.rounded_rectangle([72, 76, 132, 136], radius=14, fill=BG)
    draw.text((102, 106), "V", font=f_serif(34), fill=INK, anchor="mm")
    draw.text((154, 78), "岁衡 · VelaBio", font=f_zh_bold(30), fill=BG)
    draw.text((154, 122), "Zero-Upload Blood Aging Engine", font=f_mono(17), fill=(123, 226, 193))

    draw.text((72, 240), "你的血检隐私", font=f_zh_bold(68), fill=BG)
    draw.text((72, 332), "永远只留在你的设备上。", font=f_zh_bold(60), fill=(123, 226, 193))

    points = [
        ("01", "核心功能永久免费", "无需注册账号，打开网页 60 秒直接算出 PhenoAge"),
        ("02", "纯本地浏览器计算", "原始血糖/CRP/肌酐数据绝不上传任何服务器"),
        ("03", "可核验顶刊公式", "Levine 2018 · CKD-EPI 2021 · TyG · ApoB · FIB-4"),
        ("04", "对比竞品立省 78%", "Function Health $365/年（仅美国）· 岁衡 Pro $79/年"),
    ]
    for i, (num, title, desc) in enumerate(points):
        y = 468 + i * 138
        draw.rounded_rectangle([72, y, W - 72, y + 114], radius=20, fill=(32, 36, 34), outline=(58, 66, 62), width=2)
        draw.text((112, y + 57), num, font=f_mono(34), fill=(123, 226, 193), anchor="lm")
        draw.text((186, y + 24), title, font=f_zh_bold(29), fill=BG)
        draw.text((186, y + 66), desc, font=f_zh(22), fill=(196, 200, 197))

    draw.rounded_rectangle([72, 1068, W - 72, 1190], radius=26, fill=BG)
    draw.text((W // 2, 1106), "立即免费测算真实生物年龄", font=f_zh_bold(26), fill=INK_MUTED, anchor="mm")
    draw.text((W // 2, 1152), LIVE_HOST, font=f_mono(34), fill=INK, anchor="mm")

    draw.text((72, 1264), "医学免责声明：仅用于健康趋势科普与生活方式管理，不构成医疗诊断。", font=f_zh(18), fill=(150, 155, 152))
    draw.text((W - 72, 1264), "04 / 04", font=f_mono(22), fill=(123, 226, 193), anchor="ra")
    return img


def make_producthunt_gallery() -> Image.Image:
    W, H = 1280, 800
    img = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(img)
    draw.rectangle([8, 8, W - 8, H - 8], outline=INK, width=8)
    draw_brand_header(draw, W, pad=56, y=42, tag="Zero-Upload Privacy")

    draw.text((56, 134), "Your labs said “Normal.”", font=f_serif(52), fill=INK)
    draw.text((56, 196), "Science tells the real biological age.", font=f_serif(52), fill=EMERALD)
    draw.text((56, 274), "Levine PhenoAge 2018  •  CKD-EPI 2021  •  TyG  •  ApoB  •  FIB-4", font=f_mono(20), fill=BRONZE)

    dash_path = SHOTS / "desktop-dashboard.png"
    mobile_path = SHOTS / "mobile-card.png"
    if dash_path.exists():
        d = fit_screenshot(dash_path, 860, 440)
        draw.rounded_rectangle([52, 320, 52 + d.width + 8, 320 + d.height + 8], radius=16, fill=SURFACE, outline=INK, width=3)
        img.paste(d, (56, 324))
    if mobile_path.exists():
        m = fit_screenshot(mobile_path, 260, 412)
        mx = W - 64 - m.width
        draw.rounded_rectangle([mx - 6, 316, mx + m.width + 6, 316 + m.height + 8], radius=22, fill=INK)
        img.paste(m, (mx, 320))

    draw.text((W - 56, H - 30), LIVE_HOST, font=f_mono(19), fill=INK, anchor="rm")
    return img


def make_og_card() -> Image.Image:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), BG)
    draw = ImageDraw.Draw(img)
    draw.rectangle([8, 8, W - 8, H - 8], outline=INK, width=8)
    draw_brand_header(draw, W, pad=56, y=42, tag="100% On-Device")

    draw.text((56, 168), "Clinical Blood Age & Longevity OS", font=f_mono(20), fill=BRONZE)
    draw.text((56, 210), "Your hospital labs said Normal.", font=f_serif(52), fill=INK)
    draw.text((56, 274), "Discover your real biological age.", font=f_serif(52), fill=EMERALD)
    draw.text((56, 366), "Bilingual EN + 中文  •  SI/US auto-parser  •  9 derived clinical indices", font=f_zh(24), fill=INK_MUTED)
    draw.text((56, 412), "Free forever core  •  Pro $79/yr (78% less than Function Health)", font=f_zh_bold(24), fill=INK)

    draw.rounded_rectangle([56, 488, 416, 558], radius=35, fill=INK)
    draw.text((236, 523), LIVE_HOST, font=f_mono(24), fill=BG, anchor="mm")
    return img


def build_promo_video(slides: list[Image.Image], out_mp4: Path):
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        print("[media] WARNING: ffmpeg not found on PATH, skipping MP4 generation.")
        return False

    if OUT_FRAMES.exists():
        shutil.rmtree(OUT_FRAMES)
    OUT_FRAMES.mkdir(parents=True, exist_ok=True)

    # Create 4 vertical 1080x1920 chapters centered cleanly with matching palette
    TW, TH = 1080, 1920
    FPS = 30
    CHAP_SEC = 4.5
    FADE_SEC = 0.5
    chap_frames = int(CHAP_SEC * FPS)
    fade_frames = int(FADE_SEC * FPS)

    canvas_slides: list[Image.Image] = []
    for idx, s in enumerate(slides):
        bg_color = INK if idx == len(slides) - 1 else BG
        frame = Image.new("RGB", (TW, TH), bg_color)
        draw = ImageDraw.Draw(frame)
        # Subtle top editorial caption bar on 9:16 video
        top_labels = [
            "体检全正常 ≠ 真的不衰老",
            "医院参考值 vs 顶刊最优区间",
            "实时逆龄滑块 · 一眼找到杠杆",
            "纯本地零上传 · 免费马上测算",
        ]
        fg = (123, 226, 193) if idx == len(slides) - 1 else EMERALD
        draw.text((TW // 2, 168), top_labels[idx], font=f_zh_bold(36), fill=fg, anchor="mm")
        draw.text((TW // 2, 222), "岁衡 · VelaBio", font=f_zh(24), fill=(180, 185, 182) if idx == len(slides) - 1 else INK_MUTED, anchor="mm")

        resized = s.resize((1016, 1270), Image.Resampling.LANCZOS)
        frame.paste(resized, (32, 300))

        # Bottom swipe/URL CTA
        cta_color = BG if idx == len(slides) - 1 else INK
        draw.text((TW // 2, 1690), f"访问：{LIVE_HOST}", font=f_mono(30), fill=cta_color, anchor="mm")
        draw.text((TW // 2, 1748), "Levine PhenoAge 2018 · CKD-EPI 2021 · TyG · ApoB", font=f_mono(19), fill=(150, 155, 152) if idx == len(slides) - 1 else INK_MUTED, anchor="mm")
        canvas_slides.append(frame)

    frame_idx = 0
    for ci, base in enumerate(canvas_slides):
        for fi in range(chap_frames):
            out = base.copy()
            # Smooth progress bar at top of frame
            total_progress = (ci * chap_frames + fi) / (len(canvas_slides) * chap_frames)
            d = ImageDraw.Draw(out)
            d.rectangle([0, 0, TW, 10], fill=(40, 44, 42) if ci == len(canvas_slides) - 1 else LINE)
            d.rectangle([0, 0, int(TW * total_progress), 10], fill=EMERALD)

            # Smooth crossfade transition into next slide
            if ci < len(canvas_slides) - 1 and fi >= chap_frames - fade_frames:
                alpha = (fi - (chap_frames - fade_frames) + 1) / (fade_frames + 1)
                out = Image.blend(out, canvas_slides[ci + 1], alpha)

            out.save(OUT_FRAMES / f"f_{frame_idx:04d}.jpg", quality=92)
            frame_idx += 1

    # Encode mobile-compatible H.264 MP4 + silent stereo AAC audio (ready for TikTok/Douyin BGM)
    cmd = [
        ffmpeg,
        "-y",
        "-framerate", str(FPS),
        "-i", str(OUT_FRAMES / "f_%04d.jpg"),
        "-f", "lavfi",
        "-i", "anullsrc=channel_layout=stereo:sample_rate=44100",
        "-shortest",
        "-c:v", "libx264",
        "-preset", "medium",
        "-crf", "22",
        "-pix_fmt", "yuv420p",
        "-movflags", "+faststart",
        "-c:a", "aac",
        "-b:a", "96k",
        str(out_mp4),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    shutil.rmtree(OUT_FRAMES, ignore_errors=True)
    if res.returncode != 0:
        print(f"[media] ffmpeg failed:\n{res.stderr}", file=sys.stderr)
        return False
    size_mb = out_mp4.stat().st_size / (1024 * 1024)
    print(f"[media] Generated {out_mp4.name} ({size_mb:.2f} MB, {frame_idx} frames @ {FPS}fps)")
    return True


def main():
    OUT_SLIDES.mkdir(parents=True, exist_ok=True)
    s1 = make_slide_01()
    s2 = make_slide_02()
    s3 = make_slide_03()
    s4 = make_slide_04()

    slides = [
        ("slide-01-cover.png", s1),
        ("slide-02-comparison.png", s2),
        ("slide-03-demo.png", s3),
        ("slide-04-cta.png", s4),
    ]
    for fname, im in slides:
        im.save(OUT_SLIDES / fname, optimize=True)
        print(f"[media] Saved xhs-slides/{fname}")

    ph = make_producthunt_gallery()
    ph.save(OUT_MEDIA / "producthunt-gallery-1280x800.png", optimize=True)
    print("[media] Saved producthunt-gallery-1280x800.png")

    og = make_og_card()
    og.save(OUT_MEDIA / "og-card-1200x630.png", optimize=True)
    print("[media] Saved og-card-1200x630.png")

    ok = build_promo_video([s1, s2, s3, s4], OUT_MEDIA / "velabio-promo-vertical-1080x1920.mp4")
    if not ok:
        sys.exit(1)


if __name__ == "__main__":
    main()
