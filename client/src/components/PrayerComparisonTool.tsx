import { useState, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { ChevronDown, Copy, Check } from 'lucide-react';
import { getPrayerComparison, getAllPrayerIds } from '@/lib/prayerData';
import type { PrayerComparison, Prayer } from '@/types/prayer';

export default function PrayerComparisonTool() {
  const [selectedId, setSelectedId] = useState<string>('p1');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const prayerIds = useMemo(() => getAllPrayerIds(), []);
  const comparison = useMemo(() => getPrayerComparison(selectedId), [selectedId]);

  const handleCopyText = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  if (!comparison) {
    return (
      <div className="card-minimal text-center py-12">
        <p className="text-body text-muted-foreground">No comparison data available.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Prayer Selector */}
      <div className="card-minimal">
        <h2 className="heading-medium text-foreground mb-6">Compare Prayer Variants</h2>

        <div>
          <label className="text-small font-semibold text-muted-foreground mb-2 block uppercase tracking-wide">
            Select Prayer ID
          </label>
          <Select value={selectedId} onValueChange={setSelectedId}>
            <SelectTrigger className="bg-background border-border text-foreground">
              <SelectValue placeholder="Select a prayer" />
            </SelectTrigger>
            <SelectContent className="max-h-64">
              {prayerIds.map((id) => (
                <SelectItem key={id} value={id}>
                  {id}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Prayer Info */}
        <div className="mt-6 pt-6 border-t border-border">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-small text-muted-foreground mb-1">Prayer ID</p>
              <p className="heading-medium text-accent">{comparison.id}</p>
            </div>
            <div className="text-right">
              <p className="text-small text-muted-foreground mb-1">Available Variants</p>
              <p className="heading-medium text-accent">{comparison.variants.length}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {comparison.languages.map((lang) => (
              <Badge key={lang} variant="secondary" className="bg-accent/10 text-accent border-0">
                {lang === 'english' ? 'English' : 'Albanian'}
              </Badge>
            ))}
          </div>
        </div>
      </div>

      {/* Side-by-Side Comparison */}
      <div className="space-y-4">
        <h3 className="heading-medium text-foreground">Variant Comparison</h3>

        {comparison.variants.length === 1 ? (
          <div className="card-minimal text-center py-8">
            <p className="text-body text-muted-foreground">
              This prayer has only one variant available.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {comparison.variants.map((prayer, index) => (
              <PrayerVariantCard
                key={`${prayer.id}-${prayer.language}-${index}`}
                prayer={prayer}
                index={index}
                isCopied={copiedIndex === index}
                onCopy={() => handleCopyText(prayer.translation, index)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Comparison Analysis */}
      {comparison.variants.length > 1 && (
        <div className="card-minimal">
          <h3 className="heading-medium text-foreground mb-6">Analysis</h3>

          <div className="space-y-4">
            <div>
              <p className="text-small font-semibold text-muted-foreground mb-2 uppercase tracking-wide">
                Languages Represented
              </p>
              <div className="flex flex-wrap gap-2">
                {comparison.languages.map((lang) => (
                  <Badge key={lang} variant="outline">
                    {lang === 'english' ? '🇬🇧 English' : '🇦🇱 Albanian'}
                  </Badge>
                ))}
              </div>
            </div>

            <Separator />

            <div>
              <p className="text-small font-semibold text-muted-foreground mb-2 uppercase tracking-wide">
                Sources
              </p>
              <div className="flex flex-wrap gap-2">
                {comparison.sources.map((source) => (
                  <Badge key={source} variant="secondary" className="bg-secondary/50">
                    {source}
                  </Badge>
                ))}
              </div>
            </div>

            <Separator />

            <div>
              <p className="text-small font-semibold text-muted-foreground mb-3 uppercase tracking-wide">
                Text Variations
              </p>
              <TextVariationAnalysis variants={comparison.variants} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface PrayerVariantCardProps {
  prayer: Prayer;
  index: number;
  isCopied: boolean;
  onCopy: () => void;
}

function PrayerVariantCard({ prayer, index, isCopied, onCopy }: PrayerVariantCardProps) {
  const languageLabel = prayer.language === 'english' ? 'English' : 'Albanian';

  return (
    <Card className="card-minimal overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between mb-4 pb-4 border-b border-border">
        <div>
          <Badge variant="outline" className="mb-2">
            {languageLabel}
          </Badge>
          <p className="text-small text-muted-foreground">
            Source: <span className="font-semibold text-foreground">{prayer.source}</span>
          </p>
        </div>
        <button
          onClick={onCopy}
          className="p-2 rounded-md hover:bg-secondary transition-colors duration-200"
          title="Copy translation"
        >
          {isCopied ? (
            <Check className="w-4 h-4 text-accent" />
          ) : (
            <Copy className="w-4 h-4 text-muted-foreground hover:text-foreground" />
          )}
        </button>
      </div>

      {/* Arabic Text */}
      <div className="mb-4">
        <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">
          Arabic
        </p>
        <p className="text-lg text-foreground font-serif leading-relaxed" dir="rtl">
          {prayer.arabic}
        </p>
      </div>

      <Separator className="my-4" />

      {/* Transliteration */}
      <div className="mb-4">
        <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">
          Transliteration
        </p>
        <p className="text-sm text-foreground font-mono leading-relaxed">
          {prayer.transliteration}
        </p>
      </div>

      <Separator className="my-4" />

      {/* Translation */}
      <div>
        <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">
          {languageLabel} Translation
        </p>
        <p className="text-sm text-foreground leading-relaxed">
          {prayer.translation}
        </p>
      </div>

      {/* Category Badge */}
      {prayer.categoryName && (
        <>
          <Separator className="my-4" />
          <div>
            <p className="text-xs text-muted-foreground mb-1">Category</p>
            <p className="text-xs text-foreground font-semibold">{prayer.categoryName}</p>
          </div>
        </>
      )}
    </Card>
  );
}

interface TextVariationAnalysisProps {
  variants: Prayer[];
}

function TextVariationAnalysis({ variants }: TextVariationAnalysisProps) {
  // Check if Arabic text is identical across variants
  const arabicTexts = variants.map((v) => v.arabic.trim());
  const arabicIdentical = arabicTexts.every((text) => text === arabicTexts[0]);

  // Check if transliterations are identical
  const transTexts = variants.map((v) => v.transliteration.trim());
  const transIdentical = transTexts.every((text) => text === transTexts[0]);

  // Count unique translations
  const uniqueTranslations = new Set(variants.map((v) => v.translation.trim())).size;

  return (
    <div className="space-y-3 bg-secondary/30 rounded-lg p-4">
      <div className="flex items-start gap-3">
        <div
          className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
            arabicIdentical ? 'bg-green-500' : 'bg-amber-500'
          }`}
        />
        <div>
          <p className="text-small font-semibold text-foreground">
            Arabic Text {arabicIdentical ? '✓ Identical' : '⚠ Varies'}
          </p>
          <p className="text-xs text-muted-foreground">
            {arabicIdentical
              ? 'All variants use the same Arabic text'
              : 'Arabic text differs between variants'}
          </p>
        </div>
      </div>

      <div className="flex items-start gap-3">
        <div
          className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
            transIdentical ? 'bg-green-500' : 'bg-amber-500'
          }`}
        />
        <div>
          <p className="text-small font-semibold text-foreground">
            Transliteration {transIdentical ? '✓ Identical' : '⚠ Varies'}
          </p>
          <p className="text-xs text-muted-foreground">
            {transIdentical
              ? 'All variants use the same transliteration'
              : 'Transliteration differs between variants'}
          </p>
        </div>
      </div>

      <div className="flex items-start gap-3">
        <div className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0 bg-blue-500" />
        <div>
          <p className="text-small font-semibold text-foreground">
            Translations: {uniqueTranslations} Unique
          </p>
          <p className="text-xs text-muted-foreground">
            {uniqueTranslations === 1
              ? 'All translations are identical'
              : `${uniqueTranslations} different translations across ${variants.length} variants`}
          </p>
        </div>
      </div>
    </div>
  );
}
