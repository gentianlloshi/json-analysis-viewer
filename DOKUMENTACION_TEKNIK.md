# Dokumentacion Teknik — json-analysis-viewer

## Qëllimi i projektit

Aplikacion web për verifikim manual të të dhënave të lutjeve islame të përdorura në aplikacionin Flutter **"Mburoja e Muslimanit"**. Mundëson krahasim krah-për-krah të dy versioneve gjuhësore (Shqip / Anglisht), dëgjim audio, dhe kontroll të konsistencës së teksteve arabike dhe transliterimeve.

---

## Stack Teknologjik

| Teknologji | Versioni | Roli |
|-----------|---------|------|
| React | 19.2 | UI framework |
| TypeScript | 5.6.3 | Type safety |
| Vite | 7.x | Build tool dhe dev server |
| Tailwind CSS | 4.x | Styling |
| shadcn/ui + Radix UI | — | Komponentët UI |
| wouter | 3.3.5 | Client-side routing |
| Express | 4.x | Server për production |
| pnpm | 10.4.1 | Package manager |

---

## Struktura e Skedarëve

```
json-analysis-viewer/
│
├── client/                          # Frontend (Vite root)
│   ├── index.html
│   ├── public/
│   │   └── audio/                   # ~310 skedarë MP3 (p1.mp3 ... p328.mp3)
│   └── src/
│       ├── main.tsx                 # Entry point React
│       ├── App.tsx                  # Router + ThemeProvider
│       ├── index.css                # Tailwind + CSS variables
│       ├── pages/
│       │   └── Home.tsx             # Faqja e vetme (SPA)
│       ├── components/
│       │   ├── BilingualPrayerView.tsx      # Krahasimi SQ/EN (i ri)
│       │   ├── PrayerSearchInterface.tsx    # Kërkim dhe filtrim
│       │   ├── PrayerComparisonTool.tsx     # Krahasim sipas ID
│       │   ├── AllDuasComparisonTool.tsx    # Auditim all_duas.json
│       │   └── ui/                          # Komponentët shadcn/ui
│       ├── lib/
│       │   ├── prayerData.ts        # Shtresa e të dhënave (layer)
│       │   └── utils.ts             # Utilities (cn())
│       └── contexts/
│           └── ThemeContext.tsx     # Light/dark theme
│
├── server/
│   └── index.ts                     # Express server (production only)
│
├── prayers_data.json                # Të dhënat shqip (255 lutje)
├── prayers_data_english.json        # Të dhënat anglisht (267 lutje)
├── all_duas.json                    # Dataset i zgjeruar (436 hyrje)
├── arabic_quran.json                # Tekstet kuranore arabike
│
└── vite.config.ts                   # Konfigurim Vite
```

---

## Të Dhënat (JSON)

Projekti përdor tre skedarë JSON kryesorë, të importuar direkt si module nga Vite (pa asnjë API call):

### `prayers_data.json` — Versioni Shqip

```json
{
  "categories": [
    {
      "categoryName": "FJALËT E KUJTIMIT TË MËNGJESIT DHE MBRËMJES",
      "prayers": [
        {
          "id": "p75",
          "title": "Lutja nr. 75",
          "arabic": "أَعُوذُ بِاللَّهِ...",
          "transliteration": "A'udhu billahi...",
          "albanian": "Kërkoj mbrojtje tek Allahu...",
          "source": "Buhariu dhe Muslimi"
        }
      ]
    }
  ]
}
```

255 lutje, 131 kategori. ID-të janë `p1`–`p267` (me disa të mungojnë).

### `prayers_data_english.json` — Versioni Anglisht

Strukturë identike me versionin shqip, por fusha `albanian` zëvendësohet me `english`. 267 lutje, 132 kategori. Të gjitha 255 ID-të shqipe janë të pranishme, plus 14 shtesë.

### `all_duas.json` — Dataset i zgjeruar

Strukturë e ndryshme dhe më e thellë:

