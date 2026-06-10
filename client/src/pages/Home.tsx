import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowRight, Database, GitBranch, Layers, ArrowRightLeft, GitMerge } from "lucide-react";
import { lazy, Suspense, useState } from "react";
import type { Prayer } from "@/types/prayer";

const BilingualPrayerView = lazy(() => import("@/components/BilingualPrayerView"));
const PrayerSearchInterface = lazy(() => import("@/components/PrayerSearchInterface"));
const PrayerComparisonTool = lazy(() => import("@/components/PrayerComparisonTool"));
const AllDuasComparisonTool = lazy(() => import("@/components/AllDuasComparisonTool"));

function TabLoading() {
  return (
    <div className="flex items-center justify-center py-16">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent" />
    </div>
  );
}

export default function Home() {
  const [selectedPrayer, setSelectedPrayer] = useState<Prayer | null>(null);
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-50">
        <div className="container py-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center">
              <Database className="w-5 h-5 text-accent-foreground" />
            </div>
            <div>
              <h1 className="heading-large text-foreground">JSON Analysis Viewer</h1>
              <p className="text-small text-muted-foreground">Data relationships and verification report</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-12">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-1">
            <nav className="sticky top-24 space-y-2">
              <div className="text-small font-semibold text-muted-foreground mb-4 uppercase tracking-wide">
                Navigation
              </div>
              <a
                href="#search"
                className="block px-4 py-2 rounded-md text-body text-foreground hover:bg-secondary transition-colors duration-200"
              >
                Prayer Tools
              </a>
              <a
                href="#overview"
                className="block px-4 py-2 rounded-md text-body text-foreground hover:bg-secondary transition-colors duration-200"
              >
                Report Overview
              </a>
              <a
                href="#findings"
                className="block px-4 py-2 rounded-md text-body text-foreground hover:bg-secondary transition-colors duration-200"
              >
                Key Findings
              </a>
              <a
                href="#diagram"
                className="block px-4 py-2 rounded-md text-body text-foreground hover:bg-secondary transition-colors duration-200"
              >
                Data Relations
              </a>
              <a
                href="#verification"
                className="block px-4 py-2 rounded-md text-body text-foreground hover:bg-secondary transition-colors duration-200"
              >
                Verification
              </a>
              <a
                href="#recommendations"
                className="block px-4 py-2 rounded-md text-body text-foreground hover:bg-secondary transition-colors duration-200"
              >
                Recommendations
              </a>
            </nav>
          </aside>

          {/* Main Content Area */}
          <div className="lg:col-span-3" id="search">
            {/* Prayer Tools Tabs */}
            <div className="card-minimal mb-12">
              <Tabs defaultValue="bilingual" className="w-full">
                <TabsList className="grid w-full grid-cols-4 mb-6">
                  <TabsTrigger value="bilingual">🇦🇱 / 🇬🇧 Shqip & Anglisht</TabsTrigger>
                  <TabsTrigger value="search">Search & Filter</TabsTrigger>
                  <TabsTrigger value="compare">Compare Variants</TabsTrigger>
                  <TabsTrigger value="all-duas">Krahasimi all_duas.json</TabsTrigger>
                </TabsList>

                <TabsContent value="bilingual" className="mt-0">
                  <Suspense fallback={<TabLoading />}><BilingualPrayerView /></Suspense>
                </TabsContent>

                <TabsContent value="search" className="mt-0">
                  <Suspense fallback={<TabLoading />}><PrayerSearchInterface onPrayerSelect={setSelectedPrayer} /></Suspense>
                </TabsContent>

                <TabsContent value="compare" className="mt-0">
                  <Suspense fallback={<TabLoading />}><PrayerComparisonTool /></Suspense>
                </TabsContent>

                <TabsContent value="all-duas" className="mt-0">
                  <Suspense fallback={<TabLoading />}><AllDuasComparisonTool /></Suspense>
                </TabsContent>
              </Tabs>
            </div>

            {/* Selected Prayer Details - Only show in search tab */}
            {selectedPrayer && (
              <div className="card-minimal mb-12">
                <div className="flex items-start justify-between mb-4">
                  <h2 className="heading-large text-foreground">Prayer Details</h2>
                  <button
                    onClick={() => setSelectedPrayer(null)}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    ✕
                  </button>
                </div>
                <Separator className="mb-6" />
                <div className="space-y-6">
                  <div>
                    <p className="text-small font-semibold text-muted-foreground mb-2 uppercase tracking-wide">ID & Title</p>
                    <p className="text-body text-foreground">{selectedPrayer.id} - {selectedPrayer.title}</p>
                  </div>
                  <div>
                    <p className="text-small font-semibold text-muted-foreground mb-2 uppercase tracking-wide">Arabic</p>
                    <p className="text-lg text-foreground font-serif" dir="rtl">{selectedPrayer.arabic}</p>
                  </div>
                  <div>
                    <p className="text-small font-semibold text-muted-foreground mb-2 uppercase tracking-wide">Transliteration</p>
                    <p className="text-body text-foreground font-mono">{selectedPrayer.transliteration}</p>
                  </div>
                  <div>
                    <p className="text-small font-semibold text-muted-foreground mb-2 uppercase tracking-wide">{selectedPrayer.language === 'english' ? 'English' : 'Albanian'} Translation</p>
                    <p className="text-body text-foreground">{selectedPrayer.translation}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
                    <div>
                      <p className="text-small text-muted-foreground mb-1">Source</p>
                      <p className="text-body text-foreground font-semibold">{selectedPrayer.source}</p>
                    </div>
                    <div>
                      <p className="text-small text-muted-foreground mb-1">Language</p>
                      <p className="text-body text-foreground font-semibold">{selectedPrayer.language === 'english' ? 'English' : 'Albanian'}</p>
                    </div>
                  </div>
                  {selectedPrayer.categoryName && (
                    <div>
                      <p className="text-small text-muted-foreground mb-1">Category</p>
                      <p className="text-body text-foreground">{selectedPrayer.categoryName}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
              <div className="card-minimal">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-small text-muted-foreground mb-1">Total Files</p>
                    <p className="heading-large text-accent">3</p>
                  </div>
                  <Layers className="w-5 h-5 text-accent" />
                </div>
              </div>
              <div className="card-minimal">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-small text-muted-foreground mb-1">Total Prayers</p>
                    <p className="heading-large text-accent">867</p>
                  </div>
                  <Database className="w-5 h-5 text-accent" />
                </div>
              </div>
              <div className="card-minimal">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-small text-muted-foreground mb-1">Common IDs</p>
                    <p className="heading-large text-accent">253</p>
                  </div>
                  <GitBranch className="w-5 h-5 text-accent" />
                </div>
              </div>
            </div>

            {/* Report Content */}
            <div id="overview" className="card-minimal mb-8">
              <div className="space-y-6 text-body text-foreground">
                <h1 className="heading-large">JSON Data Analysis Report</h1>

                <h2 className="heading-medium mt-6" id="findings">Overview</h2>
                <p>This analysis examines three JSON files containing Islamic prayer data and their interconnections. The study identifies structural relationships, data consistency, and integration patterns across the datasets.</p>

                <h2 className="heading-medium mt-6">Key Findings</h2>
                <p><strong>all_duas.json</strong> contains 15 categories with 346 total duas (prayers), organized with comprehensive multilingual support. Each dua includes metadata, Arabic text, transliterations, and translations in multiple languages stored within an <code className="bg-secondary/50 px-1.5 py-0.5 rounded text-sm">i18n</code> structure.</p>
                <p><strong>prayers_data.json</strong> (Albanian) comprises 131 categories with 254 prayers, each identified by an ID (e.g., "p75"). The structure includes Arabic text, transliteration, Albanian translation, and source attribution.</p>
                <p><strong>prayers_data_english.json</strong> follows the same organizational pattern as the Albanian version, with 132 categories and 267 prayers.</p>

                <h2 className="heading-medium mt-6">Data Relationships</h2>
                <p>The two prayers_data files demonstrate a strong direct relationship through their ID system. All 253 IDs from the Albanian version appear in the English version, though the English version contains 14 additional prayers not present in the Albanian dataset.</p>
                <p>The all_duas.json file operates independently with its own ID structure (e.g., "1.1", "2.1") that does not directly correspond to the prayers_data ID system. However, semantic analysis reveals a small overlap of 3 prayers with matching Arabic text.</p>

                <h2 className="heading-medium mt-6">Verification Results</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm border border-border rounded-lg overflow-hidden">
                    <thead className="bg-secondary/30">
                      <tr>
                        <th className="text-left px-4 py-2 font-semibold">Metric</th>
                        <th className="text-left px-4 py-2 font-semibold">Value</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-t border-border"><td className="px-4 py-2">IDs in prayers_data.json</td><td className="px-4 py-2">253</td></tr>
                      <tr className="border-t border-border"><td className="px-4 py-2">IDs in prayers_data_english.json</td><td className="px-4 py-2">267</td></tr>
                      <tr className="border-t border-border"><td className="px-4 py-2">Common IDs</td><td className="px-4 py-2">253</td></tr>
                      <tr className="border-t border-border"><td className="px-4 py-2">IDs only in English version</td><td className="px-4 py-2">14</td></tr>
                      <tr className="border-t border-border"><td className="px-4 py-2">Arabic text overlap with all_duas.json</td><td className="px-4 py-2">3 prayers</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Data Relations Diagram */}
            <div id="diagram" className="card-minimal mb-8">
              <h2 className="heading-large mb-6 text-foreground">Data Relations Diagram</h2>
              <div className="bg-secondary/10 border border-border rounded-lg p-8 flex flex-col md:flex-row items-center justify-center gap-8 w-full">
                {/* all_duas node */}
                <div className="flex flex-col items-center p-5 border border-border/50 rounded-xl bg-card shadow-sm w-48 text-center transition-transform hover:scale-105 duration-200">
                  <Database className="w-8 h-8 text-blue-500 mb-3" />
                  <span className="font-semibold text-foreground text-sm">all_duas.json</span>
                  <span className="text-xs text-muted-foreground mt-1">346 duas, 15 categories</span>
                </div>

                {/* semantic overlap arrow */}
                <div className="flex flex-col items-center gap-2">
                  <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Semantic<br/>Overlap</span>
                  <ArrowRightLeft className="w-6 h-6 text-muted-foreground/50" />
                </div>

                {/* prayers_data group */}
                <div className="flex flex-col items-center gap-5 p-6 border border-border/50 rounded-xl bg-accent/5 shadow-sm w-64 transition-transform hover:scale-105 duration-200">
                  <div className="flex flex-col items-center text-center">
                    <Database className="w-6 h-6 text-emerald-500 mb-2" />
                    <span className="font-semibold text-foreground text-sm">prayers_data.json</span>
                    <span className="text-xs text-muted-foreground">Albanian (254 prayers)</span>
                  </div>
                  
                  <div className="flex flex-col items-center gap-1 w-full relative">
                    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-px h-full bg-border/50 -z-10"></div>
                    <div className="flex items-center gap-2 bg-background px-3 py-1.5 rounded-full border border-border shadow-sm">
                      <GitMerge className="w-4 h-4 text-accent" />
                      <span className="text-xs text-foreground font-medium">Direct ID Match</span>
                    </div>
                  </div>

                  <div className="flex flex-col items-center text-center">
                    <Database className="w-6 h-6 text-indigo-500 mb-2" />
                    <span className="font-semibold text-foreground text-sm">prayers_data_english.json</span>
                    <span className="text-xs text-muted-foreground">English (267 prayers)</span>
                  </div>
                </div>
              </div>
              <p className="text-small text-muted-foreground mt-4">
                The diagram illustrates the connections between the three JSON files, showing direct ID-based relationships between prayers_data.json and prayers_data_english.json, and semantic relationships with all_duas.json.
              </p>
            </div>

            {/* Detailed Breakdown */}
            <div id="verification" className="card-minimal mb-8">
              <h2 className="heading-large mb-6 text-foreground">File Structure Details</h2>
              <Tabs defaultValue="all-duas" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="all-duas">all_duas.json</TabsTrigger>
                  <TabsTrigger value="prayers-sq">prayers_data.json</TabsTrigger>
                  <TabsTrigger value="prayers-en">prayers_data_english.json</TabsTrigger>
                </TabsList>

                <TabsContent value="all-duas" className="mt-6">
                  <div className="space-y-4">
                    <div>
                      <p className="text-small font-semibold text-muted-foreground mb-2">Structure Type</p>
                      <p className="text-body text-foreground">Array of 15 categories</p>
                    </div>
                    <div>
                      <p className="text-small font-semibold text-muted-foreground mb-2">Total Items</p>
                      <p className="text-body text-foreground">346 duas (prayers)</p>
                    </div>
                    <div>
                      <p className="text-small font-semibold text-muted-foreground mb-2">Key Fields</p>
                      <div className="bg-secondary/30 rounded p-3 font-mono text-small text-foreground">
                        meta, details, i18n (en, sq)
                      </div>
                    </div>
                    <div>
                      <p className="text-small font-semibold text-muted-foreground mb-2">ID Format</p>
                      <p className="text-body text-foreground">Hierarchical (e.g., "1.1", "2.1")</p>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="prayers-sq" className="mt-6">
                  <div className="space-y-4">
                    <div>
                      <p className="text-small font-semibold text-muted-foreground mb-2">Structure Type</p>
                      <p className="text-body text-foreground">Dictionary with categories array</p>
                    </div>
                    <div>
                      <p className="text-small font-semibold text-muted-foreground mb-2">Total Items</p>
                      <p className="text-body text-foreground">254 prayers across 131 categories</p>
                    </div>
                    <div>
                      <p className="text-small font-semibold text-muted-foreground mb-2">Key Fields</p>
                      <div className="bg-secondary/30 rounded p-3 font-mono text-small text-foreground">
                        id, title, arabic, transliteration, albanian, source
                      </div>
                    </div>
                    <div>
                      <p className="text-small font-semibold text-muted-foreground mb-2">ID Format</p>
                      <p className="text-body text-foreground">Alphanumeric (e.g., "p75", "p76")</p>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="prayers-en" className="mt-6">
                  <div className="space-y-4">
                    <div>
                      <p className="text-small font-semibold text-muted-foreground mb-2">Structure Type</p>
                      <p className="text-body text-foreground">Dictionary with categories array</p>
                    </div>
                    <div>
                      <p className="text-small font-semibold text-muted-foreground mb-2">Total Items</p>
                      <p className="text-body text-foreground">267 prayers across 132 categories</p>
                    </div>
                    <div>
                      <p className="text-small font-semibold text-muted-foreground mb-2">Key Fields</p>
                      <div className="bg-secondary/30 rounded p-3 font-mono text-small text-foreground">
                        id, title, arabic, transliteration, english, source
                      </div>
                    </div>
                    <div>
                      <p className="text-small font-semibold text-muted-foreground mb-2">ID Format</p>
                      <p className="text-body text-foreground">Alphanumeric (e.g., "p75", "p76")</p>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </div>

            {/* Relationship Summary */}
            <div id="recommendations" className="card-minimal">
              <h2 className="heading-large mb-6 text-foreground">Relationship Summary</h2>
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center">
                    <span className="text-accent font-semibold">1</span>
                  </div>
                  <div>
                    <h3 className="heading-medium text-foreground mb-2">Direct ID Mapping</h3>
                    <p className="text-body text-muted-foreground">
                      prayers_data.json and prayers_data_english.json are linguistically paired through their ID system. All 253 IDs from the Albanian version exist in the English version, with 14 additional English-only entries.
                    </p>
                  </div>
                </div>

                <Separator className="my-4" />

                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center">
                    <span className="text-accent font-semibold">2</span>
                  </div>
                  <div>
                    <h3 className="heading-medium text-foreground mb-2">Semantic Overlap</h3>
                    <p className="text-body text-muted-foreground">
                      all_duas.json shares semantic content with the prayers_data files, with 3 prayers containing identical Arabic text. This suggests partial data sharing but with distinct organizational structures.
                    </p>
                  </div>
                </div>

                <Separator className="my-4" />

                <div className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center">
                    <span className="text-accent font-semibold">3</span>
                  </div>
                  <div>
                    <h3 className="heading-medium text-foreground mb-2">Text Variations</h3>
                    <p className="text-body text-muted-foreground">
                      Direct text comparison between prayers_data files reveals variations in diacritical marks and spacing, indicating that while the prayers are the same, their encoding differs slightly between versions.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card mt-16">
        <div className="container py-8">
          <div className="flex items-center justify-between">
            <p className="text-small text-muted-foreground">
              JSON Data Analysis Report • Mburoja e Muslimanit
            </p>
            <a
              href="#"
              className="inline-flex items-center gap-2 text-small text-accent hover:text-accent/80 transition-colors duration-200"
            >
              Back to top
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
