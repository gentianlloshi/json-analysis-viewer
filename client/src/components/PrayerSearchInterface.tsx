import { useState, useMemo, useRef } from 'react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Search, X, Maximize2, Play, Pause, Volume2, ChevronLeft, ChevronRight } from 'lucide-react';
import { filterPrayers, getUniqueSources, getUniqueCategories } from '@/lib/prayerData';
import type { Prayer, FilterOptions } from '@/types/prayer';

const PAGE_SIZE = 20;

interface PrayerSearchInterfaceProps {
  onPrayerSelect?: (prayer: Prayer) => void;
}

export default function PrayerSearchInterface({ onPrayerSelect }: PrayerSearchInterfaceProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [language, setLanguage] = useState<'all' | 'albanian' | 'english'>('all');
  const [source, setSource] = useState('');
  const [onlyAlbanianNotes, setOnlyAlbanianNotes] = useState(false);
  const [englishOnlyNoAlbanian, setEnglishOnlyNoAlbanian] = useState(false);
  const [page, setPage] = useState(1);

  const sources = useMemo(() => getUniqueSources(), []);
  const categories = useMemo(() => getUniqueCategories(), []);

  const filterOptions: FilterOptions = {
    searchQuery,
    language,
    source,
    onlyAlbanianNotes,
    englishOnlyNoAlbanian,
  };

  const results = useMemo(() => filterPrayers(filterOptions), [searchQuery, language, source, onlyAlbanianNotes, englishOnlyNoAlbanian]);
  const totalPages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedResults = results.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const handleClearFilters = () => {
    setSearchQuery('');
    setLanguage('all');
    setSource('');
    setOnlyAlbanianNotes(false);
    setEnglishOnlyNoAlbanian(false);
    setPage(1);
  };

  const hasActiveFilters = searchQuery || language !== 'all' || source || onlyAlbanianNotes || englishOnlyNoAlbanian;

  return (
    <div className="space-y-6">
      {/* Search and Filter Controls */}
      <div className="card-minimal">
        <h2 className="heading-medium text-foreground mb-6">Search & Filter Prayers</h2>

        <div className="space-y-4">
          {/* Search Input */}
          <div>
            <label className="text-small font-semibold text-muted-foreground mb-2 block uppercase tracking-wide">
              Search by ID, Title, or Text
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="e.g., p75, morning, protection..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-background border-border text-foreground placeholder:text-muted-foreground"
              />
            </div>
          </div>

          {/* Language Filter */}
          <div>
            <label className="text-small font-semibold text-muted-foreground mb-2 block uppercase tracking-wide">
              Language
            </label>
            <Select value={language} onValueChange={(value: any) => setLanguage(value)}>
              <SelectTrigger className="bg-background border-border text-foreground">
                <SelectValue placeholder="Select language" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Languages</SelectItem>
                <SelectItem value="english">English</SelectItem>
                <SelectItem value="albanian">Albanian</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Source Filter */}
          <div>
            <label className="text-small font-semibold text-muted-foreground mb-2 block uppercase tracking-wide">
              Source
            </label>
            <Select value={source || 'all-sources'} onValueChange={(val) => setSource(val === 'all-sources' ? '' : val)}>
              <SelectTrigger className="bg-background border-border text-foreground">
                <SelectValue placeholder="Select source" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all-sources">All Sources</SelectItem>
                {sources.map((src) => (
                  <SelectItem key={src} value={src}>
                    {src}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Albanian Notes Only Filter */}
          <div className="flex items-start space-x-3 pt-2">
            <Checkbox
              id="albanian-notes"
              checked={onlyAlbanianNotes}
              onCheckedChange={(checked) => setOnlyAlbanianNotes(checked as boolean)}
              className="mt-0.5"
            />
            <label
              htmlFor="albanian-notes"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-foreground cursor-pointer select-none"
            >
              Shfaq vetëm lutjet pa tekst Arabisht (shënime në shqip)
            </label>
          </div>

          {/* English Only No Albanian Filter */}
          <div className="flex items-start space-x-3 pt-2">
            <Checkbox
              id="english-only"
              checked={englishOnlyNoAlbanian}
              onCheckedChange={(checked) => setEnglishOnlyNoAlbanian(checked as boolean)}
              className="mt-0.5"
            />
            <label
              htmlFor="english-only"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-foreground cursor-pointer select-none"
            >
              Shfaq vetëm lutjet në Anglisht që nuk kanë variant Shqip
            </label>
          </div>

          {/* Clear Filters Button */}
          {hasActiveFilters && (
            <button
              onClick={handleClearFilters}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-md border border-border text-foreground hover:bg-secondary transition-colors duration-200"
            >
              <X className="w-4 h-4" />
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Results Summary */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-body text-foreground">
            <span className="font-semibold text-accent">{results.length}</span>
            {' '}
            result{results.length !== 1 ? 's' : ''} found
          </p>
        </div>
        {hasActiveFilters && (
          <div className="flex flex-wrap gap-2">
            {searchQuery && (
              <Badge variant="secondary" className="bg-accent/10 text-accent border-0">
                Query: {searchQuery}
              </Badge>
            )}
            {language !== 'all' && (
              <Badge variant="secondary" className="bg-accent/10 text-accent border-0">
                {language === 'english' ? 'English' : 'Albanian'}
              </Badge>
            )}
            {source && (
              <Badge variant="secondary" className="bg-accent/10 text-accent border-0">
                {source}
              </Badge>
            )}
            {onlyAlbanianNotes && (
              <Badge variant="secondary" className="bg-accent/10 text-accent border-0">
                Pa Arabisht
              </Badge>
            )}
            {englishOnlyNoAlbanian && (
              <Badge variant="secondary" className="bg-accent/10 text-accent border-0">
                Vetëm Anglisht (S'ka Shqip)
              </Badge>
            )}
          </div>
        )}
      </div>

      {/* Results Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {pagedResults.length > 0 ? (
          pagedResults.map((prayer) => (
            <PrayerCard
              key={`${prayer.id}-${prayer.language}`}
              prayer={prayer}
              onSelect={onPrayerSelect}
            />
          ))
        ) : (
          <div className="col-span-full card-minimal text-center py-12">
            <p className="text-body text-muted-foreground mb-2">Nuk u gjet asnjë lutje.</p>
            <p className="text-small text-muted-foreground">Provoni të ndryshoni filtrat.</p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button onClick={() => { setPage(currentPage - 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }} disabled={currentPage <= 1}
            className="p-2 rounded-md border border-border text-foreground hover:bg-secondary disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm text-muted-foreground px-3">
            Faqja <span className="font-semibold text-foreground">{currentPage}</span> nga {totalPages}
          </span>
          <button onClick={() => { setPage(currentPage + 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }} disabled={currentPage >= totalPages}
            className="p-2 rounded-md border border-border text-foreground hover:bg-secondary disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}

interface PrayerCardProps {
  prayer: Prayer;
  onSelect?: (prayer: Prayer) => void;
}

function PrayerCard({ prayer, onSelect }: PrayerCardProps) {
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Audio is available only for prayers with pXXX IDs (from prayers_data files)
  const audioSrc = /^p\d+$/.test(prayer.id) ? `/audio/${prayer.id}.mp3` : null;

  const toggleAudio = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!audioRef.current) return;
    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
    } else {
      audioRef.current.play();
      setPlaying(true);
    }
  };

  const handleAudioEnd = () => setPlaying(false);

  return (
    <>
      {/* Full Detail Dialog */}
      <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v && audioRef.current) { audioRef.current.pause(); setPlaying(false); } }}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-1">
              <Badge variant="outline" className="text-xs">{prayer.language === 'english' ? 'EN' : 'SQ'}</Badge>
              <span className="text-small font-semibold text-accent">{prayer.id}</span>
              {audioSrc && (
                <Badge variant="secondary" className="text-xs flex items-center gap-1 bg-accent/10 text-accent border-0">
                  <Volume2 className="w-3 h-3" />
                  Audio
                </Badge>
              )}
            </div>
            <DialogTitle className="text-foreground text-left">{prayer.title}</DialogTitle>
          </DialogHeader>

          <div className="space-y-5 pt-2">
            {/* Audio Player */}
            {audioSrc && (
              <div className="flex items-center gap-4 bg-accent/5 border border-accent/20 rounded-xl p-4">
                <audio
                  ref={audioRef}
                  src={audioSrc}
                  onEnded={handleAudioEnd}
                  preload="none"
                />
                <button
                  onClick={toggleAudio}
                  className="w-12 h-12 rounded-full bg-accent flex items-center justify-center text-accent-foreground hover:bg-accent/80 transition-colors shadow-md flex-shrink-0"
                >
                  {playing ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                </button>
                <div>
                  <p className="text-sm font-semibold text-foreground">Dëgjo Recitimin</p>
                  <p className="text-xs text-muted-foreground">Klikoni të luani audioun arabisht</p>
                </div>
              </div>
            )}

            {prayer.arabic && (
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">Arabisht</p>
                <p className="text-xl text-foreground font-serif leading-loose bg-secondary/20 rounded-lg p-4" dir="rtl">
                  {prayer.arabic}
                </p>
              </div>
            )}

            {prayer.transliteration && (
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">Transliterim</p>
                <p className="text-sm text-foreground font-mono bg-secondary/10 rounded-lg p-3 leading-relaxed">
                  {prayer.transliteration}
                </p>
              </div>
            )}

            {prayer.translation && (
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">
                  {prayer.language === 'english' ? 'Anglisht' : 'Shqip'}
                </p>
                <p className="text-sm text-foreground leading-relaxed">
                  {prayer.translation}
                </p>
              </div>
            )}

            <Separator />

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Burimi (Source)</p>
                <p className="text-sm text-foreground font-semibold">{prayer.source}</p>
              </div>
              {prayer.categoryName && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Kategoria</p>
                  <p className="text-sm text-foreground">{prayer.categoryName}</p>
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

    <Card
      className="card-minimal group relative"
      onClick={() => onSelect?.(prayer)}
    >
      {/* Expand button */}
      <button
        className="absolute top-3 right-3 z-10 p-1.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-secondary hover:bg-accent/20 text-muted-foreground hover:text-accent"
        onClick={(e) => { e.stopPropagation(); setOpen(true); }}
        title="Shfaq të plotë"
      >
        <Maximize2 className="w-3.5 h-3.5" />
      </button>

      <div className="space-y-3">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 pr-6">
          <div className="flex-1 min-w-0">
            <p className="text-small font-semibold text-accent mb-1">{prayer.id}</p>
            <h3 className="heading-medium text-foreground truncate group-hover:text-accent transition-colors duration-200">
              {prayer.title}
            </h3>
          </div>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            {audioSrc && (
              <Badge variant="secondary" className="text-xs flex items-center gap-1 bg-accent/10 text-accent border-0 px-1.5">
                <Volume2 className="w-3 h-3" />
              </Badge>
            )}
            <Badge variant="outline" className="text-xs">
              {prayer.language === 'english' ? 'EN' : 'SQ'}
            </Badge>
          </div>
        </div>

        <Separator className="my-2" />

        {/* Arabic Text */}
        <div>
          <p className="text-small text-muted-foreground mb-1">Arabic</p>
          <p className="text-body text-foreground line-clamp-2 font-serif" dir="rtl">
            {prayer.arabic}
          </p>
        </div>

        {/* Transliteration */}
        <div>
          <p className="text-small text-muted-foreground mb-1">Transliteration</p>
          <p className="text-small text-foreground line-clamp-1 font-mono">
            {prayer.transliteration}
          </p>
        </div>

        {/* Translation */}
        <div>
          <p className="text-small text-muted-foreground mb-1">
            {prayer.language === 'english' ? 'English' : 'Albanian'} Translation
          </p>
          <p className="text-small text-foreground line-clamp-2">
            {prayer.translation}
          </p>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-border gap-2">
          <p className="text-xs text-muted-foreground truncate">
            Source: <span className="font-semibold">{prayer.source}</span>
          </p>
          <div className="flex items-center gap-2 flex-shrink-0">
            {audioSrc && (
              <button
                className="text-xs flex items-center gap-1 text-accent hover:text-accent/70 transition-colors"
                onClick={toggleAudio}
                title={playing ? 'Ndale' : 'Dëgjo'}
              >
                {playing
                  ? <Pause className="w-3.5 h-3.5" />
                  : <Play className="w-3.5 h-3.5" />}
                {playing ? 'Ndale' : 'Dëgjo'}
              </button>
            )}
            <button
              className="text-xs text-accent hover:underline flex items-center gap-1"
              onClick={(e) => { e.stopPropagation(); setOpen(true); }}
            >
              <Maximize2 className="w-3 h-3" />
              Shfaq të plotë
            </button>
          </div>
        </div>
      </div>
    </Card>
    </>
  );
}
