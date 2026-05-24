import { useState, useEffect, useCallback, useRef } from 'react';
import { CONFIG, TOPICS, type FeedItem, type TopicId, type Alarm } from '@/lib/constants';
import { calculateZScore } from '@/lib/utils';
import { useToast } from '@/hooks/useToast';

interface SystemStats {
  xCount: number;
  newsCount: number;
  anomalies: number;
  critical: number;
  totalEngagement: number;
}

interface DataState {
  networkData: FeedItem[];
  osintData: FeedItem[];
  networkHistory: Record<TopicId, { timestamp: Date; count: number }[]>;
  osintHistory: Record<TopicId, { timestamp: Date; count: number }[]>;
  alarms: Alarm[];
  alarmHistory: Alarm[];
  stats: SystemStats;
  lastUpdate: Date | null;
  isLoading: boolean;
  networkConnected: boolean;
  threshold: number;
  soundEnabled: boolean;
}

export function useDataEngine() {
  const [state, setState] = useState<DataState>({
    networkData: [],
    osintData: [],
    networkHistory: Object.fromEntries(TOPICS.map(t => [t.id, []])) as Record<TopicId, any>,
    osintHistory: Object.fromEntries(TOPICS.map(t => [t.id, []])) as Record<TopicId, any>,
    alarms: [],
    alarmHistory: [],
    stats: { xCount: 0, newsCount: 0, anomalies: 0, critical: 0, totalEngagement: 0 },
    lastUpdate: null,
    isLoading: false,
    networkConnected: false,
    threshold: 2.0,
    soundEnabled: true,
  });

  const { addToast } = useToast();
  const audioContextRef = useRef<AudioContext | null>(null);

  const initAudio = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }, []);

  const playBeep = useCallback((frequency = 880, duration = 0.15, count = 1, forceSoundEnabled = false) => {
    if (!state.soundEnabled && !forceSoundEnabled) return;
    initAudio();
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const ctx = audioContextRef.current;
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.value = frequency;
        osc.type = 'sine';
        gain.gain.value = 0.25;
        osc.start();
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
        osc.stop(ctx.currentTime + duration);
      }, i * 200);
    }
  }, [initAudio, state.soundEnabled]);

  const setThreshold = (val: number) => setState(s => ({ ...s, threshold: val }));
  const toggleSound = () => {
    setState(s => {
      const ns = { ...s, soundEnabled: !s.soundEnabled };
      addToast(ns.soundEnabled ? 'Alarm sesleri aktif.' : 'Alarm sesleri susturuldu.', 'info');
      // Briefly play beep if turned on just for feedback (bypassing state check if we assume it just got set)
      if (ns.soundEnabled) playBeep(880, 0.1, 1, true);
      return ns;
    });
  };

  const acknowledgeAlarm = (id: string) => {
    setState(s => ({
      ...s,
      alarms: s.alarms.map(a => a.id === id ? { ...a, acknowledged: true } : a),
      alarmHistory: s.alarmHistory.map(a => a.id === id ? { ...a, acknowledged: true } : a)
    }));
  };

  const fetchWithBackoff = async (url: string, attempt = 0, maxAttempts = 3): Promise<Response> => {
    const response = await fetch(url);
    if (response.status === 429) {
      if (attempt >= maxAttempts) throw new Error("Maksimum 429 yenileme sınırına ulaşıldı.");
      const retryAfter = response.headers.get("Retry-After");
      let delay = retryAfter ? parseInt(retryAfter, 10) * 1000 : (Math.pow(2, attempt) * 1000) + (Math.random() * 500);
      await new Promise(r => setTimeout(r, delay));
      return fetchWithBackoff(url, attempt + 1, maxAttempts);
    }
    if (!response.ok) throw new Error(`HTTP Hata Kodu: ${response.status}`);
    return response;
  };

  const fetchRSS = async (feedUrl: string) => {
    const targetUrl = CONFIG.rss2jsonApiUrl + encodeURIComponent(feedUrl);
    const urlsToTry = [targetUrl, ...CONFIG.fallbackProxies.map(p => p + encodeURIComponent(targetUrl))];

    for (const url of urlsToTry) {
      try {
        const response = await fetchWithBackoff(url);
        const data = await response.json();
        if (data && data.status === 'ok') {
          return data.items || [];
        }
      } catch (e) {
        console.warn('[Bağlantı Uyarı]', url, e);
      }
    }
    return [];
  };

  const refreshData = useCallback(async () => {
    if (state.isLoading) return;
    setState(s => ({ ...s, isLoading: true }));

    try {
      let networkCombined: FeedItem[] = [];
      let osintCombined: FeedItem[] = [];
      let fetchSuccess = false;

      for (const feed of CONFIG.networkFeeds) {
        const items = await fetchRSS(feed);
        if (items && items.length > 0) fetchSuccess = true;
        networkCombined = networkCombined.concat(items);
      }

      for (const feed of CONFIG.osintFeeds) {
        const items = await fetchRSS(feed);
        if (items && items.length > 0) fetchSuccess = true;
        osintCombined = osintCombined.concat(items);
      }

      const timestamp = new Date();

      setState(prevState => {
        const newState = { ...prevState, networkData: networkCombined, osintData: osintCombined, networkConnected: fetchSuccess, isLoading: false, lastUpdate: timestamp };
        
        // Compute Topic Counts
        const networkTopicCounts = Object.fromEntries(TOPICS.map(t => [t.id, 0])) as Record<string, number>;
        const osintTopicCounts = Object.fromEntries(TOPICS.map(t => [t.id, 0])) as Record<string, number>;
        
        networkCombined.forEach(item => {
          const text = ((item.title || '') + ' ' + (item.content || '')).toLowerCase();
          TOPICS.forEach(topic => {
            if (topic.networkKeywords.some(kw => text.includes(kw.toLowerCase()))) {
              networkTopicCounts[topic.id]++;
            }
          });
        });
        
        osintCombined.forEach(item => {
          const text = ((item.title || '') + ' ' + (item.content || '')).toLowerCase();
          TOPICS.forEach(topic => {
            if (topic.keywords.some(kw => text.includes(kw.toLowerCase()))) {
              osintTopicCounts[topic.id]++;
            }
          });
        });

        // Add to history
        const updatedNetworkHistory = { ...prevState.networkHistory };
        const updatedOsintHistory = { ...prevState.osintHistory };
        
        TOPICS.forEach(topic => {
           updatedNetworkHistory[topic.id] = [...updatedNetworkHistory[topic.id], { timestamp, count: networkTopicCounts[topic.id] }];
           if (updatedNetworkHistory[topic.id].length > CONFIG.historyPoints) updatedNetworkHistory[topic.id].shift();

           updatedOsintHistory[topic.id] = [...updatedOsintHistory[topic.id], { timestamp, count: osintTopicCounts[topic.id] }];
           if (updatedOsintHistory[topic.id].length > CONFIG.historyPoints) updatedOsintHistory[topic.id].shift();
        });
        
        newState.networkHistory = updatedNetworkHistory;
        newState.osintHistory = updatedOsintHistory;
        
        // Detect Anomalies (Alarms)
        let newAlarms = [...prevState.alarms];
        let newAlarmHistory = [...prevState.alarmHistory];
        let anomaliesAdded = 0;
        let criticalAdded = 0;

        TOPICS.forEach(topic => {
          const totalCount = networkTopicCounts[topic.id] + osintTopicCounts[topic.id];
          const history = updatedNetworkHistory[topic.id];
          
          if (history.length >= 5) {
             const counts = history.map(h => h.count);
             const zScore = calculateZScore(totalCount, counts);
             
             if (zScore >= newState.threshold && totalCount > 0) {
                 const recentAlarm = newAlarms.find(a => a.topicId === topic.id && (Date.now() - new Date(a.timestamp).getTime()) < 60000);
                 if (!recentAlarm) {
                     const severity = zScore >= 3 ? 'critical' : (zScore >= 2 ? 'warning' : 'notice');
                     const relatedItems = networkCombined.filter(t => {
                         const text = ((t.title || '') + ' ' + (t.content || '')).toLowerCase();
                         return topic.networkKeywords.some(kw => text.includes(kw.toLowerCase()));
                     }).slice(0, 2);
                     
                     const alarm: Alarm = {
                         id: Math.random().toString(36).substring(7),
                         topicId: topic.id,
                         topicName: topic.name,
                         timestamp,
                         zScore,
                         count: totalCount,
                         severity,
                         acknowledged: false,
                         tweets: relatedItems,
                         news: []
                     };
                     
                     newAlarms.unshift(alarm);
                     newAlarmHistory.unshift(alarm);
                     anomaliesAdded++;
                     if (severity === 'critical') criticalAdded++;
                     
                     addToast(`${severity === 'critical' ? 'KRİTİK UYARI' : 'DİKKAT'}: ${topic.name} anomali tespit edildi. (z=${zScore.toFixed(1)})`, severity === 'critical' ? 'danger' : 'warning');
                     playBeep(severity === 'critical' ? 1000 : 800, 0.2, severity === 'critical' ? 2 : 1);
                 }
             }
          }
        });
        
        if (newAlarms.length > CONFIG.maxAlarms) newAlarms = newAlarms.slice(0, CONFIG.maxAlarms);
        if (newAlarmHistory.length > CONFIG.maxHistory) newAlarmHistory = newAlarmHistory.slice(0, CONFIG.maxHistory);
        
        newState.alarms = newAlarms;
        newState.alarmHistory = newAlarmHistory;
        
        newState.stats = {
           xCount: networkCombined.length,
           newsCount: osintCombined.length,
           totalEngagement: networkCombined.length + osintCombined.length,
           anomalies: prevState.stats.anomalies + anomaliesAdded,
           critical: prevState.stats.critical + criticalAdded
        };
        
        return newState;
      });

    } catch (err) {
      console.error(err);
      setState(s => ({ ...s, isLoading: false }));
    }
  }, [state.isLoading, playBeep, addToast]);

  useEffect(() => {
    refreshData();
    const inv = setInterval(refreshData, CONFIG.refreshInterval);
    return () => clearInterval(inv);
  }, []); // Only mount once

  return {
    state,
    setThreshold,
    toggleSound,
    acknowledgeAlarm,
    refreshData,
    initAudio
  };
}
