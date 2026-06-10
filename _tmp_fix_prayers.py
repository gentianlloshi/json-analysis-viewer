import json

def load_json(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        return json.load(f)

def normalize_arabic(text):
    return "".join(text.split())

def main():
    sq_data = load_json(r'c:\IslamicData\json-analysis-viewer\prayers_data.json')
    en_data = load_json(r'c:\IslamicData\json-analysis-viewer\prayers_data_english.json')
    
    en_arabic_map = {}
    en_id_map = {}
    
    for cat in en_data.get('categories', []):
        cat_name = cat.get('categoryName')
        for p in cat.get('prayers', []):
            p_with_cat = dict(p)
            p_with_cat['_orig_cat'] = cat_name
            
            norm = normalize_arabic(p.get('arabic', ''))
            if norm not in en_arabic_map:
                en_arabic_map[norm] = []
            en_arabic_map[norm].append(p_with_cat)
            
            en_id_map[p.get('id')] = p_with_cat

    new_en_data = {'categories': []}
    missing_count = 0
    
    for sq_cat in sq_data.get('categories', []):
        new_en_cat = {
            'categoryName': sq_cat.get('categoryName'), # fallback to SQ cat name
            'prayers': []
        }
        
        # We will try to find the English category name based on the prayers in this category
        en_cat_names = []
        
        for sq_p in sq_cat.get('prayers', []):
            sq_id = sq_p.get('id')
            sq_title = sq_p.get('title')
            sq_arabic = sq_p.get('arabic', '')
            norm_sq = normalize_arabic(sq_arabic)
            
            en_match = None
            
            # For 1-98, trust the ID match as per user instruction
            is_early = False
            try:
                num = int(sq_id.replace('p', '').replace('b', ''))
                if num <= 98:
                    is_early = True
            except:
                pass
                
            if is_early and sq_id in en_id_map:
                en_match = en_id_map[sq_id]
            elif norm_sq in en_arabic_map:
                en_match = en_arabic_map[norm_sq][0]
            elif sq_id in en_id_map:
                en_match = en_id_map[sq_id]
                
            if en_match and en_match.get('_orig_cat'):
                en_cat_names.append(en_match['_orig_cat'])
                
            new_p = {
                'id': sq_id,
                'title': sq_title, # Keep SQ title format "Lutja Nr. X" or translate to "Prayer No. X"? The original english had "Prayer No. X".
                'arabic': sq_arabic,
                'transliteration': en_match.get('transliteration', sq_p.get('transliteration', '')) if en_match else sq_p.get('transliteration', ''),
                'english': en_match.get('english', '') if en_match else '',
                'source': en_match.get('source', sq_p.get('source', '')) if en_match else sq_p.get('source', '')
            }
            
            # Let's format the title properly in English if it matches "Lutja Nr. X"
            if sq_title.startswith("Lutja Nr. "):
                new_p['title'] = sq_title.replace("Lutja Nr.", "Prayer No.")
                
            if not en_match:
                missing_count += 1
                
            new_en_cat['prayers'].append(new_p)
            
        # Determine the most common English category name for this group
        if en_cat_names:
            from collections import Counter
            most_common_cat = Counter(en_cat_names).most_common(1)[0][0]
            new_en_cat['categoryName'] = most_common_cat
            
        new_en_data['categories'].append(new_en_cat)
        
    print(f"Total missing English matches: {missing_count}")
    
    with open(r'c:\IslamicData\json-analysis-viewer\prayers_data_english_fixed.json', 'w', encoding='utf-8') as f:
        json.dump(new_en_data, f, ensure_ascii=False, indent=2)

if __name__ == '__main__':
    main()
