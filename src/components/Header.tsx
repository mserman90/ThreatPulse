import { useState, useEffect } from 'react';
import { ShieldHalf, Twitter, Newspaper, RefreshCw, Volume2, VolumeX, FileSpreadsheet } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/useToast';

interface HeaderProps {
  networkConnected: boolean;
  threshold: number;
  setThreshold: (val: number) => void;
  refreshData: () => void;
  soundEnabled: boolean;
  toggleSound: () => void;
  xCount: number;
  newsCount: number;
  alarmHistory: any[];
}

export function Header({ networkConnected, threshold, setThreshold, refreshData, soundEnabled, toggleSound, xCount, newsCount, alarmHistory }: HeaderProps) {
  const [time, setTime] = useState(new Date());
  const { addToast } = useToast();

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const exportCSV = () => {
    let csv = '\uFEFF'; 
    csv += 'Zaman,Konu,Toplam Veri,X (Sosyal),OSINT,Z-Skoru\n';
    
    alarmHistory.forEach(alarm => { 
        const tweetsCount = alarm.tweets?.length || 0;
        const newsCount = alarm.news?.length || 0;
        csv += `${new Date(alarm.timestamp).toISOString()},${alarm.topicName},${alarm.count},${tweetsCount},${newsCount},${alarm.zScore.toFixed(3)}\n`; 
    });
    
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `threatpulse-kds-tr-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    
    addToast('Veri dışa aktarma (CSV) başarılı.', 'success');
  };

  return (
    <header className="relative bg-bg-secondary border-b border-border-subtle overflow-hidden">
        <div className="scan-line"></div>
        <div className="relative z-10 px-6 py-4">
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-4">
                    <div className="radar flex items-center justify-center">
                        <ShieldHalf className="text-cyan-400 absolute w-4 h-4" />
                    </div>
                    <div>
                        <h1 className="font-display text-2xl font-bold tracking-tight">
                            <span className="text-cyan-400">Threat</span><span className="text-white">Pulse</span>
                            <span className="text-amber-400 text-sm ml-2 font-medium">TR</span>
                        </h1>
                        <p className="text-xs text-slate-500 font-mono">Gerçek Zamanlı KDS v8.1 — Anahtarsız X & OSINT Akışı</p>
                    </div>
                </div>
                
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                        <span className={cn("w-2 h-2 rounded-full", networkConnected ? "bg-green-500 status-online" : "bg-red-500")}></span>
                        <span className="text-sm text-slate-400">CANLI VERİ</span>
                        <span className={cn(
                            "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border",
                            networkConnected ? "bg-emerald-900/40 text-emerald-400 border-emerald-800" : "bg-red-900/40 text-red-400 border-red-800"
                        )}>
                            <div className="w-1.5 h-1.5 rounded-full bg-current" />
                            {networkConnected ? 'API Aktif' : 'Ağ Hatası'}
                        </span>
                    </div>
                    <div className="font-mono text-lg text-cyan-400 font-medium">
                        {time.toLocaleTimeString('tr-TR')}
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                        <Twitter className="w-4 h-4 text-slate-500" />
                        <span className="font-mono text-white">{xCount}</span>
                        <span className="text-slate-600">/</span>
                        <Newspaper className="w-4 h-4 text-slate-500" />
                        <span className="font-mono text-cyan-400">{newsCount}</span>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <label className="text-xs text-slate-400">EŞİK:</label>
                        <input 
                            type="range" 
                            min="1" 
                            max="4" 
                            step="0.1" 
                            value={threshold}
                            onChange={(e) => setThreshold(parseFloat(e.target.value))}
                            className="w-24 cursor-pointer" 
                        />
                        <span className="font-mono text-amber-400 text-sm w-10">{threshold.toFixed(1)}σ</span>
                    </div>
                    <button 
                        onClick={refreshData}
                        className="px-3 py-2 rounded-lg bg-bg-card border border-border-subtle hover:border-cyan-500 transition-colors text-sm flex items-center gap-2"
                    >
                        <RefreshCw className="w-4 h-4 text-cyan-400" />
                        <span>Yenile</span>
                    </button>
                    <button 
                        onClick={toggleSound}
                        className="p-2 rounded-lg bg-bg-card border border-border-subtle hover:border-cyan-500 transition-colors"
                    >
                        {soundEnabled ? <Volume2 className="w-4 h-4 text-cyan-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
                    </button>
                    <button 
                        onClick={exportCSV}
                        className="px-3 py-2 rounded-lg bg-bg-card border border-border-subtle hover:border-amber-500 transition-colors text-sm flex items-center gap-2"
                    >
                        <FileSpreadsheet className="w-4 h-4 text-amber-400" />
                        <span>CSV</span>
                    </button>
                </div>
            </div>
        </div>
    </header>
  );
}
