import { useState } from 'react';

const Reports = ({ db }) => {
  const [filter, setFilter] = useState({ startDate: '2025-01-01', endDate: '2025-12-31', category: '' });
  const [report, setReport] = useState([]);

  const generateReport = () => {
    const sql = `
      SELECT t.description, t.date, SUM(e.debit) as total_debit, SUM(e.credit) as total_credit, a.category
      FROM transactions t
      JOIN entries e ON t.id = e.transaction_id
      JOIN accounts a ON e.account_id = a.id
      WHERE t.date BETWEEN ? AND ? ${filter.category ? 'AND a.category = ?' : ''}
      GROUP BY t.id
      ORDER BY t.date DESC
    `;
    const params = filter.category ? [filter.startDate, filter.endDate, filter.category] : [filter.startDate, filter.endDate];
    const results = db.executeQuery(sql, params);
    setReport(results);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-semibold mb-4">التقارير</h2>
      <div className="mb-4">
        <input
          type="date"
          value={filter.startDate}
          onChange={(e) => setFilter({ ...filter, startDate: e.target.value })}
          className="mr-2 p-2 border"
        />
        <input
          type="date"
          value={filter.endDate}
          onChange={(e) => setFilter({ ...filter, endDate: e.target.value })}
          className="mr-2 p-2 border"
        />
        <select
          value={filter.category}
          onChange={(e) => setFilter({ ...filter, category: e.target.value })}
          className="mr-2 p-2 border"
        >
          <option value="">جميع الفئات</option>
          <option value="تأسيس">تأسيس</option>
          <option value="IT">IT</option>
          <option value="ميديا">ميديا</option>
          {/* أضف المزيد */}
        </select>
        <button onClick={generateReport} className="bg-green-500 text-white px-4 py-2 rounded">توليد التقرير</button>
      </div>
      <table className="w-full border-collapse border border-gray-300">
        <thead>
          <tr>
            <th className="border border-gray-300 p-2">الوصف</th>
            <th className="border border-gray-300 p-2">التاريخ</th>
            <th className="border border-gray-300 p-2">المدين</th>
            <th className="border border-gray-300 p-2">الدائن</th>
            <th className="border border-gray-300 p-2">الفئة</th>
          </tr>
        </thead>
        <tbody>
          {report.map((r, index) => (
            <tr key={index}>
              <td className="border border-gray-300 p-2">{r.description}</td>
              <td className="border border-gray-300 p-2">{r.date}</td>
              <td className="border border-gray-300 p-2">{r.total_debit.toLocaleString()}</td>
              <td className="border border-gray-300 p-2">{r.total_credit.toLocaleString()}</td>
              <td className="border border-gray-300 p-2">{r.category}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Reports;