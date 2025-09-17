import { useState, useEffect } from 'react';

export const useTransactions = (db) => {
  const [transactions, setTransactions] = useState([]);

  const refresh = () => {
    if (db) {
      const results = db.executeQuery('SELECT * FROM transactions ORDER BY date DESC');
      setTransactions(results);
    }
  };

  useEffect(() => {
    refresh();
  }, [db]);

  return { transactions, refresh };
};