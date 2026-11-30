#!/usr/bin/env python3
"""Normalize AnChay detail pages captured through the ordinary browser."""
import json
import re
import unicodedata
from difflib import SequenceMatcher
from pathlib import Path
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
ARCHIVE = ROOT / "data-archive/anchay-source"
CAPTURES = ARCHIVE / "page-captures"
DISCOVERY = json.loads((ARCHIVE / "discovery.json").read_text())
discovered = {str(row["source_id"]): row for row in DISCOVERY["recipes"]}
hero_image_records_path = ARCHIVE / "hero-image-records.json"
hero_image_records = json.loads(hero_image_records_path.read_text()).get("records", {}) if hero_image_records_path.exists() else {}
details = {}
errors = []

def text(node):
    return node.get_text(" ", strip=True) if node else ""

def numeric(value):
    if value is None:
        return None
    value = str(value).strip().replace(",", ".")
    match = re.search(r"\d+(?:\.\d+)?", value)
    return float(match.group()) if match else None

def normalize_ingredient_name(name):
    return re.sub(r"\s+", " ", name).strip(" :·-")

for capture in sorted(CAPTURES.glob("anchay-detail-*.json")):
    for page in json.loads(capture.read_text()):
        source_id = str(page.get("id", ""))
        listing = discovered.get(source_id)
        if not listing or page.get("status") != 200 or not page.get("html"):
            errors.append({"id": source_id, "url": page.get("url"), "reason": page.get("error") or f"http_{page.get('status')}"})
            continue
        soup = BeautifulSoup(page["html"], "html.parser")
        title = text(soup.find("h1")) or listing["name"]
        step_heading = next((h for h in soup.find_all(["h2", "h3"]) if "Các Bước Thực Hiện" in text(h)), None)
        step_card = step_heading.find_parent(class_="card") if step_heading else None
        steps = []
        step_images = []
        if step_card:
            for row in step_card.select(".d-flex.gap-3.align-items-start"):
                instruction = text(row.find("p"))
                image = row.find("img")
                if instruction:
                    steps.append({"text": instruction, "image_url": image.get("src") if image else None})
                    if image and image.get("src"):
                        step_images.append(image["src"])

        ingredients = []
        for badge in soup.select(".ingredient-quantity-badge"):
            row = badge.find_parent("li")
            label = row.select_one("label span") if row else None
            name = normalize_ingredient_name(text(label))
            if not name:
                continue
            raw_quantity = badge.get("data-original-quantity")
            unit = (badge.get("data-unit") or "").strip()
            quantity = numeric(raw_quantity)
            ingredients.append({
                "name": name,
                "quantity": quantity,
                "unit": unit,
                "quantity_raw": text(badge),
                "raw": f"{name} {text(badge)}".strip(),
            })

        whole_text = text(soup)
        serving_display = soup.select_one(".servings-display")
        serving_match = re.search(r"(\d+)", text(serving_display)) if serving_display else re.search(r"Khẩu phần\s*(\d+)\s*người", whole_text, re.I)
        prep_match = re.search(r"(?:Thời gian chuẩn bị|Chuẩn bị)\s*[:：]?\s*(\d+)\s*(?:phút|min)", whole_text, re.I)
        cook_match = re.search(r"(?:Thời gian nấu|Thời gian chế biến|Nấu|Chế biến)\s*[:：]?\s*(\d+)\s*(?:phút|min)", whole_text, re.I)
        # Use known page labels only; never infer a time from prose or listing duration.
        image = soup.select_one('img[src*="/uploads/recipes/"]')
        if image is None:
            image = soup.find("img", alt=lambda value: value and title.lower() in value.lower())
        image_reference_url = image.get("src") if image else listing.get("image_url")
        hero_image_record = hero_image_records.get(source_id)
        image_url = hero_image_record.get("local_path") if hero_image_record and image_reference_url == hero_image_record.get("source_url") else None
        meta_description = soup.select_one('meta[property="og:description"]') or soup.select_one('meta[name="description"]')
        description = listing.get("description") or (meta_description.get("content") if meta_description else "")
        category_match = re.search(r"\b(Món\s+(?:Canh|Kho|Xào|Chiên|Lẩu|Nước|Gỏi)|Ăn\s+Sáng)\b", listing.get("listing_text", ""), re.I)
        category = category_match.group(1).title() if category_match else "Món chay"

        nutrition = {}
        nutrition_heading = next((h for h in soup.find_all(["h2", "h3", "h4"]) if "Giá Trị Dinh Dưỡng" in text(h)), None)
        nutrition_text = text(nutrition_heading.find_parent(class_="card")) if nutrition_heading else ""
        for key, patterns in {
            "calories_kcal": [r"([\d.,]+)\s*(?:Calories|kcal)"],
            "protein_g": [r"([\d.,]+)\s*g\s*Đạm"],
            "carbohydrate_g": [r"([\d.,]+)\s*g\s*Carbs?"],
            "fat_g": [r"([\d.,]+)\s*g\s*Béo"],
        }.items():
            match = next((re.search(pattern, nutrition_text, re.I) for pattern in patterns if re.search(pattern, nutrition_text, re.I)), None)
            if match:
                nutrition[key] = numeric(match.group(1))

        normalized_ingredient_names = " ".join(ingredient["name"].lower().replace("nấm đùi gà", "nấm") for ingredient in ingredients)
        if not ingredients:
            vegetarian_classification = "unknown"
        elif re.search(r"\b(thịt|xương|bò|heo|lợn|gà|vịt|cá|tôm|mực|cua|nghêu|sò|ốc|mắm cá|nước mắm cá)\b", normalized_ingredient_names):
            vegetarian_classification = "not_vegetarian"
        elif re.search(r"\b(trứng|sữa|phô mai|bơ sữa|kem sữa|whey)\b", normalized_ingredient_names):
            vegetarian_classification = "lacto_ovo_vegetarian" if "trứng" in normalized_ingredient_names else "lacto_vegetarian"
        else:
            vegetarian_classification = "vegan"
        five_spice = "yes" if re.search(r"ngũ vị(?: hương)?|ngu vi(?: huong)?", normalized_ingredient_names) else "no" if ingredients else "unknown"
        contains_alliums = bool(re.search(r"\b(hành baro|tỏi|hành tím|hành tây|hẹ|kiệu)\b", normalized_ingredient_names)) if ingredients else None

        image_urls = []
        if image_url:
            image_urls.append(image_url)
        image_urls.extend(step_images)
        images = [dict.fromkeys(("url",), url) for url in dict.fromkeys(image_urls)]
        record = {
            "id": f"anchay:{source_id}", "source_id": source_id,
            "name": title, "description": description,
            "category": category, "author": listing.get("author"),
            "source_url": listing.get("canonical_url") or listing["url"],
            "servings": int(serving_match.group(1)) if serving_match else None,
            "prep_time_minutes": int(prep_match.group(1)) if prep_match else None,
            "cook_time_minutes": int(cook_match.group(1)) if cook_match else None,
            "total_time_minutes": (int(prep_match.group(1)) if prep_match else 0) + (int(cook_match.group(1)) if cook_match else 0) or None,
            "difficulty": next((level for level in ["Trung bình", "Dễ", "Khó"] if re.search(rf"\b{re.escape(level)}\b", listing.get("listing_text") or "", re.I)), None),
            "ingredients": ingredients, "instructions": steps,
            "image_url": image_url, "image_reference_url": image_reference_url,
            "image_is_recipe_specific": image_url is not None,
            "image_checksum_sha256": hero_image_record.get("checksum_sha256") if image_url and hero_image_record else None,
            "step_image_urls": step_images, "images": images,
            "tips": [], "nutrition_per_serving": nutrition,
            "vegetarian_classification": vegetarian_classification, "contains_five_spice": five_spice,
            "contains_alliums": contains_alliums,
            "content_rights": "user-reported permission; not independently verified",
            "image_rights": "user-reported permission; not independently verified",
            "image_source": "AnChay page", "verification_status": "source_transcribed_not_cook_tested",
        }
        details[source_id] = record

