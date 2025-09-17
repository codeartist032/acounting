import { useState, useEffect } from 'react';

const BalanceSheet = ({ db }) => {
  const [balanceSheet, setBalanceSheet] = useState({ total_assets: 0, total_liabilities: 0, total_equity: 0 });
  const [error, setError] = useState(null);

  useEffect(() => {
    if (db && db.executeQuery) {
      try {
        const results = db.executeQuery(`
          SELECT 
            SUM(CASE WHEN a.type = 'asset' THEN a.balance ELSE 0 END) as total_assets,
            SUM(CASE WHEN a.type = 'liability' THEN a.balance ELSE 0 END) as total_liabilities,
            SUM(CASE WHEN a.type = 'equity' THEN a.balance ELSE 0 END) as total_equity
          FROM accounts a
        `);
        setBalanceSheet(results[0] || { total_assets: 0, total_liabilities: 0, total_equity: 0 });
        setError(null);
      } catch (e) {
        setError('فشل في جلب الميزانية العمومية: ' + e.message);
      }
    }
  }, [db]);

  if (error) return <div className="text-red-500">{error}</div>;

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-semibold mb-4">الميزانية العمومية</h2>
      <table className="w-full border-collapse border border-gray-300">
        <thead>
          <tr>
            <th className="border border-gray-300 p-2">البند</th>
            <th className="border border-gray-300 p-2">المبلغ (ريال)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="border border-gray-300 p-2">إجمالي الأصول</td>
            <td className="border border-gray-300 p-2">{balanceSheet.total_assets?.toLocaleString()}</td>
          </tr>
          <tr>
            <td className="border border-gray-300 p-2">إجمالي الالتزامات</td>
            <td className="border border-gray-300 p-2">{balanceSheet.total_liabilities?.toLocaleString()}</td>
          </tr>
          <tr className="bg-blue-100">
            <td className="border border-gray-300 p-2 font-bold">إجمالي حقوق الملكية</td>
            <td className="border border-gray-300 p-2 font-bold">{balanceSheet.total_equity?.toLocaleString()}</td>
          </tr>
        </tbody>
      </table>
      <p className="mt-2 text-sm text-gray-600">التحقق: الأصول = الالتزامات + حقوق الملكية</p>
    </div>
  );
};

export default BalanceSheet;