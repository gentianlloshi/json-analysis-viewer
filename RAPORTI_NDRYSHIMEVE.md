# Raporti i Ndryshimeve — Sesioni i Verifikimit të të Dhënave

**Projekti:** Mburoja e Muslimanit — json-analysis-viewer  
**Data:** 8 Qershor 2026  
**Qëllimi:** Verifikim dhe pastrim manual i të dhënave të lutjeve për aplikacionin Flutter

---

## 1. Komponent i ri — BilingualPrayerView

**Skedari:** `client/src/components/BilingualPrayerView.tsx` *(i ri)*

Pamje e re krah-për-krah (Shqip / Anglisht) për krahasim vizual të të dy versioneve të çdo lutjeje. Veçoritë:

- Shfaqje paralele: arabisht, transliterim dhe përkthim për të dyja gjuhët
- Nënvizim me ngjyrë ambër kur teksti arabik ndryshon ndërmjet dy skedarëve
- Buton audio (play/pause) për çdo lutje — vetëm një audio njëherësh
- Filtër sipas kategorisë dhe kërkim me tekst të lirë
- Numërim automatik i lutjeve me mospërputhje arabike
- Toggle për fshehje/shfaqje të tekstit arabik

**Skedari:** `client/src/pages/Home.tsx` *(i modifikuar)*

- U shtua tab i ri "🇦🇱 / 🇬🇧 Shqip & Anglisht" si tab i parë me fokus automatik
- TabsList u zgjerua nga 3 në 4 kolona

---

## 2. Pastrim i skedarit `prayers_data.json` (Shqip)

**Problema:** Fushat arabike dhe përkthimet shqipe kishin kllapa të jashtme të panevojshme si `((tekst))` ose `(tekst)`.

| Fushe | Ndryshime |
|-------|-----------|
| `arabic` | U hoqën të gjitha shtresat e kllapave të jashtme + pikat e shpërndara |
| `albanian` (përkthimi) | U hoqën kllapat e jashtme nga 253 hyrje |

**Rezultati:** 0 hyrje me kllapa të jashtme në të dyja fushat.

---

## 3. Pastrim i skedarit `prayers_data_english.json` (Anglisht)

**Problema:** Fushat arabike dhe transliterimet kishin kllapa të jashtme dhe pika shpërndarëse.

| Fushe | Ndryshime |
|-------|-----------|
| `arabic` | U hoqën kllapat e jashtme (3 raunde pastrimi: 15 + 251 + 170 hyrje) + pika |
| `transliteration` | U hoqën kllapat e jashtme nga 213 hyrje |

**Arsyeja e raundeve të shumta:** Funksioni i parë hiqte vetëm një shtresë kllape. U rishkrua me `while` loop për të hequr të gjitha shtresat rekursivisht.

**Rezultati:** 0 hyrje me kllapa të jashtme.

---

## 4. Shtim transliterimesh në `prayers_data_english.json`

**Problema:** 7 lutje kuranore kishin fushën `transliteration` bosh ose me tekst instruksioni si `'Recite Ayat-Al-Kursiy...'`.

**Burimet:** `all_duas.json` (segmentet ekzistuese) + `english-transliteration-tajweed.json` (skedar i ngarkuar nga përdoruesi).

| ID | Titulli | Transliterimi nga |
|----|---------|-------------------|
| `p70` | 3 Quls — kontekst gjumi | `all_duas.json` ID `28.1` (3 segmente) |
| `p71` | Ajeti el-Kursij — kontekst gjumi | `all_duas.json` ID `28.2_1` deri `28.2_9` |
| `p75` | Ajeti el-Kursij — mëngjes/mbrëmje (me A'oothu) | `all_duas.json` ID `27.2_1` deri `27.2_10` |
| `p76` | 3 Quls — mëngjes/mbrëmje | `all_duas.json` ID `28.1` (3 segmente) |
| `p100` | Ajeti el-Kursij — kontekst tjetër | `all_duas.json` ID `28.2_1` deri `28.2_9` |
| `p101` | El-Bekare 285-286 | `all_duas.json` ID `28.3_1` + `28.3_2` |
| `p110` | Es-Sexhde + El-Mulk — para gjumit | `english-transliteration-tajweed.json` suret 32 dhe 67 |

**Statistika pas shtimit:**
- Me transliterim: **230 / 267** lutje
- Pa transliterim: **37** (tekste hadith/instruksioni që nuk kanë nevojë)

---

## 5. Shtim në `all_duas.json`

**Problema:** Surja Es-Sexhde dhe Surja El-Mulk mungonin plotësisht nga skedari.

**Burim:** `english-transliteration-tajweed.json` (transliterim me tajwid, ajet-për-ajet)

Dy hyrje të reja u shtuan në kategorinë **Sleep**:

| ID | Surja | Ajete | Detaje |
|----|-------|-------|--------|
| `28.sajdah` | Surah As-Sajdah (32) | 30 | 30 detaje, një transliterim për çdo ajet |
| `28.mulk` | Surah Al-Mulk (67) | 30 | 30 detaje, një transliterim për çdo ajet |

**Statistika pas shtimit:**
- `all_duas.json` total hyrje: **436** (nga 392 më parë, +44 hyrje të reja)

---

## Përmbledhje

| Skedar | Lloji i ndryshimit | Hyrje të prekura |
|--------|--------------------|-----------------|
| `BilingualPrayerView.tsx` | I ri — komponent React | — |
| `Home.tsx` | Tab i ri i shtuar | — |
| `prayers_data.json` | Pastrim kllapash | ~506 hyrje |
| `prayers_data_english.json` | Pastrim kllapash + transliterime | ~651 + 7 hyrje |
| `all_duas.json` | Hyrje të reja (Es-Sexhde, El-Mulk) | +2 hyrje (+60 detaje) |
