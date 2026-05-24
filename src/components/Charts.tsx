import { useState, useMemo } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer,
  BarChart, Bar
} from 'recharts';
import { TrendingUp, Flame, Gauge } from 'lucide-react';
import { TOPICS, type TopicId } from '@/lib/constants';
import { calculateZScore, cn } from '@/lib/utils';

interface ChartsProps {
  networkHistory: Record<TopicId, { timestamp: Date; count: number }[]>;
  osintHistory: Record<TopicId, { timestamp: Date; count: number }[]>;
  networkTopicCounts: Record<TopicId, number>;
  osintTopicCounts: Record<TopicId, number>;
}

export function Charts({ networkHistory, osintHistory, networkTopicCounts, osintTopicCounts }: ChartsProps) {
  const [selectedTopic, setSelectedTopic] = useState<string>('all');

  const timeSeriesData = useMemo(() => {
    // Generate data points by looking at timestamps of the first topic
    const baseTopicId = TOPICS[0].id;
    const historyLength = networkHistory[baseTopicId]?.length || 0;
    
    if (historyLength === 0) return [];
    
    return networkHistory[baseTopicId].map((_, index) => {
      const dataPoint: any = {
        time: networkHistory[baseTopicId][index].timestamp.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
      };
      
      TOPICS.forEach(t => {
        dataPoint[`${t.id}_net`] = networkHistory[t.id]?.[index]?.count || 0;
        dataPoint[`${t.id}_osint`] = osintHistory[t.id]?.[index]?.count || 0;
      });
      return dataPoint;
    });
  }, [networkHistory, osintHistory]);

  const topicsToShow = selectedTopic === 'all' ? TOPICS : TOPICS.filter(t => t.id === selectedTopic);

  const anomalyData = useMemo(() => {
    return TOPICS.map(t => ({
      name: t.name,
      x: networkTopicCounts[t.id],
      osint: osintTopicCounts[t.id]
    }));
  }, [networkTopicCounts, osintTopicCounts]);

  const riskScores = useMemo(() => {
    return TOPICS.map(topic => {
      const totalCount = networkTopicCounts[topic.id] + osintTopicCounts[topic.id];
      const historyCounts = networkHistory[topic.id]?.map((h, i) => h.count + (osintHistory[topic.id]?.[i]?.count || 0)) || [];
      const zScore = calculateZScore(totalCount, historyCounts);
      
      const riskPercent = Math.min(100, Math.max(0, (Math.abs(zScore) / 3) * 100));
      return { ...topic, riskPercent };
    });
  }, [networkTopicCounts, osintTopicCounts, networkHistory, osintHistory]);

  return (
    <>
      {/* Time Series Chart Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-3 bg-bg-card rounded-xl border border-border-subtle p-4">
              <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-lg font-semibold flex items-center gap-2">
                    <TrendingUp className="text-cyan-400 w-5 h-5" />
                    Trend Grafiği
                  </h2>
                  <div className="flex items-center gap-2 text-sm">
                      <span className="text-slate-500">Konu:</span>
                      <select 
                        value={selectedTopic}
                        onChange={e => setSelectedTopic(e.target.value)}
                        className="bg-bg-secondary border border-border-subtle rounded px-2 py-1 text-sm focus:outline-none focus:border-cyan-500 text-slate-200"
                      >
                        <option value="all">Tümü</option>
                        {TOPICS.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                      </select>
                  </div>
              </div>
              
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={timeSeriesData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis dataKey="time" stroke="#64748b" fontSize={10} tick={{fill: '#64748b', fontFamily: 'JetBrains Mono'}} tickLine={false} axisLine={false} />
                    <YAxis stroke="#64748b" fontSize={11} tick={{fill: '#64748b'}} tickLine={false} axisLine={false} />
                    <RechartsTooltip 
                      contentStyle={{ backgroundColor: '#131a2b', borderColor: '#1e293b', color: '#e2e8f0', borderRadius: '8px' }}
                      itemStyle={{ fontFamily: 'JetBrains Mono', fontSize: '12px' }}
                    />
                    {topicsToShow.map(t => (
                      <Line key={`${t.id}_net`} type="monotone" dataKey={`${t.id}_net`} name={`${t.name} (X)`} stroke={t.hex} strokeWidth={2} dot={false} />
                    ))}
                    {topicsToShow.map(t => (
                      <Line key={`${t.id}_osint`} type="monotone" dataKey={`${t.id}_osint`} name={`${t.name} (OSINT)`} stroke={t.hex} strokeWidth={1} strokeDasharray="3 3" dot={false} />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center justify-center gap-6 mt-3 text-xs text-slate-500">
                  <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-amber-400 inline-block" /> X (Twitter) Akışı</span>
                  <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-full bg-cyan-400 inline-block" /> OSINT Kaynakları</span>
              </div>
          </div>
      </div>

      {/* Bar and Risk Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          <div className="bg-bg-card rounded-xl border border-border-subtle p-4">
              <h2 className="font-display text-lg font-semibold flex items-center gap-2 mb-4">
                  <Flame className="text-orange-400 w-5 h-5" />
                  Konu Bazlı Dağılım
              </h2>
              <div className="h-[220px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={anomalyData} layout="vertical" margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={true} vertical={false} />
                    <XAxis type="number" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                    <RechartsTooltip 
                      cursor={{fill: '#1e293b'}}
                      contentStyle={{ backgroundColor: '#131a2b', borderColor: '#1e293b', color: '#e2e8f0', borderRadius: '8px' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px', color: '#94a3b8' }} />
                    <Bar dataKey="x" name="X (Sosyal)" stackId="a" fill="#f59e0b" radius={[0, 0, 0, 0]} />
                    <Bar dataKey="osint" name="OSINT" stackId="a" fill="#06b6d4" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
          </div>
          
          <div className="bg-bg-card rounded-xl border border-border-subtle p-4">
              <h2 className="font-display text-lg font-semibold flex items-center gap-2 mb-4">
                  <Gauge className="text-cyan-400 w-5 h-5" />
                  Risk Skorları
              </h2>
              <div className="space-y-4 pt-2">
                {riskScores.map(topic => {
                  let barColor = 'bg-green-500';
                  if (topic.riskPercent > 75) barColor = 'bg-red-500';
                  else if (topic.riskPercent > 50) barColor = 'bg-amber-500';
                  else if (topic.riskPercent > 25) barColor = 'bg-yellow-500';
                  
                  const textColorClass = topic.riskPercent > 75 ? 'text-red-400' : (topic.riskPercent > 50 ? 'text-amber-400' : 'text-slate-400');
                  
                  return (
                    <div key={topic.id} className="flex items-center gap-3">
                        <span className="w-28 text-sm text-slate-400 truncate">{topic.name}</span>
                        <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                            <div className={cn("h-full rounded-full transition-all duration-500", barColor)} style={{ width: `${topic.riskPercent}%` }}></div>
                        </div>
                        <span className={cn("w-12 text-right font-mono text-sm", textColorClass)}>
                            {topic.riskPercent.toFixed(0)}%
                        </span>
                    </div>
                  );
                })}
              </div>
          </div>
      </div>
    </>
  );
}
