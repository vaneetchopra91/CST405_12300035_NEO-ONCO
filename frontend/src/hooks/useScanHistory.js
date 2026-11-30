import { useState, useEffect } from 'react';

export const useScanHistory = () => {
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchHistory();
    // eslint-disable-next-line
  }, []);

  const fetchHistory = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:8000/history');
      if (response.ok) {
        const result = await response.json();
        if (result.status === 'success') {
          // Filter and format backend history for brain tumor scans
          const formattedHistory = result.data
            .filter(entry => entry.type === 'brain_tumor' || !entry.type)
            .map(entry => ({
              id: entry.id,
              date: new Date(entry.timestamp).toLocaleString(),
              type: 'neuro',
              prediction: entry.prediction,
              confidence: entry.confidence,
              has_warning: !!entry.additional_data?.responsible_ai?.safety_flag,
              report: entry.report,
              files: entry.files || [],
              heatmap: entry.additional_data?.ml_results?.[0]?.heatmap_url || null,
            }));
          setHistory(formattedHistory);
          localStorage.setItem('neoOnco_neuro_history', JSON.stringify(formattedHistory));
          setIsLoading(false);
          return;
        }
      }
    } catch (e) {
      console.warn("Could not sync history with backend, reading local cache.", e);
    }

    // Fallback to local storage
    try {
      const stored = localStorage.getItem('neoOnco_neuro_history');
      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load local history cache", e);
    }
    setIsLoading(false);
  };

  const saveScan = (resultData) => {
    try {
      const newEntry = {
        id: resultData.history_id || Date.now(),
        date: new Date().toLocaleString(),
        type: 'neuro',
        ...resultData
      };
      
      const updatedHistory = [newEntry, ...history].slice(0, 50);
      localStorage.setItem('neoOnco_neuro_history', JSON.stringify(updatedHistory));
      setHistory(updatedHistory);
    } catch (e) {
      console.error("Failed to save history securely.", e);
    }
  };

  const clearHistory = () => {
    localStorage.removeItem('neoOnco_neuro_history');
    setHistory([]);
  };

  return { history, saveScan, clearHistory, isLoading };
};
