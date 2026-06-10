import { useState, useRef, useMemo, useCallback } from 'react';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Play, Pause, Volume2, VolumeX, ChevronLeft, ChevronRight } from 'lucide-react';
import { bilingualCategories, bilingualPairs } from '@/lib/prayerData';
import type { PrayerPair } from '@/types/prayer';

const PAGE_SIZE = 20;

// ─── Audio button ────────────────────────────────────────────────────────────
interface AudioButtonProps {
  prayerId: string;
  currentlyPlaying: string | null;
  onPlay: (id: string, audio: HTMLAudioElement) => void;
  onStop: () => void;
}

function AudioButton({ prayerId, currentlyPlaying, onPlay, onStop }: AudioButtonProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const isPlaying = currentlyPlaying === prayerId;

  const handleClick = useCallback(() => {
    if (isPlaying) {
      audioRef.current?.pause();
      onStop();
      return;
    }

    const audio = new Audio(`/audio/${prayerId}.mp3`);
    audioRef.current = audio;
    audio.onended = () => onStop();
    audio.onerror = () => onStop();
    audio.play().catch(() => onStop());
    onPlay(prayerId, audio);
  }, [isPlaying, prayerId, onPlay, onStop]);

  return (
    <button
      onClick={handleClick}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
        isPlaying
          ? 'bg-accent text-accent-foreground shadow-sm'
          : 'bg-secondary/60 text-muted-foreground hover:bg-accent/20 hover:text-accent'
      }`}
      title={isPlaying ? 'Ndalo' : 'Dëgjo audio'}
    >
      {isPlaying ? <><Pause className="w-3.5 h-3.5" /><span>Ndalo</span></> : <><Play className="w-3.5 h-3.5" /><span>Audio</span></>}
    </button>
  );
}

// ─── Diff badge ──────────────────────────────────────────────────────────────
function DiffBadge({ differs }: { differs: boolean }) {
  if (!differs) return null;
  return (
    <span className="ml-2 px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400 border border-amber-300 dark:border-amber-700">
      NDRYSHON
    </span>
  );
}

// ─── Prayer pair row ─────────────────────────────────────────────────────────
interface PrayerRowProps {
  pair: PrayerPair;
  currentlyPlaying: string | null;
  onPlay: (id: string, audio: HTMLAudioElement) => void;
  onStop: () => void;
  showArabic: boolean;
}

function PrayerRow({ pair, currentlyPlaying, onPlay, onStop, showArabic }: PrayerRowProps) {
  const arabicDiffers = pair.arabicAlbanian.trim() !== pair.arabicEnglish.trim();

  return (
    <div className={`border rounded-xl overflow-hidden bg-card ${arabicDiffers ? 'border-amber-400 dark:border-amber-600' : 'border-border'}`}>
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 bg-secondary/20 border-b border-border">
        <Badge variant="outline" className="text-xs font-mono shrink-0">{pair.id}</Badge>
        <span className="text-sm font-semibold text-foreground flex-1">{pair.title}</span>
        {arabicDiffers && (
          <span className="text-xs font-bold text-amber-600 dark:text-amber-400 hidden sm:block">
            ⚠ Arabisht ndryshon
          </span>
        )}
        <AudioButton prayerId={pair.id} currentlyPlaying={currentlyPlaying} onPlay={onPlay} onStop={onStop} />
      </div>

      {/* Side-by-side */}
      <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-border">
        {/* Albanian */}
        <div className="flex flex-col divide-y divide-border/60">
          <div className="px-4 py-2 bg-secondary/10">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-wide">🇦🇱 Shqip</span>
          </div>
          {showArabic && (
            <div className={`px-4 py-3 ${arabicDiffers ? 'bg-amber-50/50 dark:bg-amber-950/20' : 'bg-background/50'}`}>
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide mb-1 flex items-center">
                ع Arabisht <DiffBadge differs={arabicDiffers} />
              </p>
              <p className="text-lg font-serif leading-loose text-right text-foreground" dir="rtl">
                {pair.arabicAlbanian || <span className="text-muted-foreground italic text-sm">—</span>}
              </p>
            </div>
          )}
          {showArabic && (
            <div className="px-4 py-3">
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide mb-1">Transliterim</p>
              <p className="text-xs font-mono text-foreground leading-relaxed">
                {pair.transliterationAlbanian || <span className="text-muted-foreground italic">—</span>}
              </p>
            </div>
          )}
          <div className="px-4 py-3 flex-1">
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide mb-1">Përkthim</p>
            {pair.albanian ? (
              <p className="text-sm text-foreground leading-relaxed">{pair.albanian}</p>
            ) : (
              <p className="text-xs text-muted-foreground italic">Nuk ka përkthim shqip</p>
            )}
            {pair.sourceAlbanian && (
              <p className="text-[10px] text-muted-foreground/60 mt-3 pt-2 border-t border-border/40">{pair.sourceAlbanian}</p>
            )}
          </div>
        </div>

        {/* English */}
        <div className="flex flex-col divide-y divide-border/60">
          <div className="px-4 py-2 bg-secondary/10">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-wide">🇬🇧 English</span>
          </div>
          {showArabic && (
            <div className={`px-4 py-3 ${arabicDiffers ? 'bg-amber-50/50 dark:bg-amber-950/20' : 'bg-background/50'}`}>
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide mb-1 flex items-center">
                ع Arabisht <DiffBadge differs={arabicDiffers} />
              </p>
              <p className="text-lg font-serif leading-loose text-right text-foreground" dir="rtl">
                {pair.arabicEnglish || <span className="text-muted-foreground italic text-sm">—</span>}
              </p>
            </div>
          )}
          {showArabic && (
            <div className="px-4 py-3">
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide mb-1">Transliterim</p>
              <p className="text-xs font-mono text-foreground leading-relaxed">
                {pair.transliterationEnglish || <span className="text-muted-foreground italic">—</span>}
              </p>
            </div>
          )}
          <div className="px-4 py-3 flex-1">
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide mb-1">Përkthim</p>
            {pair.english ? (
              <p className="text-sm text-foreground leading-relaxed">{pair.english}</p>
            ) : (
              <p className="text-xs text-muted-foreground italic">No English translation</p>
            )}
            {pair.sourceEnglish && (
              <p className="text-[10px] text-muted-foreground/60 mt-3 pt-2 border-t border-border/40">{pair.sourceEnglish}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Pagination controls ─────────────────────────────────────────────────────
function Pagination({ page, totalPages, onPageChange }: { page: number; totalPages: number; onPageChange: (p: number) => void }) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-center gap-2 pt-4">
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        className="p-2 rounded-md border border-border text-foreground hover:bg-secondary disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      <span className="text-sm text-muted-foreground px-3">
        Faqja <span className="font-semibold text-foreground">{page}</span> nga {totalPages}
      </span>
      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        className="p-2 rounded-md border border-border text-foreground hover:bg-secondary disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}

// ─── Main component ──────────────────────────────────────────────────────────
export default function BilingualPrayerView() {
  const [selectedCategory, setSelectedCategory] = useState<string>('__all__');
  const [searchQuery, setSearchQuery] = useState('');
  const [showArabic, setShowArabic] = useState(true);
  const [currentlyPlaying, setCurrentlyPlaying] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);

  const handlePlay = useCallback((id: string, audio: HTMLAudioElement) => {
    currentAudioRef.current?.pause();
    currentAudioRef.current = audio;
    setCurrentlyPlaying(id);
  }, []);

  const handleStop = useCallback(() => {
    currentAudioRef.current = null;
    setCurrentlyPlaying(null);
  }, []);

  const visiblePairs = useMemo(() => {
    let pairs =
      selectedCategory === '__all__'
        ? bilingualPairs
        : (bilingualCategories.find(c => c.name === selectedCategory)?.prayers ?? []);

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      pairs = pairs.filter(
        p =>
          p.albanian?.toLowerCase().includes(q) ||
          p.english?.toLowerCase().includes(q) ||
          p.arabicAlbanian?.includes(q) ||
          p.arabicEnglish?.includes(q) ||
          p.transliterationAlbanian?.toLowerCase().includes(q) ||
          p.transliterationEnglish?.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q) ||
          p.title.toLowerCase().includes(q)
      );
    }

    return pairs;
  }, [selectedCategory, searchQuery]);

  // Reset page when filters change
  const totalPages = Math.max(1, Math.ceil(visiblePairs.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedPairs = visiblePairs.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const handlePageChange = (p: number) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Reset page on filter change
  const handleCategoryChange = (v: string) => { setSelectedCategory(v); setPage(1); };
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => { setSearchQuery(e.target.value); setPage(1); };

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="card-minimal space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">Kategoria</label>
            <Select value={selectedCategory} onValueChange={handleCategoryChange}>
              <SelectTrigger className="bg-background border-border text-foreground">
                <SelectValue placeholder="Zgjidh kategorinë" />
              </SelectTrigger>
              <SelectContent className="max-h-72">
                <SelectItem value="__all__">Të gjitha ({bilingualPairs.length} lutje)</SelectItem>
                {bilingualCategories.map(cat => (
                  <SelectItem key={cat.name} value={cat.name}>{cat.name} ({cat.prayers.length})</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex-1">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1.5 block">Kërko</label>
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Kërko në shqip, anglisht, arabisht..."
              className="w-full px-3 py-2 rounded-md border border-border bg-background text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>
        </div>

        {/* Stats & toggle */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-xs text-muted-foreground">{visiblePairs.length} lutje</span>
            {(() => {
              const diffCount = visiblePairs.filter(p => p.arabicAlbanian.trim() !== p.arabicEnglish.trim()).length;
              return diffCount > 0 ? (
                <span className="text-xs font-semibold text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-900/30 px-2 py-0.5 rounded-full border border-amber-300 dark:border-amber-700">
                  ⚠ {diffCount} me arabisht të ndryshëm
                </span>
              ) : null;
            })()}
            {currentlyPlaying && (
              <span className="text-xs text-accent flex items-center gap-1 animate-pulse">
                <Volume2 className="w-3 h-3" /> Po luan: {currentlyPlaying}
              </span>
            )}
          </div>
          <button
            onClick={() => setShowArabic(v => !v)}
            className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
          >
            {showArabic ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            {showArabic ? 'Fshih arabishten' : 'Trego arabishten'}
          </button>
        </div>
      </div>

      {/* Prayer list (paginated) */}
      {pagedPairs.length === 0 ? (
        <div className="card-minimal text-center py-12">
          <p className="text-body text-muted-foreground">Nuk u gjet asnjë lutje.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {pagedPairs.map(pair => (
            <PrayerRow
              key={pair.id}
              pair={pair}
              currentlyPlaying={currentlyPlaying}
              onPlay={handlePlay}
              onStop={handleStop}
              showArabic={showArabic}
            />
          ))}
        </div>
      )}

      <Pagination page={currentPage} totalPages={totalPages} onPageChange={handlePageChange} />
    </div>
  );
}
