/**
 * Centralized prayer data processing.
 * Single source of truth — all components import from here.
 */
import type {
  Prayer,
  PrayerLanguage,
  FilterOptions,
  PrayerPair,
  PrayerCategory,
  PrayerComparison,
  AllDuaComparison,
  RawAlbanianData,
  RawEnglishData,
  RawAllDuasData,
} from '@/types/prayer';

// Re-export types so consumers don't need to import from two places
export type {
  Prayer,
  PrayerLanguage,
  FilterOptions,
  PrayerPair,
  PrayerCategory,
  PrayerComparison,
  AllDuaComparison,
};

import albanianDataRaw from '../../../prayers_data.json';
import englishDataRaw from '../../../prayers_data_english.json';
import allDuasDataRaw from '../../../all_duas.json';

const albanianData = albanianDataRaw as RawAlbanianData;
const englishData = englishDataRaw as RawEnglishData;
const allDuasData = allDuasDataRaw as RawAllDuasData;

// ─── Build unified prayer list ──────────────────────────────────────────────

function buildPrayersList(): Prayer[] {
  const prayers: Prayer[] = [];

  // 1. Albanian data
  if (albanianData?.categories) {
    for (const cat of albanianData.categories) {
      for (const p of cat.prayers) {
        prayers.push({
          id: p.id,
          title: p.title,
          arabic: p.arabic || '',
          transliteration: p.transliteration || '',
          language: 'albanian',
          translation: p.albanian || '',
          source: p.source || 'prayers_data.json',
          categoryName: cat.categoryName,
        });
      }
    }
  }

  // 2. English data
  if (englishData?.categories) {
    for (const cat of englishData.categories) {
      for (const p of cat.prayers) {
        prayers.push({
          id: p.id,
          title: p.title,
          arabic: p.arabic || '',
          transliteration: p.transliteration || '',
          language: 'english',
          translation: p.english || '',
          source: p.source || 'prayers_data_english.json',
          categoryName: cat.categoryName,
        });
      }
    }
  }

  // 3. all_duas.json — deterministic IDs (no Math.random)
  if (Array.isArray(allDuasData)) {
    let duaIndex = 0;
    for (const cat of allDuasData) {
      const catName = cat.category || 'General';
      if (!Array.isArray(cat.duas)) continue;

      for (const dua of cat.duas) {
        const meta = dua.meta || {};
        const detailsArray = dua.details || [];

        for (let segIdx = 0; segIdx < detailsArray.length; segIdx++) {
          const details = detailsArray[segIdx];
          if (!details) continue;

          const baseId = meta.ID || meta.dua_id || `dua_${duaIndex}`;
          const segId = details.dua_segment_id ? `_${details.dua_segment_id}` : '';
          const idBase = `${baseId}${segId}`;

          // English version
          const enTrans = details.i18n?.en?.translation || details.translations;
          if (enTrans) {
            prayers.push({
              id: `${idBase}_en_all`,
              title: meta.i18n?.en?.duaname || meta.duaname || `Prayer ${idBase}`,
              arabic: details.arabic || details.arabic_diacless || '',
              transliteration: details.transliteration || details.i18n?.en?.transliteration || '',
              language: 'english',
              translation: enTrans,
              source: details.reference || details.i18n?.en?.reference || 'all_duas.json',
              categoryName: catName,
            });
          }

          // Albanian version
          const sqTrans = details.i18n?.sq?.translation;
          if (sqTrans) {
            prayers.push({
              id: `${idBase}_sq_all`,
              title: meta.i18n?.sq?.duaname || meta.duaname || `Lutja ${idBase}`,
              arabic: details.arabic || details.arabic_diacless || '',
              transliteration: details.i18n?.sq?.transliteration || details.transliteration || '',
              language: 'albanian',
              translation: sqTrans,
              source: details.i18n?.sq?.reference || details.reference || 'all_duas.json',
              categoryName: catName,
            });
          }

          duaIndex++;
        }
      }
    }
  }

  return prayers;
}

