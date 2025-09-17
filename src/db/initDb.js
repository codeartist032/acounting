// import initSqlJs from 'sql.js';

// let db = null;

// export const initDb = async () => {
//   const SQL = await initSqlJs({
//     locateFile: file => `https://sql.js.org/dist/${file}`
//   });

//   db = new SQL.Database();

//   // استيراد الـ schema الموسع (انسخ محتوى schema.sql هنا)
//   const schemaSql = `
//     -- انسخ الـ SQL الكامل من schema.sql أعلاه هنا
//     CREATE TABLE IF NOT EXISTS accounts (
//       id INTEGER PRIMARY KEY AUTOINCREMENT,
//       name TEXT NOT NULL,
//       type TEXT NOT NULL,
//       category TEXT NOT NULL,
//       balance REAL DEFAULT 0
//     );
//     CREATE INDEX IF NOT EXISTS idx_accounts_type ON accounts(type);
    
//     CREATE TABLE IF NOT EXISTS transactions (
//       id INTEGER PRIMARY KEY AUTOINCREMENT,
//       date TEXT NOT NULL,
//       description TEXT NOT NULL,
//       notes TEXT,
//       total_debit REAL NOT NULL,
//       total_credit REAL NOT NULL,
//       balanced BOOLEAN DEFAULT 0
//     );
//     CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date);
    
//     CREATE TABLE IF NOT EXISTS entries (
//       id INTEGER PRIMARY KEY AUTOINCREMENT,
//       transaction_id INTEGER,
//       account_id INTEGER,
//       debit REAL DEFAULT 0,
//       credit REAL DEFAULT 0,
//       FOREIGN KEY (transaction_id) REFERENCES transactions(id),
//       FOREIGN KEY (account_id) REFERENCES accounts(id)
//     );
//     CREATE INDEX IF NOT EXISTS idx_entries_transaction ON entries(transaction_id);
    
//     -- إدراج الحسابات والمعاملة التجريبية هنا (من schema.sql)
//   `;
//   db.run(schemaSql);

//   // حفظ/تحميل من localStorage
//   const savedData = localStorage.getItem('accounting_db');
//   if (savedData) {
//     const binaryArray = new Uint8Array(JSON.parse(savedData));
//     const newDb = new SQL.Database(binaryArray);
//     db = newDb;
//   }

//   // دالة حفظ
//   const saveDb = () => {
//     const data = db.export();
//     const dataStr = JSON.stringify(Array.from(new Uint8Array(data)));
//     localStorage.setItem('accounting_db', dataStr);
//   };

//   // دالة تنفيذ استعلام (مع معاملات لـ ACID)
//   const executeQuery = (sql, params = []) => {
//     db.run('BEGIN TRANSACTION');  // بدء معاملة
//     try {
//       const stmt = db.prepare(sql);
//       stmt.bind(params);
//       const results = [];
//       while (stmt.step()) {
//         results.push(stmt.getAsObject());
//       }
//       stmt.free();
//       db.run('COMMIT');  // تأكيد
//       saveDb();
//       return results;
//     } catch (error) {
//       db.run('ROLLBACK');  // إلغاء في حالة خطأ
//       throw error;
//     }
//   };

//   // دالة لإضافة معاملة Double-Entry مع التحقق
//   const addDoubleEntryTransaction = (description, date, notes, entries) => {
//     const totalDebit = entries.reduce((sum, e) => sum + e.debit, 0);
//     const totalCredit = entries.reduce((sum, e) => sum + e.credit, 0);
//     if (totalDebit !== totalCredit) {
//       throw new Error('المعاملة غير متوازنة: المدين يجب أن يساوي الدائن');
//     }

//     // إضافة المعاملة
//     const txSql = 'INSERT INTO transactions (date, description, notes, total_debit, total_credit, balanced) VALUES (?, ?, ?, ?, ?, 1)';
//     executeQuery(txSql, [date, description, notes, totalDebit, totalCredit]);
//     const txId = db.exec('SELECT last_insert_rowid() as id')[0].values[0][0];

//     // إضافة الإدخالات
//     entries.forEach((entry) => {
//       const entrySql = 'INSERT INTO entries (transaction_id, account_id, debit, credit) VALUES (?, ?, ?, ?)';
//       executeQuery(entrySql, [txId, entry.accountId, entry.debit, entry.credit]);
//     });

//     // تحديث رصيد الحسابات
//     entries.forEach((entry) => {
//       const updateSql = 'UPDATE accounts SET balance = balance + ? - ? WHERE id = ?';
//       executeQuery(updateSql, [entry.debit, entry.credit, entry.accountId]);
//     });
//   };

//   return { db, executeQuery, saveDb, addDoubleEntryTransaction };
// };


import initSqlJs from 'sql.js';

let db = null;