```json
[
  {
    "category": "Sleep",
    "slug": "sleeping",
    "duas": [
      {
        "meta": {
          "ID": "28.1",
          "duaname": "Last three Surahs of the Quran",
          "i18n": { "en": {...}, "sq": {...} }
        },
        "details": [
          {
            "arabic": "...",
            "transliteration": "Bismillaahir-Rahmaanir-Raheem...",
            "translations": "In the name of Allah...",
            "i18n": {
              "en": { "translation": "...", "transliteration": "..." },
              "sq": { "translation": "...", "transliteration": "..." }
            }
          }
        ]
      }
    ]
  }
]
```

15 kategori, 436 hyrje (pas shtimit të Es-Sexhdes dhe El-Mulkut). ID-të janë hierarkike: `1.1`, `28.2_3`, `28.sajdah`, etj.

---

## Shtresa e të Dhënave — `prayerData.ts`

Ky skedar është pika qendrore e importit dhe transformimit të të dhënave. Ekzekutohet një herë gjatë ngarkimit të modulit dhe ndërton array-in global `prayersData: Prayer[]`.

### Interfacet kryesore

```typescript
interface Prayer {
  id: string;
  title: string;
  arabic: string;
  transliteration: string;
  language: 'albanian' | 'english';
  translation: string;
  source: string;
  categoryName?: string;
}
```

### Logjika e ndërtimit të `prayersData`

1. **Lexon `prayers_data.json`** → shton çdo lutje me `language: 'albanian'`
2. **Lexon `prayers_data_english.json`** → shton çdo lutje me `language: 'english'`
3. **Lexon `all_duas.json`** → për çdo segment `details`, shton dy hyrje: `{id}_en_all` (anglisht) dhe `{id}_sq_all` (shqip) nëse ekzistojnë

ID-të nga `all_duas.json` marrin prapashtesën `_en_all` ose `_sq_all` për të mos konfliktuar me ID-të `p75`, `p76`, etj.

### Funksionet e eksportuara

| Funksioni | Përshkrimi |
|-----------|-----------|
| `filterPrayers(options)` | Filtron sipas gjuhës, burimit, kërkimit, kategorie |
| `getPrayerById(id)` | Kthen një lutje sipas ID |
| `getPrayersByCategory(cat)` | Kthen lutjet e një kategorie |
| `getPrayerVariants(id)` | Kthen të gjitha versionet gjuhësore të një lutjeje |
| `getPrayerComparison(id)` | Kthen krahasim të strukturuar sipas ID |
| `getPrayersWithVariants()` | Kthen të gjitha lutjet me variante gjuhësore |
| `getAllDuasForComparison()` | Kthen të gjitha hyrjet e `all_duas.json` të formatuara |

---

## Komponentët Kryesorë

### `BilingualPrayerView.tsx` — Komponent kryesor

Importon direkt `prayers_data.json` dhe `prayers_data_english.json` (jo `prayerData.ts`) për të pasur kontroll të plotë mbi krahasimin.

**Ndërtimi i të dhënave — `buildData()`:**

Krijon array-in `PrayerPair[]` duke bashkuar lutjet sipas ID. Për çdo ID:
- Kërkon hyrjen shqip → `arabicAlbanian`, `transliterationAlbanian`, `albanian`
- Kërkon hyrjen anglisht → `arabicEnglish`, `transliterationEnglish`, `english`
- Llogarit `arabicDiffers = arabicAlbanian.trim() !== arabicEnglish.trim()`

**Renditja dhe grupimi:**
Çiftet grupohen sipas kategorisë shqipe (`categoryAlbanian`). `visiblePairs` llogaritet me `useMemo` duke aplikuar filtrin e kategorisë dhe kërkimin me tekst.

**Kontrolli i audios — `currentAudioRef`:**

```typescript
const currentAudioRef = useRef<{ id: string; audio: HTMLAudioElement } | null>(null);

function handlePlay(id: string, audio: HTMLAudioElement) {
  if (currentAudioRef.current && currentAudioRef.current.id !== id) {
    currentAudioRef.current.audio.pause();
  }
  currentAudioRef.current = { id, audio };
}
```

Audio ngarkohet lazily brenda komponentit `AudioButton` si `new Audio('/audio/${id}.mp3')`. Vetëm një audio mund të luajë njëherësh.

