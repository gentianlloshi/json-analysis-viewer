import { useState, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Search, X, Copy, Check, AlertTriangle, BookOpen, CheckCircle,
  HelpCircle, Globe, ArrowRightLeft, FileWarning, ChevronLeft, ChevronRight
} from 'lucide-react';
import { getAllDuasForComparison } from '@/lib/prayerData';
import type { AllDuaComparison } from '@/types/prayer';

const PAGE_SIZE = 20;

export default function AllDuasComparisonTool() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'translated' | 'missing'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all-categories');
  const resetPage = () => setPage(1);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const allDuas = useMemo(() => getAllDuasForComparison(), []);

  // Compute categories
  const categories = useMemo(() => {
    const cats = new Set(allDuas.map(d => d.category));
    return Array.from(cats).sort();
  }, [allDuas]);

  // Compute stats
  const stats = useMemo(() => {
    const total = allDuas.length;
    const translated = allDuas.filter(d => d.hasAlbanian).length;
    const missing = total - translated;
    const percentage = total > 0 ? Math.round((translated / total) * 100) : 0;
    return { total, translated, missing, percentage };
  }, [allDuas]);

  // Handle copying translations
  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Filtered duas
  const filteredDuas = useMemo(() => {
    return allDuas.filter(dua => {
      // Category filter
      if (categoryFilter !== 'all-categories' && dua.category !== categoryFilter) {
        return false;
      }

      // Status filter
      if (statusFilter === 'translated' && !dua.hasAlbanian) {
        return false;
      }
      if (statusFilter === 'missing' && dua.hasAlbanian) {
        return false;
      }

      // Search Query filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const searchableText = [
          dua.id,
          dua.category,
          dua.titleEn,
          dua.titleSq || '',
          dua.translationEn || '',
          dua.translationSq || '',
          dua.transliterationEn || '',
          dua.transliterationSq || '',
          dua.arabic || '',
        ].join(' ').toLowerCase();

        if (!searchableText.includes(query)) {
          return false;
        }
      }

      return true;
    });
  }, [allDuas, categoryFilter, statusFilter, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Stats Summary Panel */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="card-minimal bg-gradient-to-br from-accent/5 to-accent/10 border-accent/20 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-small text-muted-foreground font-medium uppercase tracking-wider">Total Duas</span>
              <BookOpen className="w-5 h-5 text-accent" />
            </div>
            <p className="text-3xl font-bold text-foreground font-serif">{stats.total}</p>
          </div>
          <p className="text-xs text-muted-foreground mt-2">Dua segments in all_duas.json</p>
        </Card>

        <Card className="card-minimal bg-gradient-to-br from-emerald-500/5 to-emerald-500/10 border-emerald-500/20 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-small text-muted-foreground font-medium uppercase tracking-wider">Të Përkthyera</span>
              <CheckCircle className="w-5 h-5 text-emerald-500" />
            </div>
            <p className="text-3xl font-bold text-emerald-500 font-serif">{stats.translated}</p>
          </div>
          <p className="text-xs text-muted-foreground mt-2">Lutje me përkthim shqip</p>
        </Card>

        <Card className="card-minimal bg-gradient-to-br from-destructive/5 to-destructive/10 border-destructive/20 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-small text-muted-foreground font-medium uppercase tracking-wider">Mungojnë</span>
              <AlertTriangle className="w-5 h-5 text-destructive" />
            </div>
            <p className="text-3xl font-bold text-destructive font-serif">{stats.missing}</p>
          </div>
          <p className="text-xs text-muted-foreground mt-2">Lutje që duhen përkthyer</p>
        </Card>

        <Card className="card-minimal bg-gradient-to-br from-cyan-500/5 to-cyan-500/10 border-cyan-500/20 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-small text-muted-foreground font-medium uppercase tracking-wider">Përqindja e Kryer</span>
              <Globe className="w-5 h-5 text-cyan-500" />
            </div>
            <p className="text-3xl font-bold text-cyan-500 font-serif">{stats.percentage}%</p>
          </div>
          <div className="mt-2">
            <Progress value={stats.percentage} className="h-1.5" />
          </div>
        </Card>
      </div>

      {/* Audit Filters Panel */}
      <div className="card-minimal">
        <h2 className="heading-medium text-foreground mb-4 flex items-center gap-2">
          <ArrowRightLeft className="w-5 h-5 text-accent" />
          Filtrimi i all_duas.json (Anglisht & Shqip)
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search bar */}
          <div className="md:col-span-1">
            <label className="text-xs font-semibold text-muted-foreground mb-2 block uppercase tracking-wide">
              Kërko në tekst / ID / Titull
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Kërko..."
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); resetPage(); }}
                className="pl-9 bg-background border-border text-foreground placeholder:text-muted-foreground"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Albanian translation status filter */}
          <div>
            <label className="text-xs font-semibold text-muted-foreground mb-2 block uppercase tracking-wide">
              Statusi i përkthimit Shqip
            </label>
            <div className="flex rounded-md border border-border p-1 bg-background h-10 items-center">
              <button
                type="button"
                onClick={() => { setStatusFilter('all'); resetPage(); }}
                className={`flex-1 text-xs py-1.5 px-2 rounded-md font-medium transition-colors ${
                  statusFilter === 'all'
                    ? 'bg-accent text-accent-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground hover:bg-secondary/40'
                }`}
              >
                Të gjitha
              </button>
              <button
                type="button"
                onClick={() => { setStatusFilter('translated'); resetPage(); }}
                className={`flex-1 text-xs py-1.5 px-2 rounded-md font-medium transition-colors ${
                  statusFilter === 'translated'
                    ? 'bg-accent text-accent-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground hover:bg-secondary/40'
                }`}
              >
                Të përkthyera
              </button>
              <button
                type="button"
                onClick={() => { setStatusFilter('missing'); resetPage(); }}
                className={`flex-1 text-xs py-1.5 px-2 rounded-md font-medium transition-colors ${
                  statusFilter === 'missing'
                    ? 'bg-destructive text-white shadow-sm dark:bg-destructive/80'
                    : 'text-muted-foreground hover:text-foreground hover:bg-secondary/40'
                }`}
              >
                Mungojnë
              </button>
            </div>
          </div>

          {/* Category Filter */}
          <div>
            <label className="text-xs font-semibold text-muted-foreground mb-2 block uppercase tracking-wide">
              Kategoria e lutjes
            </label>
            <Select value={categoryFilter} onValueChange={(v) => { setCategoryFilter(v); resetPage(); }}>
              <SelectTrigger className="bg-background border-border text-foreground">
                <SelectValue placeholder="Të gjitha kategoritë" />
              </SelectTrigger>
              <SelectContent className="max-h-64">
                <SelectItem value="all-categories">Të gjitha kategoritë</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Results Header */}
      {(() => {
        const totalPages = Math.max(1, Math.ceil(filteredDuas.length / PAGE_SIZE));
        const currentPage = Math.min(page, totalPages);
        const pagedDuas = filteredDuas.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
        const handlePageChange = (p: number) => { setPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }); };

        return (<>
      <div className="flex items-center justify-between">
        <p className="text-body text-foreground">
          U gjetën <span className="font-semibold text-accent">{filteredDuas.length}</span> lutje
          {totalPages > 1 && <span className="text-muted-foreground text-sm ml-2">(faqja {currentPage}/{totalPages})</span>}
        </p>
        {statusFilter === 'missing' && (
          <Badge variant="destructive" className="bg-destructive/15 text-destructive dark:bg-destructive/30 border-0 flex gap-1 items-center">
            <AlertTriangle className="w-3.5 h-3.5" />
            Duke shfaqur vetëm lutjet që nuk kanë përkthim shqip
          </Badge>
        )}
      </div>

      {/* Side-by-Side Comparison List */}
      <div className="space-y-6">
        {pagedDuas.length > 0 ? (
          pagedDuas.map((dua) => (
            <Card 
              key={dua.id} 
              className={`card-minimal overflow-hidden transition-all duration-300 ${
                !dua.hasAlbanian 
                  ? 'border-dashed border-destructive/60 hover:border-destructive bg-destructive/5 dark:bg-destructive/5' 
                  : 'hover:border-accent'
              }`}
            >
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 mb-4 border-b border-border gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline" className="font-mono text-xs">
                    {dua.id}
                  </Badge>
                  <Badge variant="secondary" className="bg-secondary/60 text-secondary-foreground text-xs">
                    {dua.category}
                  </Badge>
                </div>
                
                <div>
                  {dua.hasAlbanian ? (
                    <Badge className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-0 text-xs flex gap-1 items-center">
                      <Check className="w-3.5 h-3.5" />
                      Ka përkthim Shqip
                    </Badge>
                  ) : (
                    <Badge variant="destructive" className="bg-destructive/15 text-destructive border-0 text-xs flex gap-1 items-center animate-pulse">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Mungon përkthimi Shqip
                    </Badge>
                  )}
                </div>
              </div>

              {/* Shared Arabic Text */}
              {dua.arabic && (
                <div className="mb-6 bg-secondary/10 dark:bg-secondary/20 rounded-xl p-4 text-center">
                  <p className="text-xs font-semibold text-muted-foreground mb-2 text-left uppercase tracking-wide">
                    Dua Arabic (Origjinale)
                  </p>
                  <p className="text-2xl text-foreground font-serif leading-loose" dir="rtl">
                    {dua.arabic}
                  </p>
                </div>
              )}

              {/* Side-by-Side Columns */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* English Column */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                      🇬🇧 English translation
                    </span>
                    {dua.translationEn && (
                      <button
                        onClick={() => handleCopyText(dua.translationEn || '', `${dua.id}-en`)}
                        className="p-1.5 rounded hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground"
                        title="Copy English translation"
                      >
                        {copiedId === `${dua.id}-en` ? (
                          <Check className="w-3.5 h-3.5 text-accent" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-semibold text-foreground mb-2">{dua.titleEn}</h4>
                    {dua.transliterationEn && (
                      <p className="text-xs font-mono text-muted-foreground bg-secondary/20 rounded p-2.5 mb-3 leading-relaxed">
                        {dua.transliterationEn}
                      </p>
                    )}
                    <p className="text-sm text-foreground leading-relaxed bg-background border border-border/50 rounded-lg p-3">
                      {dua.translationEn || <span className="text-muted-foreground italic">No English translation available</span>}
                    </p>
                  </div>
                </div>

                {/* Albanian Column */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                      🇦🇱 Albanian translation
                    </span>
                    {dua.translationSq && (
                      <button
                        onClick={() => handleCopyText(dua.translationSq || '', `${dua.id}-sq`)}
                        className="p-1.5 rounded hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground"
                        title="Copy Albanian translation"
                      >
                        {copiedId === `${dua.id}-sq` ? (
                          <Check className="w-3.5 h-3.5 text-accent" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}
                  </div>

                  {dua.hasAlbanian ? (
                    <div>
                      <h4 className="text-sm font-semibold text-foreground mb-2">
                        {dua.titleSq || <span className="text-muted-foreground italic">{dua.titleEn} (Shqip)</span>}
                      </h4>
                      {dua.transliterationSq && (
                        <p className="text-xs font-mono text-muted-foreground bg-secondary/20 rounded p-2.5 mb-3 leading-relaxed">
                          {dua.transliterationSq}
                        </p>
                      )}
                      <p className="text-sm text-foreground leading-relaxed bg-background border border-border/50 rounded-lg p-3">
                        {dua.translationSq}
                      </p>
                    </div>
                  ) : (
                    <div className="bg-destructive/10 border border-dashed border-destructive/30 rounded-xl p-6 flex flex-col items-center justify-center text-center h-full min-h-[140px] space-y-3">
                      <FileWarning className="w-8 h-8 text-destructive animate-bounce" />
                      <div>
                        <p className="text-sm font-semibold text-destructive">Mungon përkthimi shqip</p>
                        <p className="text-xs text-muted-foreground max-w-[280px] mt-1">
                          Kjo lutje nuk ka akoma një version shqip të regjistruar në all_duas.json.
                        </p>
                      </div>
                      <button
                        onClick={() => handleCopyText(dua.translationEn || '', `${dua.id}-tr`)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-destructive text-white rounded-lg text-xs font-semibold hover:bg-destructive/90 transition-colors shadow-sm dark:bg-destructive/70"
                      >
                        {copiedId === `${dua.id}-tr` ? (
                          <>
                            <Check className="w-3 h-3" />
                            U Kopjua!
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            Kopjo Anglisht për Përkthim
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          ))
        ) : (
          <div className="card-minimal text-center py-16">
            <HelpCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-body text-foreground font-semibold mb-1">Nuk u gjet asnjë lutje</p>
            <p className="text-small text-muted-foreground max-w-md mx-auto">
              Nuk ka rezultate që përputhen me filtrat tuaj. Provoni të ndryshoni termat e kërkimit ose kategorinë.
            </p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage <= 1}
            className="p-2 rounded-md border border-border text-foreground hover:bg-secondary disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm text-muted-foreground px-3">
            Faqja <span className="font-semibold text-foreground">{currentPage}</span> nga {totalPages}
          </span>
          <button onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage >= totalPages}
            className="p-2 rounded-md border border-border text-foreground hover:bg-secondary disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
      </>); })()}
    </div>
  );
}
