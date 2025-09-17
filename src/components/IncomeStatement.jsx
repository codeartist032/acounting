import { useState, useEffect } from 'react';

const IncomeStatement = ({ db }) => {
  const [statement, setStatement] = useState({ total_revenue: 0, total_expense: 0, net_profit: 0 });
  const [error, setError] = useState(null);

  useEffect(() => {
    if (db && db.executeQuery) {
      try {
        const results = db.executeQuery(`
          WITH revenue_expense AS (
            SELECT 
              SUM(CASE WHEN a.type = 'revenue' THEN (e.credit - e.debit) ELSE 0 END) as total_revenue,
              SUM(CASE WHEN a.type = 'expense' THEN (e.debit - e.credit) ELSE 0 END) as total_expense
            FROM entries e
            JOIN accounts a ON e.account_id = a.id
            JOIN transactions t ON e.transaction_id = t.id
            WHERE t.date BETWEEN '2025-01-01' AND '2025-12-31'
          )
          SELECT total_revenue, total_expense, (total_revenue - total_expense) as net_profit FROM revenue_expense
        `);
        setStatement(results[0] || { total_revenue: 0, total_expense: 0, net_profit: 0 });
        setError(null);
      } catch (e) {
        setError('فشل في جلب قائمة الدخل: ' + e.message);
      }
    }
  }, [db]);

  if (error) return <div className="text-red-500">{error}</div>;

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-semibold mb-4">قائمة الدخل</h2>
      <table className="w-full border-collapse border border-gray-300">
        <thead>
          <tr>
            <th className="border border-gray-300 p-2">البند</th>
            <th className="border border-gray-300 p-2">المبلغ (ريال)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="border border-gray-300 p-2">إجمالي الإيرادات</td>
            <td className="border border-gray-300 p-2">{statement.total_revenue?.toLocaleString()}</td>
          </tr>
          <tr>
            <td className="border border-gray-300 p-2">إجمالي المصروفات</td>
            <td className="border border-gray-300 p-2">{statement.total_expense?.toLocaleString()}</td>
          </tr>
          <tr className="bg-green-100">
            <td className="border border-gray-300 p-2 font-bold">صافي الربح</td>
            <td className="border border-gray-300 p-2 font-bold">{statement.net_profit?.toLocaleString()}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

export default IncomeStatement;