records = [details[key] for key in discovered if key in details]
with (ARCHIVE / "recipes.jsonl").open("w") as f:
    for record in records:
        f.write(json.dumps(record, ensure_ascii=False) + "\n")
manifest = {"source": "AnChay", "generated_at": __import__("datetime").datetime.now(__import__("datetime").timezone.utc).isoformat(), "images": []}
for record in records:
    for index, url in enumerate([record.get("image_url") or record.get("image_reference_url"), *record.get("step_image_urls", [])]):
        if url:
            hero = index == 0
            image_record = hero_image_records.get(record["source_id"], {}) if hero else {}
            manifest["images"].append({"recipe_id": record["id"], "role": "hero" if hero else "step", "url": record.get("image_reference_url") if hero else url, "local_path": image_record.get("local_path") if hero else None, "checksum_sha256": image_record.get("checksum_sha256") if hero else None, "source_bytes": image_record.get("source_bytes") if hero else None, "optimized_bytes": image_record.get("optimized_bytes") if hero else None, "status": "optimized_local_webp" if hero and image_record else "unverified_generic_candidate" if hero else "remote_reference", "rights": record["image_rights"]})
(ARCHIVE / "image-manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n")
(ARCHIVE / "errors.jsonl").write_text("".join(json.dumps(row, ensure_ascii=False) + "\n" for row in errors))
missing_ingredients = [r["id"] for r in records if not r["ingredients"]]
missing_steps = [r["id"] for r in records if not r["instructions"]]
missing_images = [r["id"] for r in records if not r["image_url"]]
complete_recipe_ids = [r["id"] for r in records if r["ingredients"] and all(item["quantity"] is not None for item in r["ingredients"]) and r["instructions"] and r["servings"] and r["prep_time_minutes"] and r["cook_time_minutes"]]
def name_key(value):
    value = unicodedata.normalize("NFKD", value or "")
    value = "".join(char for char in value if not unicodedata.combining(char)).lower()
    return re.sub(r"[^a-z0-9]+", " ", value).strip()

