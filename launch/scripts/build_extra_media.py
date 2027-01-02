"""Build global English 9:16 promo video (Reels/TikTok/Shorts) + 30% Creator Affiliate recruitment poster."""

from __future__ import annotations

import os
import shutil
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
SHOTS = ROOT / "qa" / "screenshots"
OUT = ROOT / "launch" / "media"
TMP = OUT / "_tmp_en_frames"

LIVE_HOST = "velabio.vercel.app"

OBSIDIAN = (14, 18, 17)
BG = (247, 245, 240)
SURFACE = (255, 255, 255)
INK = (20, 22, 21)
MUTED = (158, 167, 162)
EMERALD = (16, 185, 129)
EMERALD_GLOW = (92, 225, 184)
AMBER = (245, 158, 11)
BRONZE = (212, 175, 55)


def f(paths: list[str], size: int) -> ImageFont.FreeTypeFont:
    for p in paths:
        if os.path.exists(p):
            return ImageFont.truetype(p, size=size)
    raise FileNotFoundError(paths)


def f_zh_b(size: int):
    return f([r"C:\Windows\Fonts\msyhbd.ttc", r"C:\Windows\Fonts\simhei.ttf"], size)


def f_zh(size: int):
    return f([r"C:\Windows\Fonts\msyh.ttc", r"C:\Windows\Fonts\simhei.ttf"], size)


def f_serif(size: int):
    return f([r"C:\Windows\Fonts\georgiab.ttf", r"C:\Windows\Fonts\georgia.ttf"], size)


def f_mono(size: int):
    return f([r"C:\Windows\Fonts\consolab.ttf", r"C:\Windows\Fonts\consola.ttf"], size)


def fit_img(path: Path, w: int, h: int) -> Image.Image:
    im = Image.open(path).convert("RGB")
    r = min(w / im.width, h / im.height)
    return im.resize((max(1, int(im.width * r)), max(1, int(im.height * r))), Image.Resampling.LANCZOS)


