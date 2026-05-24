import { Droplets, Sprout, AlertTriangle, ShieldHalf, TrendingUp } from 'lucide-react';

export const CONFIG = {
  rss2jsonApiUrl: 'https://api.rss2json.com/v1/api.json?rss_url=',
  fallbackProxies: [
    'https://api.allorigins.win/raw?url=',
    'https://corsproxy.io/?'
  ],
  osintFeeds: [
    'https://www.trthaber.com/xml_mobile.php',
    'https://www.ntv.com.tr/gundem.rss'
  ],
  networkFeeds: [
    'https://news.google.com/rss/search?q=site:twitter.com+Türkiye+OR+sondakika&hl=tr&gl=TR&ceid=TR:tr',
    'https://news.google.com/rss/search?q=site:x.com+afad+OR+deprem+OR+su&hl=tr&gl=TR&ceid=TR:tr'
  ],
  refreshInterval: 60000,
  historyPoints: 24,
  maxAlarms: 50,
  maxHistory: 100,
  maxFeedMessages: 40,
};

export const TOPICS = [
  { 
    id: 'hidroloji', 
    name: 'Su Yönetimi', 
    icon: Droplets, 
    color: 'cyan', 
    keywords: ['su', 'kuraklık', 'dsi', 'sygm', 'havza', 'taşkın', 'baraj', 'yağış'], 
    networkKeywords: ['su', 'kuraklık', 'baraj', 'susuzluk'],
    hex: '#06b6d4'
  },
  { 
    id: 'tarim', 
    name: 'Tarım', 
    icon: Sprout, 
    color: 'lime', 
    keywords: ['tarım', 'iklim', 'rekolte', 'hasat', 'çiftçi', 'orman'], 
    networkKeywords: ['tarım', 'çiftçi', 'orman'],
    hex: '#84cc16'
  },
  { 
    id: 'afet', 
    name: 'Doğal Afet', 
    icon: AlertTriangle, 
    color: 'amber', 
    keywords: ['deprem', 'yangın', 'afad', 'sel', 'kandilli', 'sarsıntı'], 
    networkKeywords: ['deprem', 'yangın', 'sel', 'afad'],
    hex: '#f59e0b'
  },
  { 
    id: 'guvenlik', 
    name: 'Güvenlik', 
    icon: ShieldHalf, 
    color: 'red', 
    keywords: ['güvenlik', 'sınır', 'istihbarat', 'operasyon', 'polis', 'asker'], 
    networkKeywords: ['operasyon', 'güvenlik', 'asker', 'polis'],
    hex: '#ef4444'
  },
  { 
    id: 'ekonomi', 
    name: 'Ekonomi', 
    icon: TrendingUp, 
    color: 'green', 
    keywords: ['ekonomi', 'dolar', 'enflasyon', 'tcmb', 'faiz'], 
    networkKeywords: ['ekonomi', 'dolar', 'zam', 'enflasyon'],
    hex: '#10b981'
  }
];

export type TopicId = typeof TOPICS[number]['id'];

export interface FeedItem {
  title: string;
  link: string;
  pubDate: string;
  content: string;
  contentSnippet?: string;
  source?: string;
  author?: string;
}

export interface Alarm {
  id: string;
  topicId: string;
  topicName: string;
  timestamp: Date;
  zScore: number;
  count: number;
  severity: 'critical' | 'warning' | 'notice';
  acknowledged: boolean;
  tweets: FeedItem[];
  news: FeedItem[];
}
