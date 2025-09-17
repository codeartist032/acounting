import { useState, useEffect } from 'react';
import AddTransaction from './AddTransaction.jsx';
import { useTransactions } from '../hooks/useTransactions.js';  // جديد: hook

const Transactions = ({ db }) => {
  const { transactions, refresh } = useTransactions(db);

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-semibold mb-4">العمليات (مع Double-Entry)</h2>
      <AddTransaction db={db} refresh={refresh} />
      <table className="w-full mt-4 border-collapse border border-gray-300">
        <thead>
          <tr>
            <th className="border border-gray-300 p-2">التاريخ</th>
            <th className="border border-gray-300 p-2">الوصف</th>
            <th className="border border-gray-300 p-2">المدين</th>
            <th className="border border-gray-300 p-2">الدائن</th>
            <th className="border border-gray-300 p-2">التوازن</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((tx) => (
            <tr key={tx.id}>
              <td className="border border-gray-300 p-2">{tx.date}</td>
              <td className="border border-gray-300 p-2">{tx.description}</td>
              <td className="border border-gray-300 p-2">{tx.total_debit.toLocaleString()}</td>
              <td className="border border-gray-300 p-2">{tx.total_credit.toLocaleString()}</td>
              <td className="border border-gray-300 p-2">{tx.balanced ? 'متوازن' : 'غير متوازن'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Transactions;