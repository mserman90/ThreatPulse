import { TOPICS, type TopicId } from '@/lib/constants';
import { ArrowUp, ArrowDown, Equal } from 'lucide-react';
import { calculateZScore, cn } from '@/lib/utils';

interface TopicCardsProps {
  networkTopicCounts: Record<TopicId, number>;
  osintTopicCounts: Record<TopicId, number>;
  networkHistory: Record<TopicId, { count: number }[]>;
  osintHistory: Record<TopicId, { count: number }[]>;
  threshold: number;
}

export function TopicCards({ networkTopicCounts, osintTopicCounts, networkHistory, osintHistory, threshold }: TopicCardsProps) {
  
  const colorMap: Record<string, string> = { 
    amber: 'text-amber-400', 
    red: 'text-red-400', 
    green: 'text-green-400', 
    cyan: 'text-cyan-400', 
    lime: 'text-lime-400', 
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
      {TOPICS.map(topic => {
        const xCount = networkTopicCounts[topic.id];
        const newsCount = osintTopicCounts[topic.id];
        const totalCount = xCount + newsCount;
        
        const historyCounts = networkHistory[topic.id]?.map((h, i) => h.count + (osintHistory[topic.id]?.[i]?.count || 0)) || [];
        const zScore = calculateZScore(totalCount, historyCounts);
        
        const prevCount = historyCounts.length > 1 ? historyCounts[historyCounts.length - 2] : totalCount;
        
        const trend = totalCount > prevCount ? 'up' : totalCount < prevCount ? 'down' : 'stable';
        const TrendIcon = trend === 'up' ? ArrowUp : trend === 'down' ? ArrowDown : Equal;
        const trendColor = trend === 'up' ? 'text-red-400' : trend === 'down' ? 'text-green-400' : 'text-slate-400';
        
        let zBadgeClass = 'bg-green-900/50 text-green-400';
        if (zScore >= threshold) zBadgeClass = 'bg-red-900/50 text-red-400';
        else if (zScore >= threshold * 0.8) zBadgeClass = 'bg-amber-900/50 text-amber-400';
        
        let cardClass = 'bg-bg-card rounded-xl border border-border-subtle p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_40px_rgba(0,0,0,0.3)]';
        if (zScore >= threshold) cardClass += ' alarm-active';
        else if (zScore >= threshold * 0.8) cardClass += ' warn-active';
        
        const Icon = topic.icon;

        return (
          <div key={topic.id} className={cardClass}>
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                    <Icon className={cn("w-4 h-4", colorMap[topic.color])} />
                    <span className="font-medium text-sm">{topic.name}</span>
                </div>
                <TrendIcon className={cn("w-3 h-3", trendColor)} />
            </div>
            <div className="text-2xl font-bold font-mono text-white mb-1">
                {totalCount}
            </div>
            <div className="flex items-center gap-1 text-xs text-slate-500 mb-2 font-mono">
                X:{xCount} <span className="text-slate-600">/</span> N:{newsCount}
            </div>
            <span className={cn("inline-block font-mono text-[10px] px-2 py-0.5 rounded", zBadgeClass)}>
                z={zScore.toFixed(2)}
            </span>
          </div>
        );
      })}
    </div>
  );
}
