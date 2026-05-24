import { History, CheckCircle } from 'lucide-react';
import { type Alarm } from '@/lib/constants';
import { extractContent, virtualizeName } from '@/lib/utils';

interface AlarmsProps {
  alarmHistory: Alarm[];
  acknowledgeAlarm: (id: string) => void;
  stats: {
    xCount: number;
    newsCount: number;
    anomalies: number;
    critical: number;
    totalEngagement: number;
  };
}

export function Alarms({ alarmHistory, acknowledgeAlarm, stats }: AlarmsProps) {
  return (
    <div className="mt-6 space-y-6">
      {/* Alarm History Table */}
      <div className="bg-bg-card rounded-xl border border-border-subtle p-4">
          <h2 className="font-display text-lg font-semibold flex items-center gap-2 mb-3">
            <History className="text-slate-400 w-5 h-5" />
            Alarm Geçmişi
          </h2>
          <div className="overflow-x-auto max-h-64 overflow-y-auto data-feed">
              <table className="w-full text-sm">
                  <thead>
                    <tr className="text-slate-500 text-left border-b border-border-subtle sticky top-0 bg-bg-card">
                      <th className="pb-2 font-medium">Zaman</th>
                      <th className="pb-2 font-medium">Konu</th>
                      <th className="pb-2 font-medium">Kaynak</th>
                      <th className="pb-2 font-medium">İçerik</th>
                      <th className="pb-2 font-medium">Yazar (Sanallaştırılmış)</th>
                      <th className="pb-2 font-medium">İşlem</th>
                  </tr>
                  </thead>
                  <tbody className="font-mono text-xs">
                    {alarmHistory.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-slate-500">
                          <CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-2" />
                          <p className="font-display">Geçmiş alarm kaydı bulunmuyor</p>
                        </td>
                      </tr>
                    ) : alarmHistory.slice(0, 20).map(alarm => {
                      const tweetTitle = (alarm.tweets && alarm.tweets[0] && alarm.tweets[0].title) ? alarm.tweets[0].title : '';
                      const content = extractContent(tweetTitle).substring(0, 60) || '-';
                      const tweetAuthor = (alarm.tweets && alarm.tweets[0] && alarm.tweets[0].author) ? alarm.tweets[0].author : '';
                      const user = virtualizeName(tweetAuthor) || '-';

                      return (
                        <tr key={alarm.id} className="border-b border-border-subtle hover:bg-bg-secondary/50">
                            <td className="py-2 text-slate-500">{new Date(alarm.timestamp).toLocaleTimeString('tr-TR')}</td>
                            <td className="py-2">{alarm.topicName}</td>
                            <td className="py-2">
                              <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300">X (Sensör)</span>
                            </td>
                            <td className="py-2 truncate max-w-[200px]">{content}...</td>
                            <td className="py-2 text-slate-400">@{user}</td>
                            <td className="py-2">
                              {alarm.acknowledged ? (
                                <span className="text-green-500 text-[10px]">Teyitli</span>
                              ) : (
                                <button 
                                  onClick={() => acknowledgeAlarm(alarm.id)} 
                                  className="text-[10px] text-cyan-400 hover:text-cyan-300 transition-colors"
                                >
                                  Teyit Et
                                </button>
                              )}
                            </td>
                        </tr>
                      );
                    })}
                  </tbody>
              </table>
          </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-bg-card rounded-xl border border-border-subtle p-4 text-center">
              <div className="text-2xl font-bold text-amber-400 font-mono">{stats.xCount}</div>
              <div className="text-xs text-slate-500 mt-1">X İletisi</div>
          </div>
          <div className="bg-bg-card rounded-xl border border-border-subtle p-4 text-center">
              <div className="text-2xl font-bold text-cyan-400 font-mono">{stats.newsCount}</div>
              <div className="text-xs text-slate-500 mt-1">OSINT</div>
          </div>
          <div className="bg-bg-card rounded-xl border border-border-subtle p-4 text-center">
              <div className="text-2xl font-bold text-amber-400 font-mono">{stats.anomalies}</div>
              <div className="text-xs text-slate-500 mt-1">Anomali</div>
          </div>
          <div className="bg-bg-card rounded-xl border border-border-subtle p-4 text-center">
              <div className="text-2xl font-bold text-red-400 font-mono">{stats.critical}</div>
              <div className="text-xs text-slate-500 mt-1">Kritik</div>
          </div>
          <div className="bg-bg-card rounded-xl border border-border-subtle p-4 text-center">
              <div className="text-2xl font-bold text-green-400 font-mono">{stats.totalEngagement.toLocaleString('tr-TR')}</div>
              <div className="text-xs text-slate-500 mt-1">Veri Hacmi</div>
          </div>
      </div>
    </div>
  );
}
