import { useState, useEffect } from 'react';
import { initDb } from './db/initDb.js';
import IncomeStatement from './components/IncomeStatement.jsx';
import Transactions from './components/Transactions.jsx';
import BalanceSheet from './components/BalanceSheet.jsx';  // جديد
import Reports from './components/Reports.jsx';  // جديد

function App() {
  const [db, setDb] = useState(null);

  useEffect(() => {
    const loadDb = async () => {
      const database = await initDb();
      setDb(database);
    };
    loadDb();
  }, []);

  if (!db) return <div>جاري تحميل النظام...</div>;

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <header className="text-center mb-8">
        <h1 className="text-3xl font-bold text-blue-600">نظام المحاسبة الموسع - شركتك</h1>
        <p className="text-gray-600 mt-2">دعم Double-Entry، قائمة الدخل، ميزانية عمومية، وتقارير</p>
      </header>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <IncomeStatement db={db} />
        <BalanceSheet db={db} />
      </div>
      <div className="grid grid-cols-1 gap-6">
        <Transactions db={db} />
        <Reports db={db} />
      </div>
    </div>
  );
}

export default App;