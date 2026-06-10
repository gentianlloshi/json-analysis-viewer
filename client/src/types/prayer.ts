// ─── Raw JSON types (matching the actual file structures) ────────────────────

/** prayers_data.json — Albanian */
export interface RawAlbanianPrayer {
  id: string;
  title: string;
  arabic: string;
  transliteration: string;
  albanian: string;
  source: string;
}

export interface RawAlbanianCategory {
  categoryName: string;
  prayers: RawAlbanianPrayer[];
}

export interface RawAlbanianData {
  categories: RawAlbanianCategory[];
}

/** prayers_data_english.json */
export interface RawEnglishPrayer {
  id: string;
  title: string;
  arabic: string;
  transliteration: string;
  english: string;
  source: string;
}

export interface RawEnglishCategory {
  categoryName: string;
  prayers: RawEnglishPrayer[];
}

export interface RawEnglishData {
  categories: RawEnglishCategory[];
}

/** all_duas.json */
export interface RawDuaI18nEntry {
  translation?: string;
  transliteration?: string;
  reference?: string;
  top?: string;
  bottom?: string;
  duaname?: string;
  chapname?: string;
}

export interface RawDuaDetail {
  book_id?: number;
  transliteration?: string;
  translations?: string;
  dua_segment_id?: string;
  arabic_diacless?: string;
  arabic?: string;
  ID?: string;
  dua_global_id?: number;
  reference?: string;
  app_reference?: string;
  top?: string;
  bottom?: string;
  i18n?: {
    en?: RawDuaI18nEntry;
    sq?: RawDuaI18nEntry;
  };
}

export interface RawDuaMeta {
  book_id?: number;
  chapname?: string;
  chap_id?: number;
  tags?: string;
  category?: string;
  duaname?: string;
  dua_id?: string;
  ID?: string;
  dua_global_id?: number;
  i18n?: {
    en?: { chapname?: string; duaname?: string };
    sq?: { chapname?: string; duaname?: string };
  };
}

export interface RawDua {
  meta: RawDuaMeta;
  details: RawDuaDetail[];
}

export interface RawDuaCategory {
  category: string;
  slug?: string;
  duas: RawDua[];
}

export type RawAllDuasData = RawDuaCategory[];

// ─── App-level types (used by components) ────────────────────────────────────

export type PrayerLanguage = 'albanian' | 'english';

export interface Prayer {
  id: string;
  title: string;
  arabic: string;
  transliteration: string;
  language: PrayerLanguage;
  translation: string;
  source: string;
  categoryName?: string;
}

export interface FilterOptions {
  searchQuery: string;
  language: 'all' | PrayerLanguage;
  source: string;
  onlyAlbanianNotes?: boolean;
  englishOnlyNoAlbanian?: boolean;
}

export interface PrayerPair {
  id: string;
  title: string;
  categoryAlbanian: string;
  categoryEnglish: string;
  arabicAlbanian: string;
  arabicEnglish: string;
  transliterationAlbanian: string;
  transliterationEnglish: string;
  albanian: string | null;
  english: string | null;
  sourceAlbanian: string | null;
  sourceEnglish: string | null;
  hasAudio: boolean;
}

export interface PrayerCategory {
  name: string;
  prayers: PrayerPair[];
}

export interface PrayerComparison {
  id: string;
  title: string;
  variants: Prayer[];
  languages: string[];
  sources: string[];
}

export interface AllDuaComparison {
  id: string;
  category: string;
  titleEn: string;
  titleSq?: string;
  arabic?: string;
  transliterationEn?: string;
  transliterationSq?: string;
  translationEn?: string;
  translationSq?: string;
  hasAlbanian: boolean;
}
