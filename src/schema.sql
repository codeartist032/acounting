-- schema.sql: قواعد البيانات المحاسبية الموسعة (Double-Entry)
-- إنشاء الجداول الجديدة

-- جدول الحسابات (Accounts)
CREATE TABLE IF NOT EXISTS accounts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,  -- اسم الحساب (مثل 'إيرادات IT')
    type TEXT NOT NULL,  -- 'asset', 'liability', 'equity', 'revenue', 'expense'
    category TEXT NOT NULL,  -- 'تأسيس', 'IT', 'ميديا', etc.
    balance REAL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_accounts_type ON accounts(type);

-- جدول المعاملات (Transactions) - محدث
CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    description TEXT NOT NULL,
    notes TEXT,
    total_debit REAL NOT NULL,
    total_credit REAL NOT NULL,
    balanced BOOLEAN DEFAULT 0  -- للتحقق من التوازن
);
CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date);

-- جدول الإدخالات (Entries) - جديد لـ Double-Entry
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
INSERT INTO transactions (date, description, notes, total_debit, total_credit) VALUES
    ('2025-09-17', 'تأسيس شركة جديدة', 'خارجي - عميل X', 50000, 50000);

INSERT INTO entries (transaction_id, account_id, debit, credit) VALUES
    (1, 1, 50000, 0),  -- مدين: نقدية
    (1, 2, 0, 50000);  -- دائن: إيرادات تأسيس

-- استعلام لقائمة الدخل (محدث مع CTE)
WITH revenue_expense AS (
    SELECT 
        SUM(CASE WHEN a.type = 'revenue' THEN SUM(e.credit - e.debit) ELSE 0 END) as total_revenue,
        SUM(CASE WHEN a.type = 'expense' THEN SUM(e.debit - e.credit) ELSE 0 END) as total_expense
    FROM entries e
    JOIN accounts a ON e.account_id = a.id
    JOIN transactions t ON e.transaction_id = t.id
    WHERE t.date BETWEEN '2025-01-01' AND '2025-12-31'
    GROUP BY a.type
)
SELECT total_revenue, total_expense, (total_revenue - total_expense) as net_profit FROM revenue_expense;