import { useState, useEffect } from 'react';

const AddTransaction = ({ db, refresh }) => {
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    description: '',
    notes: '',
    entries: [{ accountId: 1, debit: 0, credit: 0 }]
  });
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // جلب الحسابات بعد التأكد من تهيئة قاعدة البيانات
  useEffect(() => {
    if (db && db.executeQuery) {
      try {
        const results = db.executeQuery('SELECT id, name FROM accounts');
        setAccounts(results);
        setLoading(false);
      } catch (e) {
        setError('فشل في جلب الحسابات. تأكد من تهيئة قاعدة البيانات.');
        setLoading(false);
      }
    }
  }, [db]);

  const handleSubmit = (e) => {
    e.preventDefault();
    try {
      db.addDoubleEntryTransaction(
        form.description,
        form.date,
        form.notes,
        form.entries.filter(e => (e.debit > 0 || e.credit > 0) && e.accountId)
      );
      refresh();
      setForm({ ...form, description: '', notes: '', entries: [{ accountId: 1, debit: 0, credit: 0 }] });
    } catch (error) {
      alert(error.message);
    }
  };

  const addEntry = () => {
    setForm({ ...form, entries: [...form.entries, { accountId: accounts[0]?.id || 1, debit: 0, credit: 0 }] });
  };

  const updateEntry = (index, field, value) => {
    const newEntries = [...form.entries];
    newEntries[index][field] = field === 'accountId' ? parseInt(value) : parseFloat(value) || 0;
    setForm({ ...form, entries: newEntries });
  };

  if (loading) return <div>جاري تحميل الحسابات...</div>;
  if (error) return <div className="text-red-500">{error}</div>;
  if (accounts.length === 0) return <div>لا توجد حسابات متاحة. تأكد من تهيئة قاعدة البيانات.</div>;

  return (
    <form onSubmit={handleSubmit} className="mb-4 p-4 bg-gray-50 rounded">
      <input
        type="date"
        value={form.date}
        onChange={(e) => setForm({ ...form, date: e.target.value })}
        className="block w-full mb-2 p-2 border"
        required
      />
      <input
        type="text"
        placeholder="الوصف"
        value={form.description}
        onChange={(e) => setForm({ ...form, description: e.target.value })}
        className="block w-full mb-2 p-2 border"
        required
      />
      <input
        type="text"
        placeholder="ملاحظات"
        value={form.notes}
        onChange={(e) => setForm({ ...form, notes: e.target.value })}
        className="block w-full mb-2 p-2 border"
      />
      
      <h3 className="font-semibold mb-2">الإدخالات (Double-Entry):</h3>
      {form.entries.map((entry, index) => (
        <div key={index} className="flex gap-2 mb-2">
          <select
            value={entry.accountId}
            onChange={(e) => updateEntry(index, 'accountId', e.target.value)}
            className="flex-1 p-2 border"
          >
            {accounts.map(acc => (
              <option key={acc.id} value={acc.id}>{acc.name}</option>
            ))}
          </select>
          <input
            type="number"
            placeholder="مدين"
            value={entry.debit}
            onChange={(e) => updateEntry(index, 'debit', e.target.value)}
            className="w-20 p-2 border"
          />
          <input
            type="number"
            placeholder="دائن"
            value={entry.credit}
            onChange={(e) => updateEntry(index, 'credit', e.target.value)}
            className="w-20 p-2 border"
          />
        </div>
      ))}
      <button type="button" onClick={addEntry} className="bg-gray-500 text-white px-4 py-2 rounded mb-2">إضافة إدخال</button>
      
      <button type="submit" className="bg-blue-500 text-white px-4 py-2 rounded">إضافة معاملة</button>
    </form>
  );
};

export default AddTransaction;