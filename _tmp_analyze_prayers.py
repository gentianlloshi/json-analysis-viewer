import json
import sys

def load_json(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        return json.load(f)

def extract_prayers(data):
    prayers = []
    for category in data.get('categories', []):
        for prayer in category.get('prayers', []):
            prayers.append({
                'id': prayer.get('id'),
                'title': prayer.get('title'),
                'arabic': prayer.get('arabic', '').strip(),
                'categoryName': category.get('categoryName'),
                'full_prayer': prayer
            })
    return prayers

def main():
    sq_data = load_json(r'c:\IslamicData\json-analysis-viewer\prayers_data.json')
    en_data = load_json(r'c:\IslamicData\json-analysis-viewer\prayers_data_english.json')

    sq_prayers = extract_prayers(sq_data)
    en_prayers = extract_prayers(en_data)

    def normalize_arabic(text):
        return "".join(text.split())

    en_arabic_map = {}
    for p in en_prayers:
        norm = normalize_arabic(p['arabic'])
        if norm not in en_arabic_map:
            en_arabic_map[norm] = []
        en_arabic_map[norm].append(p)

    discrepancies = []
    
    with open(r'c:\IslamicData\json-analysis-viewer\_tmp_report.txt', 'w', encoding='utf-8') as out:
        out.write(f"SQ total: {len(sq_prayers)}, EN total: {len(en_prayers)}\n\n")
        
        for i, sq_p in enumerate(sq_prayers):
            sq_norm = normalize_arabic(sq_p['arabic'])
            sq_id = sq_p['id']
            sq_title = sq_p['title']
            
            if sq_norm in en_arabic_map:
                en_matches = en_arabic_map[sq_norm]
                en_match = en_matches[0]
                if en_match['id'] != sq_id:
                    discrepancies.append((sq_id, sq_title, en_match['id'], en_match['title']))
                    out.write(f"MISMATCH: SQ: {sq_id} ({sq_title}) -> EN: {en_match['id']} ({en_match['title']})\n")
            else:
                out.write(f"MISSING_IN_EN: SQ: {sq_id} ({sq_title})\n")

if __name__ == '__main__':
    main()
