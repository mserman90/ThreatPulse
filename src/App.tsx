import { Server, Clock, AlertTriangle, AlertCircle, X, CheckCircle, RefreshCw } from 'lucide-react';
import { Header } from '@/components/Header';
import { TopicCards } from '@/components/TopicCards';
import { Charts } from '@/components/Charts';
import { Feeds } from '@/components/Feeds';
import { Alarms as AlarmsView } from '@/components/Alarms';
import { useDataEngine } from '@/hooks/useDataEngine';
import { useToast } from '@/hooks/useToast';
import { cn } from '@/lib/utils';
import { CONFIG } from '@/lib/constants';

export default function App() {
  const { 
    state, 
    setThreshold, 
    refreshData, 
    toggleSound, 
    acknowledgeAlarm,
    initAudio
  } = useDataEngine();
  
  const { toasts, removeToast } = useToast();

  const handleInteract = () => {
    initAudio();
  };

  return (
    <div className="min-h-screen bg-dots text-slate-200 selection:bg-cyan-500/30" onClick={handleInteract}>
      {/* Toast Container */}
      <div className="fixed top-20 right-4 z-50 flex flex-col gap-2 max-w-sm">
        {toasts.map(toast => {
          const colors = { 
            danger: 'border-red-500 bg-red-900/90', 
            warning: 'border-amber-500 bg-amber-900/90', 
            info: 'border-cyan-500 bg-cyan-900/90', 
            success: 'border-green-500 bg-green-900/90' 
          };
          const Icon = { 
            danger: AlertCircle, 
            warning: AlertTriangle, 
            info: Clock, 
            success: CheckCircle 
          }[toast.severity];
          
          return (
            <div key={toast.id} className={cn("p-3 rounded-lg border-l-4 backdrop-blur-md shadow-[0_4px_24px_rgba(0,0,0,0.4)] animate-in slide-in-from-right-full", colors[toast.severity])}>
                <div className="flex items-start gap-2">
                    <Icon className={cn("w-4 h-4 mt-0.5", 
                      toast.severity === 'danger' ? 'text-red-400' :
                      toast.severity === 'warning' ? 'text-amber-400' :
                      toast.severity === 'info' ? 'text-cyan-400' : 'text-green-400'
                    )} />
                    <div className="flex-1"><p className="text-sm font-medium text-white">{toast.message}</p></div>
                    <button className="text-slate-400 hover:text-white" onClick={() => removeToast(toast.id)}>
                        <X className="w-3 h-3" />
                    </button>
                </div>
            </div>
          );
        })}
      </div>

      <Header 
        networkConnected={state.networkConnected}
        threshold={state.threshold}
        setThreshold={setThreshold}
        refreshData={refreshData}
        soundEnabled={state.soundEnabled}
        toggleSound={toggleSound}
        xCount={state.stats.xCount}
        newsCount={state.stats.newsCount}
        alarmHistory={state.alarmHistory}
      />

      <main className="p-6 space-y-6 max-w-[1600px] mx-auto">
        {/* API Status Banner */}
        <div className="bg-bg-card rounded-xl border border-border-subtle p-4 flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-6 flex-wrap">
                <div className="flex items-center gap-2">
                    <Server className="w-4 h-4 text-cyan-400" />
                    <span className="font-medium text-sm">Gateway:</span>
                    <span className={cn("font-mono text-sm", state.networkConnected ? "text-green-400" : "text-amber-400")}>
                      {state.networkConnected ? "Bağlantı Kuruldu" : "Ağ bekleniyor..."}
                    </span>
                </div>
                <div className="h-4 w-px bg-border-subtle hidden md:block"></div>
                <div className="flex items-center gap-2 text-sm text-slate-400">
                    <span>Protokol:</span>
                    <span className={cn("font-mono", state.networkConnected ? "text-green-400" : "text-amber-400")}>
                      {state.networkConnected ? "Gerçek Veri Akışı" : "Başlatılıyor"}
                    </span>
                </div>
                <div className="h-4 w-px bg-border-subtle hidden md:block"></div>
                <div className="flex items-center gap-2 text-sm text-slate-400">
                    <span>Son güncelleme:</span>
                    <span className="font-mono">{state.lastUpdate ? state.lastUpdate.toLocaleTimeString('tr-TR') : '—'}</span>
                </div>
                <div className="h-4 w-px bg-border-subtle hidden md:block"></div>
                <div className="flex items-center gap-2 text-sm">
                    <span className="text-slate-400">Toplam Öğe:</span>
                    <span className="font-mono text-green-400">{state.stats.totalEngagement}</span>
                </div>
            </div>
            <div className="flex items-center gap-4">
                <span className={cn("text-sm flex items-center gap-1", state.isLoading ? "text-cyan-400" : "text-green-400")}>
                  {state.isLoading ? (
                    <><RefreshCw className="w-3 h-3 animate-spin" /> Veriler ağdan alınıyor...</>
                  ) : (
                    <><CheckCircle className="w-3 h-3" /> Gerçek zamanlı senkronizasyon tamam</>
                  )}
                </span>
            </div>
        </div>

        {/* Topic Metrics Row */}
        <TopicCards 
          networkTopicCounts={Object.fromEntries(Object.entries(state.networkHistory).map(([k, v]) => [k, v[v.length - 1]?.count || 0])) as any}
          osintTopicCounts={Object.fromEntries(Object.entries(state.osintHistory).map(([k, v]) => [k, v[v.length - 1]?.count || 0])) as any}
          networkHistory={state.networkHistory}
          osintHistory={state.osintHistory}
          threshold={state.threshold}
        />

        {/* Charts & Active Alarms */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3">
            <Charts 
              networkHistory={state.networkHistory} 
              osintHistory={state.osintHistory}
              networkTopicCounts={Object.fromEntries(Object.entries(state.networkHistory).map(([k, v]) => [k, v[v.length - 1]?.count || 0])) as any}
              osintTopicCounts={Object.fromEntries(Object.entries(state.osintHistory).map(([k, v]) => [k, v[v.length - 1]?.count || 0])) as any}
            />
          </div>
          <div className="bg-bg-card rounded-xl border border-border-subtle p-4 flex flex-col max-h-[600px]">
              <h2 className="font-display text-lg font-semibold flex items-center gap-2 mb-4">
                  <AlertTriangle className="text-amber-400 w-5 h-5 fill-current" />
                  Aktif Alarmlar
                  <span className="ml-2 px-2 py-0.5 bg-accent-danger text-white text-xs rounded-full">
                    {state.alarms.filter(a => !a.acknowledged).length}
                  </span>
              </h2>
              <div className="flex-1 overflow-y-auto space-y-3 pr-2 data-feed">
                  {state.alarms.filter(a => !a.acknowledged).length === 0 ? (
                    <div className="text-center text-slate-500 py-12 flex flex-col justify-center items-center h-full">
                      <CheckCircle className="w-10 h-10 mb-2 text-green-500/50" />
                      <p>Aktif alarm yok</p>
                    </div>
                  ) : state.alarms.filter(a => !a.acknowledged).map((alarm) => {
                    const isCritical = alarm.severity === 'critical';
                    return (
                      <div key={alarm.id} className={cn("border-l-4 p-3 rounded-r-md bg-bg-secondary transition-all", isCritical ? "border-red-500 bg-red-900/10" : "border-amber-500 bg-amber-900/10")}>
                          <div className="flex items-start justify-between">
                              <div className="flex-1">
                                  <div className="flex items-center gap-2">
                                      {isCritical ? <AlertCircle className="w-4 h-4 text-red-400" /> : <AlertTriangle className="w-4 h-4 text-amber-400" />}
                                      <span className="font-medium text-sm">{alarm.topicName}</span>
                                  </div>
                                  <div className="text-xs text-slate-400 mt-2 font-mono">
                                    Z-Skoru: <span className="font-bold text-slate-200">{alarm.zScore.toFixed(2)}</span> | Frekans: {alarm.count}
                                  </div>
                                  <div className="text-xs text-slate-500 mt-1">
                                    {new Date(alarm.timestamp).toLocaleTimeString('tr-TR')}
                                  </div>
                              </div>
                              <button 
                                onClick={() => acknowledgeAlarm(alarm.id)} 
                                className="text-[10px] px-2 py-1 rounded bg-emerald-900/50 text-emerald-400 hover:bg-emerald-800/50 transition-colors"
                              >
                                Teyit Et
                              </button>
                          </div>
                      </div>
                    )
                  })}
              </div>
          </div>
        </div>

        {/* Feed & History */}
        <Feeds networkData={state.networkData} osintData={state.osintData} maxFeedMessages={CONFIG.maxFeedMessages} />
        
        <AlarmsView alarmHistory={state.alarmHistory} acknowledgeAlarm={acknowledgeAlarm} stats={state.stats} />

      </main>

      <footer className="max-w-[1600px] mx-auto text-left p-6 text-xs text-slate-500 border-t border-border-subtle bg-bg-card mt-8">
          <div className="font-bold text-slate-400 mb-2">Su Yönetimi ve Afet Modülü Kaynakçası (APA 7 Protokolü Uygulanmıştır):</div>
          <ul className="list-disc pl-5 space-y-1">
              <li>Afet ve Acil Durum Yönetimi Başkanlığı (AFAD). (2026). <i>Güncel Afet ve Acil Durum Verileri</i>. Erişim tarihi: {new Date().toLocaleDateString('tr-TR')}, <a href="https://www.afad.gov.tr" className="text-cyan-400 hover:underline">https://www.afad.gov.tr</a></li>
              <li>Devlet Su İşleri Genel Müdürlüğü (DSİ). (2026). <i>Su Yönetimi, Kuraklık ve Havza Verileri</i>. Erişim tarihi: {new Date().toLocaleDateString('tr-TR')}, <a href="https://www.dsi.gov.tr" className="text-cyan-400 hover:underline">https://www.dsi.gov.tr</a></li>
              <li>Google. (2026). <i>Google Haberler RSS Üzerinden Açık Kaynak Sosyal Medya (X/Twitter) Veri İndeksi</i>. Erişim tarihi: {new Date().toLocaleDateString('tr-TR')}, <a href="https://news.google.com" className="text-cyan-400 hover:underline">https://news.google.com</a></li>
              <li>Tarım ve Orman Bakanlığı, Su Yönetimi Genel Müdürlüğü (SYGM). (2026). <i>Ulusal Su Bilgi Sistemi</i>. Erişim tarihi: {new Date().toLocaleDateString('tr-TR')}, <a href="https://www.tarimorman.gov.tr/SYGM" className="text-cyan-400 hover:underline">https://www.tarimorman.gov.tr/SYGM</a></li>
              <li>TRT Haber. (2026). <i>Gündem RSS Akışı</i>. Erişim tarihi: {new Date().toLocaleDateString('tr-TR')}, <a href="https://www.trthaber.com/" className="text-cyan-400 hover:underline">https://www.trthaber.com/</a></li>
          </ul>
          <div className="mt-4 text-center border-t border-slate-800 pt-4">
            ThreatPulse TR v8.1 — Gerçek Zamanlı KDS Standardı | Anahtarsız X Veri Köprüsü & Güvenli API Entegrasyonu
          </div>
      </footer>
    </div>
  );
}

