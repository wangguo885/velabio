"""Publish clean source files of 岁衡 · VelaBio to GitHub using authenticated `gh api` (no local git required)."""

from __future__ import annotations

import base64
import json
import shutil
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
REPO = "wangguo885/velabio"

EXCLUDE_DIRS = {
    "node_modules",
    ".next",
    ".vercel",
    ".git",
    "__pycache__",
    ".chrome-tmp",
    "screenshots",
    "_tmp_video_frames",
    "pay",
}
EXCLUDE_EXTS = {".mp4", ".log", ".tsbuildinfo"}
EXCLUDE_NAMES = {".env", ".env.local", "next-env.d.ts", "wechat.png", "alipay.jpg", "alipay.png"}


def run_gh_json(args: list[str], stdin_obj: dict | None = None) -> dict:
    gh_bin = shutil.which("gh") or "gh.cmd"
    cmd = [gh_bin, "api"] + args
    if stdin_obj is not None:
        cmd += ["--input", "-"]
    stdin_data = json.dumps(stdin_obj).encode("utf-8") if stdin_obj is not None else None
    last_err = ""
    for attempt in range(3):
        res = subprocess.run(cmd, input=stdin_data, capture_output=True)
        if res.returncode == 0:
            out = res.stdout.decode("utf-8", errors="replace").strip()
            return json.loads(out) if out else {}
        last_err = (
            f"gh api {' '.join(args)} failed:\n"
            f"{res.stderr.decode('utf-8', errors='replace')}\n"
            f"{res.stdout.decode('utf-8', errors='replace')}"
        )
        # Don't retry 404 ref lookups on empty repo initialization
        if "git/ref/heads/main" in " ".join(args):
            break
        time.sleep(1.5 * (attempt + 1))
    raise RuntimeError(last_err)


def collect_files() -> list[Path]:
    files: list[Path] = []
    for p in sorted(ROOT.rglob("*")):
        if not p.is_file():
            continue
        rel = p.relative_to(ROOT)
        if any(part in EXCLUDE_DIRS for part in rel.parts):
            continue
        if p.name in EXCLUDE_NAMES or p.suffix.lower() in EXCLUDE_EXTS:
            continue
        # Keep repo clean & crisp — skip large binary PNGs > 1.5MB if any
        if p.stat().st_size > 1_500_000:
            continue
        files.append(p)
    return files


def main():
    files = collect_files()
    print(f"[publish-github] Found {len(files)} clean files to publish to {REPO}")

    # Seed empty repo if needed via README PUT so Git Data API accepts tree/commit
    try:
        ref = run_gh_json([f"repos/{REPO}/git/ref/heads/main"])
        parent_sha = ref["object"]["sha"]
        print(f"[publish-github] Existing main HEAD: {parent_sha[:8]}")
    except RuntimeError:
        readme_bytes = (ROOT / "README.md").read_bytes()
        run_gh_json(
            ["-X", "PUT", f"repos/{REPO}/contents/README.md"],
            {
                "message": "chore: initialize VelaBio repository",
                "content": base64.b64encode(readme_bytes).decode("ascii"),
            },
        )
        ref = run_gh_json([f"repos/{REPO}/git/ref/heads/main"])
        parent_sha = ref["object"]["sha"]
        print(f"[publish-github] Initialized main HEAD: {parent_sha[:8]}")

    tree_entries = []
    for i, path in enumerate(files, 1):
        rel_posix = path.relative_to(ROOT).as_posix()
        data = path.read_bytes()
        blob = run_gh_json(
            ["-X", "POST", f"repos/{REPO}/git/blobs"],
            {"content": base64.b64encode(data).decode("ascii"), "encoding": "base64"},
        )
        tree_entries.append(
            {
                "path": rel_posix,
                "mode": "100644",
                "type": "blob",
                "sha": blob["sha"],
            }
        )
        if i % 15 == 0 or i == len(files):
            print(f"[publish-github] Uploaded blobs: {i}/{len(files)}")

    tree = run_gh_json(
        ["-X", "POST", f"repos/{REPO}/git/trees"],
        {"tree": tree_entries},
    )
    commit = run_gh_json(
        ["-X", "POST", f"repos/{REPO}/git/commits"],
        {
            "message": "feat: launch 岁衡 VelaBio v1.0 — peer-reviewed biological age & longevity OS",
            "tree": tree["sha"],
            "parents": [parent_sha],
        },
    )
    run_gh_json(
        ["-X", "PATCH", f"repos/{REPO}/git/refs/heads/main"],
        {"sha": commit["sha"], "force": True},
    )
    print(f"[publish-github] Published commit {commit['sha'][:8]} to https://github.com/{REPO}")

    # Set discoverability topics
    topics = [
        "longevity",
        "phenoage",
        "biological-age",
        "blood-biomarkers",
        "preventive-medicine",
        "health-tech",
        "nextjs",
        "pwa",
        "typescript",
        "privacy-first",
    ]
    run_gh_json(
        ["-X", "PUT", f"repos/{REPO}/topics"],
        {"names": topics},
    )
    print(f"[publish-github] Set {len(topics)} GitHub repository topics.")


if __name__ == "__main__":
    main()