def make_creator_poster() -> Path:
    W, H = 1080, 1350
    im = Image.new("RGB", (W, H), OBSIDIAN)
    d = ImageDraw.Draw(im)
    d.rectangle([16, 16, W - 16, H - 16], outline=(52, 62, 58), width=4)

    # Header
    d.rounded_rectangle([68, 68, 124, 124], radius=14, fill=BG)
    d.text((96, 96), "V", font=f_serif(32), fill=OBSIDIAN, anchor="mm")
    d.text((146, 76), "岁衡 · VelaBio", font=f_zh_b(28), fill=BG)
    d.text((146, 110), "CREATOR & COACH PARTNER PROGRAM", font=f_mono(16), fill=EMERALD_GLOW)

    d.rounded_rectangle([72, 180, 392, 226], radius=23, fill=(22, 56, 46), outline=EMERALD, width=2)
    d.text((232, 203), "长期招募 · 共享 30% 分成", font=f_zh_b(20), fill=EMERALD_GLOW, anchor="mm")

    d.text((68, 260), "你的粉丝每年体检", font=f_zh_b(62), fill=BG)
    d.text((68, 344), "帮他们看懂真实年龄，", font=f_zh_b(58), fill=EMERALD_GLOW)
    d.text((68, 424), "每单分你 30% 实收。", font=f_zh_b(58), fill=BG)

    cards = [
        ("Pro 年付（¥128/年）", "每单得 ¥38", "轻科普/体检解读博主走量主力"),
        ("创始买断（¥299）", "每单得 ¥90", "高粉粉丝群/私域转化利器"),
        ("诊所合作（¥9,800/年）", "每单得 ¥2,940", "推荐体检中心/抗衰机构/私教馆"),
    ]
    for i, (plan, earn, note) in enumerate(cards):
        y = 540 + i * 150
        d.rounded_rectangle([68, y, W - 68, y + 126], radius=22, fill=(24, 30, 28), outline=(56, 68, 63), width=2)
        d.text((104, y + 26), plan, font=f_zh_b(30), fill=BG)
        d.text((104, y + 72), note, font=f_zh(22), fill=MUTED)
        d.rounded_rectangle([W - 350, y + 32, W - 100, y + 92], radius=30, fill=EMERALD)
        d.text((W - 225, y + 62), earn, font=f_zh_b(28), fill=(6, 24, 18), anchor="mm")

    d.text((68, 1020), "• 免费赠送永久 Pro 测试账号   • 现成高清图文 + 竖屏短视频", font=f_zh_b(24), fill=EMERALD_GLOW)
    d.text((68, 1068), "• 纯本地零上传，合规安心不碰医疗诊断红线", font=f_zh(23), fill=(205, 210, 207))

    d.rounded_rectangle([68, 1138, W - 68, 1252], radius=26, fill=BG)
    d.text((W // 2, 1174), "立即报名成为合作创作者 / 领取 30 天 Pro", font=f_zh_b(25), fill=INK, anchor="mm")
    d.text((W // 2, 1218), f"{LIVE_HOST}/press", font=f_mono(30), fill=(14, 122, 95), anchor="mm")

    out_path = OUT / "velabio-creator-collab-1080x1350.png"
    im.save(out_path, optimize=True)
    print(f"[extra-media] Saved {out_path.name}")
    return out_path


def make_english_video():
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        print("[extra-media] ffmpeg missing, skipping English MP4")
        return

    TW, TH = 1080, 1920
    FPS = 30
    CHAP_SEC = 4.2
    FADE_SEC = 0.45
    chap_n = int(FPS * CHAP_SEC)
    fade_n = int(FPS * FADE_SEC)

    def slide_frame(title_top: str, title_em: str, sub: str, shot: Path | None, dark: bool = True, footer: str = LIVE_HOST):
        bg = OBSIDIAN if dark else BG
        fg = BG if dark else INK
        im = Image.new("RGB", (TW, TH), bg)
        d = ImageDraw.Draw(im)
        d.text((TW // 2, 150), "VELABIO  •  PEER-REVIEWED LONGEVITY OS", font=f_mono(22), fill=BRONZE if dark else (154, 123, 79), anchor="mm")
        d.text((TW // 2, 260), title_top, font=f_serif(66), fill=fg, anchor="mm")
        d.text((TW // 2, 342), title_em, font=f_serif(66), fill=EMERALD_GLOW if dark else (14, 122, 95), anchor="mm")
        d.text((TW // 2, 428), sub, font=f_zh(30), fill=MUTED if dark else (90, 97, 93), anchor="mm")

        if shot and shot.exists():
            s = fit_img(shot, 980, 1080)
            x = (TW - s.width) // 2
            y = 510 + (1080 - s.height) // 2
            d.rounded_rectangle([x - 8, y - 8, x + s.width + 8, y + s.height + 8], radius=24, fill=(32, 38, 36) if dark else SURFACE, outline=EMERALD_GLOW if dark else INK, width=4)
            im.paste(s, (x, y))
        else:
            # Big text-only stats frame
            rows = [
                ("Levine PhenoAge 2018", "Exact Gompertz scaling"),
                ("CKD-EPI 2021 eGFR", "Race-free kidney reserve"),
                ("TyG & HOMA-IR", "Early insulin resistance"),
                ("ApoB & Remnant-C", "Hidden plaque particles"),
                ("100% On-Device Privacy", "Zero raw lab uploads"),
            ]
            for i, (k, v) in enumerate(rows):
                yy = 560 + i * 170
                d.rounded_rectangle([96, yy, TW - 96, yy + 132], radius=24, fill=(24, 30, 28), outline=(54, 64, 60), width=2)
                d.text((140, yy + 30), k, font=f_serif(38), fill=BG)
                d.text((140, yy + 80), v, font=f_mono(24), fill=EMERALD_GLOW)

        d.rounded_rectangle([180, 1660, TW - 180, 1764], radius=52, fill=EMERALD if dark else INK)
        d.text((TW // 2, 1712), footer, font=f_mono(36), fill=(6, 24, 18) if dark else BG, anchor="mm")
        d.text((TW // 2, 1820), "Free Core • Zero Login • SI & US Units", font=f_mono(22), fill=MUTED, anchor="mm")
        return im

    chapters = [
        slide_frame('Your labs said "Normal."', "Are you sure?", "A 34yo engineer passed 9/9 checks — Bio Age 38.1", SHOTS / "desktop-hero.png", dark=True),
        slide_frame("9 Hidden Indices", "Labs Never Print", "Exact peer-reviewed clinical equations", None, dark=True),
        slide_frame("Simulate Reversing", "Your Aging Pace", "Exact Levine 2018 sensitivity sliders", SHOTS / "desktop-simulator.png", dark=False),
        slide_frame("100% Zero Upload", "Try It Free Today", "20 Biomarker Guides • Instant PDF Import", SHOTS / "share-modal.png", dark=True, footer=f"TRY {LIVE_HOST}"),
    ]

    if TMP.exists():
        shutil.rmtree(TMP)
    TMP.mkdir(parents=True, exist_ok=True)

    fidx = 0
    for ci, base in enumerate(chapters):
        for fi in range(chap_n):
            frame = base.copy()
            d = ImageDraw.Draw(frame)
            prog = (ci * chap_n + fi) / (len(chapters) * chap_n)
            d.rectangle([0, 0, TW, 10], fill=(38, 44, 42))
            d.rectangle([0, 0, int(TW * prog), 10], fill=EMERALD)
            if ci < len(chapters) - 1 and fi >= chap_n - fade_n:
                alpha = (fi - (chap_n - fade_n) + 1) / (fade_n + 1)
                frame = Image.blend(frame, chapters[ci + 1], alpha)
            frame.save(TMP / f"e_{fidx:04d}.jpg", quality=92)
            fidx += 1

    out_mp4 = OUT / "velabio-global-reels-1080x1920.mp4"
    res = subprocess.run(
        [
            ffmpeg, "-y",
            "-framerate", str(FPS),
            "-i", str(TMP / "e_%04d.jpg"),
            "-f", "lavfi", "-i", "anullsrc=channel_layout=stereo:sample_rate=44100",
            "-shortest",
            "-c:v", "libx264", "-preset", "medium", "-crf", "22",
            "-pix_fmt", "yuv420p", "-movflags", "+faststart",
            "-c:a", "aac", "-b:a", "96k",
            str(out_mp4),
        ],
        capture_output=True,
        text=True,
    )
    shutil.rmtree(TMP, ignore_errors=True)
    if res.returncode != 0:
        print(res.stderr, file=sys.stderr)
        sys.exit(1)
    mb = out_mp4.stat().st_size / (1024 * 1024)
    print(f"[extra-media] Generated {out_mp4.name} ({mb:.2f} MB, {fidx} frames)")


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    make_creator_poster()
    if "--poster-only" not in sys.argv:
        make_english_video()


if __name__ == "__main__":
    main()
