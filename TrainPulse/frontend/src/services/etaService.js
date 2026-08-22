const API_URL = 'http://localhost:5000/api';

export async function getDashboardAnalytics() {
  try {
    const res = await fetch(`${API_URL}/analytics/dashboard`);
    const resData = await res.json();
    if (!resData.success) return null;
    
    const data = resData.data;
    
    // Map stats
    const stats = {
      onTimeCount: data.summary.activeTrainCount - data.summary.delayedTrainCount,
      delayedCount: data.summary.delayedTrainCount,
      criticalCount: data.summary.earlyTrainCount, // map early count as critical subclass or custom
      avgDelayMins: data.summary.averageDelay
    };

    // Map list of station delays
    const etaList = (data.stationWiseHistoricalStats || []).map((s) => ({
      station: s.stationName,
      code: s.stationCode,
      scheduled: 'Scheduled',
      eta: 'Predicted',
      delay: Math.round(s.averageDelay),
      status: s.averageDelay > 40 ? 'CRITICAL' : s.averageDelay > 10 ? 'DELAYED' : 'ON_TIME',
      platforms: 'N/A'
    }));

    // Construct mock timeline history reflecting actual average delay scale
    const baseDelay = data.summary.averageDelay || 15;
    const history = [
      { time: "08:00", avgDelay: Math.max(2, Math.round(baseDelay * 0.5)) },
      { time: "10:00", avgDelay: Math.max(5, Math.round(baseDelay * 0.8)) },
      { time: "12:00", avgDelay: baseDelay },
      { time: "14:00", avgDelay: Math.max(3, Math.round(baseDelay * 0.7)) },
      { time: "16:00", avgDelay: Math.max(8, Math.round(baseDelay * 1.2)) },
      { time: "18:00", avgDelay: Math.max(10, Math.round(baseDelay * 1.5)) },
      { time: "20:00", avgDelay: baseDelay },
    ];

    // Construct heatmap
    const heatmap = [
      [5, 10, Math.round(baseDelay), 8, 12, 20, 25, 10], // Monday
      [8, 12, 22, 14, 18, 25, 30, 15], // Tuesday
      [12, 15, Math.round(baseDelay * 1.2), 20, 22, 35, 40, 20], // Wednesday
      [15, 18, 30, 25, 28, 45, 50, 25], // Thursday
      [10, 14, 20, 15, 18, 28, 32, 18], // Friday
      [5, 8, 12, 10, 12, 15, 20, 8],   // Saturday
      [2, 5, 8, 5, 8, 10, 12, 5],     // Sunday
    ];

    return {
      stats,
      etaList,
      history,
      heatmap
    };
  } catch (err) {
    console.error('Failed to fetch dashboard analytics:', err);
    return null;
  }
}
