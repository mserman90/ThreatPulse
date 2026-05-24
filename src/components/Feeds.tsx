import { Twitter, Newspaper } from 'lucide-react';
import { TOPICS, type FeedItem } from '@/lib/constants';
import { extractContent, virtualizeName, cn } from '@/lib/utils';

interface FeedsProps {
  networkData: FeedItem[];
  osintData: FeedItem[];
  maxFeedMessages: number;
}

export function Feeds({ networkData, osintData, maxFeedMessages }: FeedsProps) {
  
  const topicColors: Record<string, string> = {
    amber: 'border-amber-500 bg-amber-900/30 text-amber-400',
    red: 'border-red-500 bg-red-900/30 text-red-400',
    green: 'border-green-500 bg-green-900/30 text-green-400',
    cyan: 'border-cyan-400 bg-cyan-900/30 text-cyan-400',
    lime: 'border-lime-400 bg-lime-900/30 text-lime-400',
  };

  const getMatchedTopic = (text: string, isOsint = false) => {
    return TOPICS.find(t => 
      isOsint 
        ? t.keywords.some(kw => text.toLowerCase().includes(kw.toLowerCase()))
        : t.networkKeywords.some(kw => text.toLowerCase().includes(kw.toLowerCase()))
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
      {/* Network Feed */}
      <div className="bg-bg-card rounded-xl border border-border-subtle p-4">
          <h2 className="font-display text-lg font-semibold flex items-center gap-2 mb-3">
              <Twitter className="text-white w-5 h-5 fill-current" />
              X (Sosyal) Akışı
              <span className="ml-2 w-2 h-2 rounded-full bg-amber-400 status-online"></span>
          </h2>
          <div className="h-64 overflow-y-auto space-y-2 data-feed pr-2">
            {networkData.length === 0 ? (
              <div className="text-center text-slate-500 py-8 font-mono border border-dashed border-slate-700 rounded p-4 w-full h-full flex flex-col items-center justify-center">
                <span className="text-2xl mb-2 block text-slate-600">Ø</span>
                Veri mevcut değil<br/>
                <span className="text-xs">Kaynaklara erişilemiyor veya akış boş.</span>
              </div>
            ) : networkData.slice(0, maxFeedMessages).map((item, idx) => {
                const time = item.pubDate ? new Date(item.pubDate).toLocaleTimeString('tr-TR') : '';
                let rawText = (item.title || item.content || '').replace(/\s-\s(Twitter|X)$/i, '');
                const cleanText = extractContent(rawText);
                const user = virtualizeName(item.source || item.author || 'Anonim X Kullanıcısı');
                const matchedTopic = getMatchedTopic(rawText, false);
                const topicColorClass = matchedTopic ? topicColors[matchedTopic.color] : 'border-slate-700';
                
                return (
                  <div key={idx} className={cn("p-3 bg-bg-secondary rounded border-l-2", topicColorClass.split(' ')[0])}>
                      <div className="flex items-start gap-2">
                          <Twitter className="text-slate-500 mt-1 w-4 h-4 flex-shrink-0" />
                          <div className="flex-1">
                              <a href={item.link} target="_blank" rel="noreferrer" className="text-sm line-clamp-2 hover:text-cyan-400 transition-colors">
                                {cleanText}
                              </a>
                              <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
                                  <span className="text-white font-medium">@{user}</span>
                                  <span>•</span>
                                  <span className="font-mono">{time}</span>
                              </div>
                          </div>
                          {matchedTopic && (
                            <span className={cn("text-[10px] px-2 py-0.5 rounded", topicColors[matchedTopic.color].split(' ').slice(1).join(' '))}>
                                {matchedTopic.name}
                            </span>
                          )}
                      </div>
                  </div>
                );
            })}
          </div>
      </div>

      {/* OSINT Feed */}
      <div className="bg-bg-card rounded-xl border border-border-subtle p-4">
          <h2 className="font-display text-lg font-semibold flex items-center gap-2 mb-3">
              <Newspaper className="text-green-400 w-5 h-5" />
              Açık Kaynak (OSINT)
              <span className="ml-2 w-2 h-2 rounded-full bg-green-500 status-online"></span>
          </h2>
          <div className="h-64 overflow-y-auto space-y-2 data-feed pr-2">
            {osintData.length === 0 ? (
              <div className="text-center text-slate-500 py-8 font-mono border border-dashed border-slate-700 rounded p-4 w-full h-full flex flex-col items-center justify-center">
                <span className="text-2xl mb-2 block text-slate-600">Ø</span>
                Veri mevcut değil<br/>
                <span className="text-xs">Kaynaklara erişilemiyor veya akış boş.</span>
              </div>
            ) : osintData.slice(0, maxFeedMessages).map((item, idx) => {
                const time = item.pubDate ? new Date(item.pubDate).toLocaleTimeString('tr-TR') : '';
                const title = extractContent(item.title);
                const sourceName = item.author || 'OSINT Kaynağı';
                const matchedTopic = getMatchedTopic(title, true);
                const topicColorClass = matchedTopic ? topicColors[matchedTopic.color] : 'border-slate-700';

                return (
                  <div key={idx} className={cn("p-3 bg-bg-secondary rounded border-l-2", topicColorClass.split(' ')[0])}>
                      <div className="flex items-start gap-2">
                          <Newspaper className="text-green-400 mt-1 w-4 h-4 flex-shrink-0" />
                          <div className="flex-1">
                              <a href={item.link} target="_blank" rel="noreferrer" className="text-sm line-clamp-2 hover:text-green-400 transition-colors">
                                {title}
                              </a>
                              <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
                                  <span className="text-slate-400">{sourceName}</span>
                                  <span>•</span>
                                  <span className="font-mono">{time}</span>
                              </div>
                          </div>
                          {matchedTopic && (
                            <span className={cn("text-[10px] px-2 py-0.5 rounded", topicColors[matchedTopic.color].split(' ').slice(1).join(' '))}>
                                {matchedTopic.name}
                            </span>
                          )}
                      </div>
                  </div>
                );
            })}
          </div>
      </div>
    </div>
  );
}
