import { useState, useEffect } from 'react';
import { getDashboardAnalytics } from '../services/etaService';

export default function useETA() {
  const [stats, setStats] = useState({ onTimeCount: 0, delayedCount: 0, criticalCount: 0, avgDelayMins: 0 });
  const [etaList, setEtaList] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [history, setHistory] = useState([]);
  const [heatmap, setHeatmap] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastRefreshed, setLastRefreshed] = useState(new Date());

  const refreshData = async () => {
    setLoading(true);
    try {
      const data = await getDashboardAnalytics();
      if (data) {
        setStats(data.stats);
        if (filter === 'ALL') {
          setEtaList(data.etaList);
        } else {
          setEtaList(data.etaList.filter(item => item.status === filter));
        }
        setHistory(data.history);
        setHeatmap(data.heatmap);
      }
      setLastRefreshed(new Date());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, [filter]);

  // Auto-refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(refreshData, 30000);
    return () => clearInterval(interval);
  }, [filter]);

  return {
    stats,
    etaList,
    filter,
    setFilter,
    history,
    heatmap,
    loading,
    lastRefreshed,
    refreshData,
  };
}
