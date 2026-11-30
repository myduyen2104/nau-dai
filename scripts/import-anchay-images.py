#!/usr/bin/env python3
"""Import optimized AnChay hero images captured through ordinary browser fetches."""
import argparse
import base64
import hashlib
import json
import re
from pathlib import Path
from PIL import Image
from io import BytesIO

ROOT = Path(__file__).resolve().parents[1]
ARCHIVE = ROOT / "data-archive/anchay-source"
IMAGES = ARCHIVE / "images"
EXPECTED = {str(row["source_id"]): row for row in json.loads((ARCHIVE / "discovery.json").read_text())["recipes"]}
parser = argparse.ArgumentParser()
parser.add_argument("capture_dir", nargs="?", default="/tmp", help="Directory containing anchay-images-*.json browser output files")
args = parser.parse_args()
IMAGES.mkdir(parents=True, exist_ok=True)
records = {}
capture_errors = []
for capture in sorted(Path(args.capture_dir).glob("anchay-images-*.json")):
    for item in json.loads(capture.read_text()):
        source_id = str(item.get("id", ""))
        expected = EXPECTED.get(source_id)
        if item.get("error") or item.get("status") != 200:
            capture_errors.append({"id": source_id, "url": item.get("url"), "reason": item.get("error") or f"http_{item.get('status')}"})
            continue
        if not expected or source_id in records or item.get("status") != 200 or item.get("error"):
            continue
        if item.get("url") != expected.get("image_url") or "anchay.com.vn/uploads/recipes/" not in item["url"]:
            raise ValueError(f"Image URL does not match the discovered AnChay recipe {source_id}")
        data_url = item.get("data", "")
        if not data_url.startswith("data:image/webp;base64,"):
            raise ValueError(f"Image output is not WebP for AnChay ID {source_id}")
        data = base64.b64decode(data_url.split(",", 1)[1], validate=True)
        with Image.open(BytesIO(data)) as image:
            if image.format != "WEBP" or image.width != item.get("optimizedWidth") or image.height != item.get("optimizedHeight"):
                raise ValueError(f"Optimized image metadata mismatch for AnChay ID {source_id}")
        target = IMAGES / f"anchay-{source_id}.webp"
        target.write_bytes(data)
        records[source_id] = {
            "recipe_id": f"anchay:{source_id}", "source_url": item["url"],
            "local_path": f"/images/sources/anchay/{target.name}",
            "source_bytes": item["sourceBytes"], "source_width": item["width"], "source_height": item["height"],
            "optimized_bytes": len(data), "optimized_width": item["optimizedWidth"], "optimized_height": item["optimizedHeight"],
            "checksum_sha256": hashlib.sha256(data).hexdigest(), "format": "webp", "rights": "user-reported permission for AnChay images",
        }
if not records:
    raise SystemExit("No valid AnChay image captures were found")
(ARCHIVE / "hero-image-records.json").write_text(json.dumps({"source": "AnChay", "records": records}, ensure_ascii=False, indent=2) + "\n")
expected_hero_ids = sorted(row_id for row_id, row in EXPECTED.items() if "/uploads/recipes/" in (row.get("image_url") or ""))
(ARCHIVE / "image-checkpoint.json").write_text(json.dumps({"stage": "hero_images", "processed_ids": sorted(records, key=int), "failed": capture_errors, "expected_image_count": len(expected_hero_ids), "complete": len(records) == len(expected_hero_ids)}, ensure_ascii=False, indent=2) + "\n")
(ARCHIVE / "image-errors.jsonl").write_text("".join(json.dumps(item, ensure_ascii=False) + "\n" for item in capture_errors))
print(json.dumps({"captured": len(records), "source_bytes": sum(row["source_bytes"] for row in records.values()), "optimized_bytes": sum(row["optimized_bytes"] for row in records.values()), "records": records}, ensure_ascii=False, indent=2))
