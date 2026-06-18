#!/usr/bin/env python3
import json
import os
import re
import shutil
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

from PIL import Image, ImageOps


ROOT = Path(__file__).resolve().parents[1]
RAW_DIR = ROOT / "assets" / "raw" / "vehicle-3d-render"
OUT_DIR = ROOT / "assets" / "vehicle-folder"
PREVIEW_DIR = OUT_DIR / "previews"
THUMB_DIR = OUT_DIR / "thumbs"
IMAGE_RE = re.compile(r"IMG_(\d+)(?:\s+(\d+))?", re.IGNORECASE)


def parse_source(path):
    match = IMAGE_RE.search(path.stem)
    if not match:
        return None
    number = int(match.group(1))
    variant = int(match.group(2) or 0)
    ext_tag = path.suffix.lower().lstrip(".").replace("jpeg", "jpeg")
    suffix = f"-{variant}" if variant else ""
    return number, variant, f"IMG_{number}{suffix}-{ext_tag}"


def category_for(number):
    if number <= 7077:
        return "Engine bay"
    if number <= 7321:
        return "Exterior front and sides"
    return "Underside / oil pan removed"


def caption_for(number, ext):
    if number <= 7077:
        return "Top-side engine bay reference for packaging and surrounding component orientation."
    if number <= 7321:
        return "Exterior front/side reference for vehicle orientation and front-end context."
    if ext.lower() in {".png"}:
        return "Underside reference frame, usually a live-photo/video-derived still."
    return "Underside lower-engine/oil-pan-area reference from the full vehicle photo set."


def save_resized(source, destination, max_size, quality):
    with Image.open(source) as image:
        image = ImageOps.exif_transpose(image)
        image.thumbnail((max_size, max_size), Image.Resampling.LANCZOS)
        if image.mode not in {"RGB", "L"}:
            image = image.convert("RGB")
        elif image.mode == "L":
            image = image.convert("RGB")
        image.save(destination, "JPEG", quality=quality)


def build_item(path):
    parsed = parse_source(path)
    if not parsed:
        return None
    number, variant, item_id = parsed
    preview_name = f"{item_id}.jpg"
    thumb_name = f"{item_id}.jpg"
    save_resized(path, PREVIEW_DIR / preview_name, 1280, 82)
    save_resized(path, THUMB_DIR / thumb_name, 300, 72)

    title = f"IMG {number}"
    if variant:
        title += f" ({variant})"
    return {
        "id": item_id,
        "title": title,
        "sourceName": path.name,
        "file": f"./assets/vehicle-folder/previews/{preview_name}",
        "thumb": f"./assets/vehicle-folder/thumbs/{thumb_name}",
        "category": category_for(number),
        "number": number,
        "variant": variant,
        "caption": caption_for(number, path.suffix),
    }


def main():
    if not RAW_DIR.exists():
        raise SystemExit(f"Missing raw folder: {RAW_DIR}")

    if OUT_DIR.exists():
        shutil.rmtree(OUT_DIR)
    PREVIEW_DIR.mkdir(parents=True, exist_ok=True)
    THUMB_DIR.mkdir(parents=True, exist_ok=True)

    paths = [
        path
        for path in sorted(RAW_DIR.iterdir(), key=lambda p: p.name.lower())
        if path.suffix.lower() in {".jpg", ".jpeg", ".png", ".heic"} and parse_source(path)
    ]
    items_by_id = {}
    workers = min(8, os.cpu_count() or 4)
    with ThreadPoolExecutor(max_workers=workers) as executor:
        futures = [executor.submit(build_item, path) for path in paths]
        for future in as_completed(futures):
            item = future.result()
            if not item:
                continue
            item_id = item["id"]
            if item_id in items_by_id:
                item["id"] = f"{item_id}-{len(items_by_id)}"
            items_by_id[item["id"]] = item

    items = sorted(items_by_id.values(), key=lambda item: (item["number"], item["variant"], item["sourceName"]))

    manifest = {
        "source": str(RAW_DIR),
        "count": len(items),
        "categories": {
            category: sum(1 for item in items if item["category"] == category)
            for category in ["Engine bay", "Exterior front and sides", "Underside / oil pan removed"]
        },
        "items": items,
    }
    (OUT_DIR / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(json.dumps({"count": len(items), "categories": manifest["categories"]}, indent=2))


if __name__ == "__main__":
    main()