existing_names = {}
existing_records = {}
def method_text(row):
    instructions = row.get("instructions") or row.get("steps") or []
    if isinstance(instructions, str):
        return instructions
    text_parts = []
    for instruction in instructions:
        if isinstance(instruction, str): text_parts.append(instruction)
        elif isinstance(instruction, dict): text_parts.append(instruction.get("text") or instruction.get("instruction") or instruction.get("name") or "")
    for section in row.get("instruction_sections") or []:
        text_parts.extend(section.get("steps") or [section.get("text", "")])
    return " ".join(text_parts)

def remember(name, source, ingredients=None, method=""):
    key = name_key(name)
    if key:
        existing_names.setdefault(key, []).append(source)
        if ingredients:
            normalized = {name_key(item.get("name", "") if isinstance(item, dict) else str(item)) for item in ingredients}
            normalized.discard("")
            existing_records.setdefault(key, []).append({"source": source, "ingredients": normalized, "method": name_key(method)})

for source_file in [ROOT / "data-archive/monngonmoingay_source_2026-11-14/recipes.jsonl", ROOT / "data-archive/knorr_source_2026-11-15/recipes.jsonl", ROOT / "data-archive/cookpad-vegetarian/recipes.jsonl"]:
    if source_file.exists():
        for line in source_file.read_text().splitlines():
            try:
                row = json.loads(line)
                remember(row.get("name"), str(source_file.relative_to(ROOT)), row.get("ingredients"), method_text(row))
            except (json.JSONDecodeError, TypeError): pass
for match in re.finditer(r"\bname\s*:\s*['\"]([^'\"]+)['\"]", (ROOT / "src/data.ts").read_text()):
    remember(match.group(1), "src/data.ts")
duplicates = []
for row in records:
    key = name_key(row["name"])
    if key not in existing_names:
        continue
    current = {name_key(item["name"]) for item in row["ingredients"]}
    compared = []
    source_method = name_key(" ".join(step["text"] for step in row["instructions"]))
    if current:
        for candidate in existing_records.get(key, []):
            union = current | candidate["ingredients"]
            score = len(current & candidate["ingredients"]) / len(union) if union else 0
            method_similarity = round(SequenceMatcher(None, source_method, candidate["method"]).ratio(), 3) if source_method and candidate["method"] else None
            compared.append({"source": candidate["source"], "ingredient_jaccard": round(score, 3), "same_ingredient_set": current == candidate["ingredients"], "method_similarity": method_similarity, "same_method": method_similarity is not None and method_similarity >= 0.85})
    duplicates.append({"id": row["id"], "name": row["name"], "existing_sources": sorted(set(existing_names[key])), "ingredient_comparisons": compared, "match_type": "normalized_title_collision; review ingredient similarity and cooking method before merge"})
report = {"source": "AnChay", "discovered": len(discovered), "detail_pages_ok": len(records), "detail_failures": errors, "complete_ingredients": sum(bool(r["ingredients"]) for r in records), "complete_quantities": sum(bool(r["ingredients"]) and all(i["quantity"] is not None for i in r["ingredients"]) for r in records), "complete_instructions": sum(bool(r["instructions"]) for r in records), "with_servings": sum(bool(r["servings"]) for r in records), "with_prep_time": sum(bool(r["prep_time_minutes"]) for r in records), "with_cook_time": sum(bool(r["cook_time_minutes"]) for r in records), "complete_recipes": len(complete_recipe_ids), "complete_recipe_ids": complete_recipe_ids, "recipe_specific_hero_images": sum(bool(r["image_url"]) for r in records), "step_images": sum(len(r["step_image_urls"]) for r in records), "generic_image_candidates_not_used": sum(bool(r["image_reference_url"]) and not r["image_is_recipe_specific"] for r in records), "with_nutrition": sum(bool(r["nutrition_per_serving"]) for r in records), "duplicates_by_normalized_title": duplicates, "possible_duplicates_by_ingredients_and_method": sum(1 for collision in duplicates if any(entry["ingredient_jaccard"] >= 0.75 and entry["same_method"] for entry in collision["ingredient_comparisons"])), "missing_ingredients": missing_ingredients, "missing_steps": missing_steps, "missing_images": missing_images}
(ARCHIVE / "report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n")
(ARCHIVE / "checkpoint.json").write_text(json.dumps({"stage": "detail", "processed_ids": sorted(details, key=int), "failed_ids": [row["id"] for row in errors], "complete": len(details) == len(discovered)}, ensure_ascii=False, indent=2) + "\n")
print(json.dumps(report, ensure_ascii=False, indent=2))