export const prayersData: Prayer[] = buildPrayersList();

// ─── Bilingual pairs (used by BilingualPrayerView) ──────────────────────────

function buildBilingualPairs(): { categories: PrayerCategory[]; allPairs: PrayerPair[] } {
  const sqMap = new Map<string, {
    albanian: string; source: string; categoryName: string;
    title: string; arabic: string; transliteration: string;
  }>();
  const enMap = new Map<string, {
    english: string; source: string; categoryName: string;
    title: string; arabic: string; transliteration: string;
  }>();

  if (albanianData?.categories) {
    for (const cat of albanianData.categories) {
      for (const p of cat.prayers) {
        sqMap.set(p.id, {
          albanian: p.albanian || '',
          source: p.source || '',
          categoryName: cat.categoryName,
          title: p.title,
          arabic: p.arabic || '',
          transliteration: p.transliteration || '',
        });
      }
    }
  }

  if (englishData?.categories) {
    for (const cat of englishData.categories) {
      for (const p of cat.prayers) {
        enMap.set(p.id, {
          english: p.english || '',
          source: p.source || '',
          categoryName: cat.categoryName,
          title: p.title,
          arabic: p.arabic || '',
          transliteration: p.transliteration || '',
        });
      }
    }
  }

  const allIds = new Set([...sqMap.keys(), ...enMap.keys()]);
  const sortedIds = Array.from(allIds).sort((a, b) => {
    const aNum = parseInt(a.replace(/\D/g, ''));
    const bNum = parseInt(b.replace(/\D/g, ''));
    if (!isNaN(aNum) && !isNaN(bNum)) return aNum - bNum;
    return a.localeCompare(b);
  });

  const pairs: PrayerPair[] = [];
  for (const id of sortedIds) {
    if (id.includes('_all')) continue;
    const sq = sqMap.get(id);
    const en = enMap.get(id);
    const ref = sq || en;
    if (!ref) continue;

    pairs.push({
      id,
      title: ref.title,
      categoryAlbanian: sq?.categoryName || en?.categoryName || '',
      categoryEnglish: en?.categoryName || sq?.categoryName || '',
      arabicAlbanian: sq?.arabic || '',
      arabicEnglish: en?.arabic || '',
      transliterationAlbanian: sq?.transliteration || '',
      transliterationEnglish: en?.transliteration || '',
      albanian: sq?.albanian || null,
      english: en?.english || null,
      sourceAlbanian: sq?.source || null,
      sourceEnglish: en?.source || null,
      hasAudio: true,
    });
  }

  const catMap = new Map<string, PrayerPair[]>();
  for (const pair of pairs) {
    const key = pair.categoryAlbanian || pair.categoryEnglish || 'Të tjera';
    if (!catMap.has(key)) catMap.set(key, []);
    catMap.get(key)!.push(pair);
  }

  const categories: PrayerCategory[] = Array.from(catMap.entries()).map(([name, prayers]) => ({
    name,
    prayers,
  }));

  return { categories, allPairs: pairs };
}

const bilingualData = buildBilingualPairs();
export const bilingualCategories: PrayerCategory[] = bilingualData.categories;
export const bilingualPairs: PrayerPair[] = bilingualData.allPairs;

// ─── Query helpers ──────────────────────────────────────────────────────────

export function getUniqueSources(): string[] {
  return Array.from(new Set(prayersData.map(p => p.source))).sort();
}

export function getUniqueCategories(): string[] {
  return Array.from(
    new Set(prayersData.map(p => p.categoryName).filter((c): c is string => Boolean(c)))
  ).sort();
}