**Nënvizimi i mospërputhjeve:**
Çdo rresht lutjeje ka `border-amber-200` dhe badge `NDRYSHON` kur `arabicDiffers === true`. Transliterimet nuk krahasohen (sisteme të ndryshme fonetike SQ/EN).

### `PrayerSearchInterface.tsx`

Përdor `filterPrayers()` nga `prayerData.ts`. Mundëson kërkim me tekst të lirë në të gjitha fushat (id, titull, transliterim, përkthim, kategori). Filtrime shtesë: gjuha, burimi, dhe dy filtra specifikë:
- `onlyAlbanianNotes` — shfaq vetëm hyrjet shqipe pa tekst arabik
- `englishOnlyNoAlbanian` — shfaq lutjet angleze pa variant shqip

### `PrayerComparisonTool.tsx`

Merr një ID dhe shfaq të dy versionet gjuhësore krah-për-krah, duke përdorur `getPrayerComparison()`.

### `AllDuasComparisonTool.tsx`

Visualizon të gjitha hyrjet e `all_duas.json` duke treguar nëse kanë version shqip (`hasAlbanian`) dhe duke krahasuar transliterimet EN/SQ.

---

## Routing dhe Layout

Aplikacioni është SPA me vetëm një rrugë (`/`). **wouter** menaxhon rutimin:

```
App.tsx
  └─ ThemeProvider (light mode default)
      └─ TooltipProvider
          └─ Router (wouter Switch)
              └─ Route "/" → Home.tsx
```

`Home.tsx` ka layout me dy kolona (sidebar navigim + content kryesor). Brenda content-it kryesor, 4 tab:

1. **🇦🇱 / 🇬🇧 Shqip & Anglisht** → `BilingualPrayerView` (default)
2. **Search & Filter** → `PrayerSearchInterface`
3. **Compare Variants** → `PrayerComparisonTool`
4. **Krahasimi all_duas.json** → `AllDuasComparisonTool`

---

## Build dhe Deploy

**Development:**
```bash
pnpm dev        # Vite dev server në port 3000
```

**Production:**
```bash
pnpm build      # Vite build → dist/public/ + esbuild server/index.ts → dist/index.js
pnpm start      # node dist/index.js (Express sirve dist/public/)
```

Vite konfiguron alias-et:
- `@` → `client/src/`
- `@shared` → `shared/`

---

## Konfigurim Vite

Vite ka tre plugin shtesë jashtë standardit:

1. **`vitePluginManusDebugCollector`** — Kap logs nga browseri gjatë dev dhe i shkruan në `.manus-logs/browserConsole.log`. Auto-trim kur kalon 1MB.
2. **`vitePluginStorageProxy`** — Proxy për `/manus-storage/` drejt një API të jashtëm (Forge API).
3. **`vitePluginManusRuntime`** — Plugin specifik i platformës Manus.

Gjatë build-it, `fs.strict: true` dhe `deny: ["**/.*"]` bllokojnë qasjen në skedarë të fshehur.

---

## Skedarët Audio

310 skedarë MP3 në `client/public/audio/` të emërtuar `p{n}.mp3`. Nuk janë sekuencialë — disa numra mungojnë (p.sh. nuk ekzistojnë p71, p73, p95, p105, p106, etj.). Audio aksesohn direkt nga URL-ja statike `/audio/p{n}.mp3`.

---

## Skedarët Referentialë (rrënja e projektit)

Skedarë burimi dhe referencë që nuk importohen direkt nga aplikacioni:

| Skedari | Përshkrimi |
|---------|-----------|
| `arabic_quran.json` | Tekstet kuranore arabike |
| `en_sahih.json` | Përkthimi Sahih anglisht |
| `sq_nahi.json` | Përkthimi Nahi shqip |
| `husn_en.json` | Hisnul Muslim anglisht |
| `transliterations.json` | Transliterime të ndryshme |
| `english-transliteration-tajweed.json` | Transliterim me tajwid (6236 ajete, çelës `"surja:ajeti"`) |
| `english-hisnul-muslm.pdf` | Burimi PDF i Hisnul Muslim anglisht |
| `template.json` | Template strukturor |