export const initDb = async () => {
  try {
    const SQL = await initSqlJs({
      locateFile: file => `https://sql.js.org/dist/${file}`
    });

    // إنشاء قاعدة بيانات جديدة
    db = new SQL.Database();

    // الـ schema الكامل مع الحسابات، المعاملات، والإدخالات
    const schemaSql = `
      -- جدول الحسابات (Accounts)
      CREATE TABLE IF NOT EXISTS accounts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        type TEXT NOT NULL,
        category TEXT NOT NULL,
        balance REAL DEFAULT 0
      );
      CREATE INDEX IF NOT EXISTS idx_accounts_type ON accounts(type);

      -- جدول المعاملات (Transactions)
      CREATE TABLE IF NOT EXISTS transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT NOT NULL,
        description TEXT NOT NULL,
        notes TEXT,
        total_debit REAL NOT NULL,
        total_credit REAL NOT NULL,
        balanced BOOLEAN DEFAULT 0
      );
      CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date);

      -- جدول الإدخالات (Entries)
      CREATE TABLE IF NOT EXISTS entries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        transaction_id INTEGER,
        account_id INTEGER,
        debit REAL DEFAULT 0,
        credit REAL DEFAULT 0,
        FOREIGN KEY (transaction_id) REFERENCES transactions(id),
        FOREIGN KEY (account_id) REFERENCES accounts(id)
      );
      CREATE INDEX IF NOT EXISTS idx_entries_transaction ON entries(transaction_id);

      -- إدراج حسابات افتراضية (مرتبطة بشركتك)
      INSERT OR IGNORE INTO accounts (name, type, category, balance) VALUES
        ('نقدية', 'asset', 'أصول', 0),
        ('إيرادات تأسيس', 'revenue', 'تأسيس', 0),
        ('إيرادات استشارات إدارية', 'revenue', 'استشارات إدارية', 0),
        ('إيرادات تطويرية', 'revenue', 'تطويرية', 0),
        ('إيرادات إدارة مشاريع', 'revenue', 'إدارة مشاريع', 0),
        ('إيرادات ميديا', 'revenue', 'ميديا', 0),
        ('إيرادات IT', 'revenue', 'IT', 0),
        ('رواتب', 'expense', 'تشغيلي', 0),
        ('معاملات حكومية', 'expense', 'غير تشغيلي', 0),
        ('حقوق ملكية', 'equity', 'حقوق', 0);

      -- بيانات تجريبية (معاملة Double-Entry)
      INSERT OR IGNORE INTO transactions (date, description, notes, total_debit, total_credit, balanced) VALUES
        ('2025-09-17', 'تأسيس شركة جديدة', 'خارجي - عميل X', 50000, 50000, 1);

      INSERT OR IGNORE INTO entries (transaction_id, account_id, debit, credit) VALUES
        (1, 1, 50000, 0),  -- مدين: نقدية
        (1, 2, 0, 50000);  -- دائن: إيرادات تأسيس
    `;

    // تنفيذ الـ schema
    db.run(schemaSql);
    console.log('Database initialized successfully with schema.');

    // التحقق من وجود الجداول
    const tables = db.exec("SELECT name FROM sqlite_master WHERE type='table'");
    const tableNames = tables[0].values.map(row => row[0]);
    if (!tableNames.includes('accounts')) {
      throw new Error('Failed to create accounts table');
    }
    console.log('Tables in database:', tableNames);

    // حفظ/تحميل من localStorage
    const savedData = localStorage.getItem('accounting_db');
    if (savedData) {
      try {
        const binaryArray = new Uint8Array(JSON.parse(savedData));
        db = new SQL.Database(binaryArray);
        console.log('Loaded database from localStorage');
      } catch (e) {
        console.error('Failed to load database from localStorage:', e);
      }
    }

    // دالة حفظ
    const saveDb = () => {
      try {
        const data = db.export();
        const dataStr = JSON.stringify(Array.from(new Uint8Array(data)));
        localStorage.setItem('accounting_db', dataStr);
        console.log('Database saved to localStorage');
      } catch (e) {
        console.error('Failed to save database:', e);
      }
    };

    // دالة تنفيذ استعلام
    const executeQuery = (sql, params = []) => {
      db.run('BEGIN TRANSACTION');
      try {
        const stmt = db.prepare(sql);
        stmt.bind(params);
        const results = [];
        while (stmt.step()) {
          results.push(stmt.getAsObject());
        }
        stmt.free();
        db.run('COMMIT');
        saveDb();
        return results;
      } catch (error) {
        db.run('ROLLBACK');
        console.error('Query execution failed:', sql, error);
        throw error;
      }
    };

    // دالة لإضافة معاملة Double-Entry مع التحقق
    const addDoubleEntryTransaction = (description, date, notes, entries) => {
      const totalDebit = entries.reduce((sum, e) => sum + e.debit, 0);
      const totalCredit = entries.reduce((sum, e) => sum + e.credit, 0);
      if (totalDebit !== totalCredit) {
        throw new Error('المعاملة غير متوازنة: المدين يجب أن يساوي الدائن');
      }

      // إضافة المعاملة
      const txSql = 'INSERT INTO transactions (date, description, notes, total_debit, total_credit, balanced) VALUES (?, ?, ?, ?, ?, 1)';
      executeQuery(txSql, [date, description, notes, totalDebit, totalCredit]);
      const txId = db.exec('SELECT last_insert_rowid() as id')[0].values[0][0];

      // إضافة الإدخالات
      entries.forEach((entry) => {
        const entrySql = 'INSERT INTO entries (transaction_id, account_id, debit, credit) VALUES (?, ?, ?, ?)';
        executeQuery(entrySql, [txId, entry.accountId, entry.debit, entry.credit]);
      });

      // تحديث رصيد الحسابات
      entries.forEach((entry) => {
        const updateSql = 'UPDATE accounts SET balance = balance + ? - ? WHERE id = ?';
        executeQuery(updateSql, [entry.debit, entry.credit, entry.accountId]);
      });
    };

    return { db, executeQuery, saveDb, addDoubleEntryTransaction };
  } catch (error) {
    console.error('Database initialization failed:', error);
    throw error;
  }
};