export function filterPrayers(options: FilterOptions): Prayer[] {
  return prayersData.filter(prayer => {
    if (options.language !== 'all' && prayer.language !== options.language) return false;
    if (options.source && prayer.source !== options.source) return false;

    if (options.searchQuery.trim()) {
      const query = options.searchQuery.toLowerCase().trim();
      const text = [prayer.id, prayer.title, prayer.transliteration, prayer.translation, prayer.categoryName]
        .join(' ')
        .toLowerCase();
      if (!text.includes(query)) return false;
    }

    if (options.onlyAlbanianNotes) {
      const hasArabicLetters = /[؀-ۿݐ-ݿࢠ-ࣿ]/.test(prayer.arabic);
      if (!(prayer.language === 'albanian' && !hasArabicLetters && prayer.translation.trim())) return false;
    }

    if (options.englishOnlyNoAlbanian) {
      if (prayer.language !== 'english') return false;
      if (prayer.id.includes('_all')) return false;
      if (prayersData.some(p => p.id === prayer.id && p.language === 'albanian')) return false;
    }

    return true;
  });
}

export function getPrayerById(id: string): Prayer | undefined {
  return prayersData.find(p => p.id.toLowerCase() === id.toLowerCase());
}

export function getPrayersByCategory(category: string): Prayer[] {
  return prayersData.filter(p => p.categoryName === category);
}

export function getPrayerVariants(id: string): Prayer[] {
  return prayersData.filter(p => p.id.toLowerCase() === id.toLowerCase());
}

export function getAllPrayerIds(): string[] {
  const ids = new Set(prayersData.map(p => p.id));
  return Array.from(ids).sort((a, b) => {
    const aNum = parseInt(a.replace(/\D/g, ''));
    const bNum = parseInt(b.replace(/\D/g, ''));
    if (!isNaN(aNum) && !isNaN(bNum)) return aNum - bNum;
    return a.localeCompare(b);
  });
}

export function getPrayerComparison(id: string): PrayerComparison | null {
  const variants = getPrayerVariants(id);
  if (variants.length === 0) return null;
  return {
    id,
    title: variants[0].title,
    variants,
    languages: Array.from(new Set(variants.map(p => p.language))),
    sources: Array.from(new Set(variants.map(p => p.source))),
  };
}

export function getPrayersWithVariants(): PrayerComparison[] {
  const ids = getAllPrayerIds();
  const comparisons: PrayerComparison[] = [];
  for (const id of ids) {
    const comparison = getPrayerComparison(id);
    if (comparison && comparison.variants.length > 1) {
      comparisons.push(comparison);
    }
  }
  return comparisons;
}

// ─── all_duas comparison data ───────────────────────────────────────────────

export function getAllDuasForComparison(): AllDuaComparison[] {
  const result: AllDuaComparison[] = [];

  if (!Array.isArray(allDuasData)) return result;

  let duaIndex = 0;
  for (const cat of allDuasData) {
    const catName = cat.category || 'General';
    if (!Array.isArray(cat.duas)) continue;

    for (const dua of cat.duas) {
      const meta = dua.meta || {};
      const detailsArray = dua.details || [];

      for (const details of detailsArray) {
        if (!details) continue;

        const baseId = meta.ID || meta.dua_id || `dua_${duaIndex}`;
        const segId = details.dua_segment_id ? `_${details.dua_segment_id}` : '';
        const id = `${baseId}${segId}`;

        const translationSq = details.i18n?.sq?.translation || undefined;

        result.push({
          id,
          category: catName,
          titleEn: meta.i18n?.en?.duaname || meta.duaname || `Prayer ${id}`,
          titleSq: meta.i18n?.sq?.duaname || undefined,
          arabic: details.arabic || details.arabic_diacless || '',
          transliterationEn: details.transliteration || details.i18n?.en?.transliteration || '',
          transliterationSq: details.i18n?.sq?.transliteration || undefined,
          translationEn: details.i18n?.en?.translation || details.translations || '',
          translationSq,
          hasAlbanian: !!(translationSq && translationSq.trim()),
        });

        duaIndex++;
      }
    }
  }

  return result;
}
