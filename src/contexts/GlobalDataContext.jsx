import React, { createContext, useEffect, useState } from 'react';
import api from '../services/api';

export const GlobalDataContext = createContext();

export const GlobalDataProvider = ({ children }) => {
  const [moods, setMoods] = useState([]);
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const [moodsRes, settingsRes] = await Promise.all([
          api.get('/moods'),
          api.get('/settings'),
        ]);
        if (moodsRes.success) setMoods(moodsRes.data);
        if (settingsRes.success) setSettings(settingsRes.data);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  return (
    <GlobalDataContext.Provider value={{ moods, settings, loading, error }}>
      {children}
    </GlobalDataContext.Provider>
  );
};
