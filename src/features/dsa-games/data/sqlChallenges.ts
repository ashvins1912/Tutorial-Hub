import type { SqlGameChallenge } from '../types';

export const SQL_GAME_CHALLENGES: SqlGameChallenge[] = [
  {
    id: 'sql-ddl-orders-schema',
    number: 1,
    title: 'Design Normalized Orders Table',
    category: 'DDL',
    difficulty: 'Easy',
    prompt:
      'Create an `orders` table with `id` (PRIMARY KEY), `user_id` (NOT NULL + FOREIGN KEY referencing `users(id)`), `total_cents` (NOT NULL + CHECK >= 0), and `status` (DEFAULT \'pending\').',
    goalSummary: 'Practice core DDL constraints preventing orphan orders and negative totals.',
    tables: [
      {
        name: 'users',
        columns: [
          { name: 'id', type: 'INT', key: 'PK' },
          { name: 'name', type: 'VARCHAR(100)' },
          { name: 'email', type: 'VARCHAR(150)', key: 'UNIQUE' },
        ],
        rows: [
          { id: 1, name: 'Aarav', email: 'aarav@demo.io' },
          { id: 2, name: 'Diya', email: 'diya@demo.io' },
        ],
      },
    ],
    starterSql: `CREATE TABLE orders (\n  id INT PRIMARY KEY,\n  -- Add user_id, total_cents, status with proper constraints\n  \n);`,
    optimalSql: `CREATE TABLE orders (\n  id INT PRIMARY KEY,\n  user_id INT NOT NULL REFERENCES users(id),\n  total_cents INT NOT NULL CHECK (total_cents >= 0),\n  status VARCHAR(20) NOT NULL DEFAULT 'pending'\n);`,
    hints: [
      'Include FOREIGN KEY or REFERENCES users(id) for referential integrity.',
      'Use CHECK (total_cents >= 0) so invalid negative order amounts are rejected at DB level.',
    ],
    clauseBlocks: ['CREATE TABLE orders', 'PRIMARY KEY', 'REFERENCES users(id)', 'CHECK (total_cents >= 0)', "DEFAULT 'pending'"],
    requiredPatterns: [
      { regexSource: '\\bCREATE\\s+TABLE\\s+(IF\\s+NOT\\s+EXISTS\\s+)?orders\\b', label: 'CREATE TABLE orders', tip: 'Declare the table named orders.' },
      { regexSource: '\\bPRIMARY\\s+KEY\\b', label: 'PRIMARY KEY constraint', tip: 'Add PRIMARY KEY on id.' },
      { regexSource: '\\b(REFERENCES\\s+users\\s*\\(\\s*id\\s*\\)|FOREIGN\\s+KEY\\s*\\(\\s*user_id\\s*\\)\\s*REFERENCES\\s+users)', label: 'FOREIGN KEY → users(id)', tip: 'Enforce user_id references users(id).' },
      { regexSource: '\\bCHECK\\s*\\(\\s*total_cents\\s*>=\\s*0\\s*\\)', label: 'CHECK (total_cents >= 0)', tip: 'Block negative order totals with CHECK.' },
      { regexSource: "\\bDEFAULT\\s+'pending'", label: "DEFAULT 'pending'", tip: "Give status a DEFAULT 'pending'." },
    ],
    explanation: 'DB-level constraints (PK, FK, CHECK, NOT NULL, DEFAULT) guarantee data integrity even when multiple microservices write simultaneously.',
  },
  {
    id: 'sql-ddl-composite-index',
    number: 2,
    title: 'Index Hot Order Lookup Query',
    category: 'DDL',
    difficulty: 'Medium',
    prompt:
      'Your hottest query selects user_id, status and created_at with `WHERE user_id = ? AND status = ? ORDER BY created_at DESC`. Create a covering composite B-Tree index named `idx_orders_user_status_created` on `orders`.',
    goalSummary: 'Apply the Leftmost Prefix + ESR (Equality, Sort, Range) indexing rule.',
    tables: [
      {
        name: 'orders',
        columns: [
          { name: 'id', type: 'INT', key: 'PK' },
          { name: 'user_id', type: 'INT', key: 'FK' },
          { name: 'status', type: 'VARCHAR(20)' },
          { name: 'created_at', type: 'TIMESTAMP' },
          { name: 'total_cents', type: 'INT' },
        ],
        rows: [
          { id: 10, user_id: 1, status: 'paid', created_at: '2026-12-01', total_cents: 4500 },
          { id: 11, user_id: 1, status: 'pending', created_at: '2026-12-02', total_cents: 2200 },
        ],
      },
    ],
    starterSql: `-- Put Equality columns first, then Sort column\nCREATE INDEX `,
    optimalSql: `CREATE INDEX idx_orders_user_status_created\nON orders (user_id, status, created_at DESC);`,
    hints: [
      'ESR rule: Equality columns (`user_id`, `status`) must precede Sort column (`created_at`).',
    ],
    clauseBlocks: ['CREATE INDEX', 'ON orders', '(user_id, status,', 'created_at DESC)'],
    requiredPatterns: [
      { regexSource: '\\bCREATE\\s+INDEX\\s+idx_orders_user_status_created\\b', label: 'Index name declared', tip: 'Name the index idx_orders_user_status_created.' },
      { regexSource: '\\bON\\s+orders\\s*\\(\\s*user_id\\s*,\\s*status\\s*,\\s*created_at(\\s+DESC)?\\s*\\)', label: 'ESR column order (user_id, status, created_at)', tip: 'Place equality columns before the sort column.' },
    ],
    explanation: 'With user_id and status fixed, the index can produce rows in created_at order. Whether the optimizer uses it depends on table statistics and cost.',
  },
  {
    id: 'sql-dml-safe-update',
    number: 3,
    title: 'Safe Targeted DML Update',
    category: 'DML',
    difficulty: 'Easy',
    prompt:
      'Apply a 10% price increase (`price = price * 1.10`) ONLY to products where `category = \'electronics\'` AND `stock > 0`.',
    goalSummary: 'Avoid the infamous accidental full-table UPDATE without WHERE!',
    tables: [
      {
        name: 'products',
        columns: [
          { name: 'id', type: 'INT', key: 'PK' },
          { name: 'name', type: 'VARCHAR(60)' },
          { name: 'category', type: 'VARCHAR(40)' },
          { name: 'price', type: 'DECIMAL' },
          { name: 'stock', type: 'INT' },
        ],
        rows: [
          { id: 1, name: 'Keyboard', category: 'electronics', price: 100, stock: 12 },
          { id: 2, name: 'Cable', category: 'electronics', price: 20, stock: 0 },
          { id: 3, name: 'Desk', category: 'furniture', price: 300, stock: 5 },
        ],
      },
    ],
    starterSql: `UPDATE products\nSET price = price * 1.10\n-- Don't forget WHERE!`,
    optimalSql: `UPDATE products\nSET price = price * 1.10\nWHERE category = 'electronics' AND stock > 0;`,
    hints: ['Always include a WHERE clause filtering both category and stock > 0.'],
    clauseBlocks: ['UPDATE products', 'SET price = price * 1.10', "WHERE category = 'electronics'", 'AND stock > 0;'],
    requiredPatterns: [
      { regexSource: '\\bUPDATE\\s+products\\b', label: 'UPDATE products', tip: 'Target the products table.' },
      { regexSource: '\\bSET\\s+price\\s*=\\s*price\\s*\\*\\s*1\\.10?\\b', label: 'Multiply price by 1.10', tip: 'Update price = price * 1.10.' },
      { regexSource: "\\bWHERE\\b[\\s\\S]*category\\s*=\\s*'electronics'", label: "Filter category = 'electronics'", tip: 'Add WHERE category = \'electronics\'.' },
      { regexSource: '\\bstock\\s*>\\s*0\\b', label: 'Filter stock > 0', tip: 'Only update in-stock items (stock > 0).' },
    ],
    forbiddenPatterns: [
      { regexSource: '^\\s*UPDATE\\s+products\\s+SET\\b(?![\\s\\S]*\\bWHERE\\b)[^;]*;?\\s*$', label: 'Unsafe full-table UPDATE', warning: 'CRITICAL: UPDATE without WHERE modifies every row in production!' },
    ],
    explanation: 'Production rule #1 for DML: ALWAYS verify your WHERE predicate (ideally previewing with SELECT first) before running UPDATE or DELETE.',
  },
  {
    id: 'sql-operators-case-coalesce',
    number: 4,
    title: 'COALESCE & CASE Pricing Tier',
    category: 'Operators',
    difficulty: 'Medium',
    prompt:
      'Select `name`, replace NULL `discount` with `0` using `COALESCE`, and label orders as `\'VIP\'` when `amount >= 1000` else `\'Standard\'` using `CASE WHEN ... THEN ... ELSE ... END`.',
    goalSummary: 'Handle NULL safely and compute derived labels inside SQL.',
    tables: [
      {
        name: 'invoices',
        columns: [
          { name: 'id', type: 'INT', key: 'PK' },
          { name: 'name', type: 'VARCHAR(50)' },
          { name: 'amount', type: 'INT' },
          { name: 'discount', type: 'INT' },
        ],
        rows: [
          { id: 1, name: 'Acme', amount: 1500, discount: null },
          { id: 2, name: 'Nova', amount: 450, discount: 50 },
        ],
      },
    ],
    starterSql: `SELECT name,\n  -- Add COALESCE for discount and CASE for tier\nFROM invoices;`,
    optimalSql: `SELECT\n  name,\n  COALESCE(discount, 0) AS discount,\n  CASE WHEN amount >= 1000 THEN 'VIP' ELSE 'Standard' END AS tier\nFROM invoices;`,
    hints: ['COALESCE(discount, 0) turns NULL into 0; CASE WHEN amount >= 1000 THEN ... END builds tiers.'],
    clauseBlocks: ['SELECT name,', 'COALESCE(discount, 0)', "CASE WHEN amount >= 1000 THEN 'VIP'", "ELSE 'Standard' END", 'FROM invoices;'],
    expectedHeaders: ['name', 'discount', 'tier'],
    expectedRows: [
      ['Acme', 0, 'VIP'],
      ['Nova', 50, 'Standard'],
    ],
    requiredPatterns: [
      { regexSource: '\\bSELECT\\b', label: 'SELECT clause', tip: 'Start with SELECT.' },
      { regexSource: '\\bCOALESCE\\s*\\(\\s*discount\\s*,\\s*0\\s*\\)', label: 'COALESCE(discount, 0)', tip: 'Default NULL discount values to 0.' },
      { regexSource: "\\bCASE\\b[\\s\\S]*\\bWHEN\\b[\\s\\S]*amount\\s*>=\\s*1000[\\s\\S]*THEN\\s*'VIP'[\\s\\S]*ELSE\\s*'Standard'[\\s\\S]*\\bEND\\b", label: 'CASE WHEN VIP / Standard', tip: 'Classify amount >= 1000 as VIP else Standard.' },
      { regexSource: '\\bFROM\\s+invoices\\b', label: 'FROM invoices', tip: 'Query from the invoices table.' },
    ],
    explanation: 'In SQL, NULL propagates through arithmetic (100 - NULL = NULL). COALESCE prevents silent bugs in billing and analytics.',
  },
  {
    id: 'sql-joins-high-spenders',
    number: 5,
    title: 'High-Value Customers (JOIN + HAVING)',
    category: 'Joins & Group',
    difficulty: 'Medium',
    prompt:
      'Find each customer `name` and their `SUM(o.amount)` as `total_spent` for customers whose TOTAL spend exceeds `500` (`HAVING SUM(o.amount) > 500`), sorted highest first.',
    goalSummary: 'Distinguish WHERE (before grouping) from HAVING (after grouping).',
    tables: [
      {
        name: 'customers',
        columns: [
          { name: 'id', type: 'INT', key: 'PK' },
          { name: 'name', type: 'VARCHAR(50)' },
        ],
        rows: [
          { id: 1, name: 'Riya' },
          { id: 2, name: 'Kabir' },
          { id: 3, name: 'Meera' },
        ],
      },
      {
        name: 'orders',
        columns: [
          { name: 'id', type: 'INT', key: 'PK' },
          { name: 'customer_id', type: 'INT', key: 'FK' },
          { name: 'amount', type: 'INT' },
        ],
        rows: [
          { id: 101, customer_id: 1, amount: 400 },
          { id: 102, customer_id: 1, amount: 350 },
          { id: 103, customer_id: 2, amount: 200 },
          { id: 104, customer_id: 3, amount: 900 },
        ],
      },
    ],
    starterSql: `SELECT c.name, SUM(o.amount) AS total_spent\nFROM customers c\n-- JOIN orders, GROUP BY, HAVING, ORDER BY`,
    optimalSql: `SELECT c.name, SUM(o.amount) AS total_spent\nFROM customers c\nINNER JOIN orders o ON o.customer_id = c.id\nGROUP BY c.id, c.name\nHAVING SUM(o.amount) > 500\nORDER BY total_spent DESC;`,
    hints: ['Never filter SUM() inside WHERE — use HAVING SUM(o.amount) > 500 after GROUP BY.'],
    clauseBlocks: ['INNER JOIN orders o ON o.customer_id = c.id', 'GROUP BY c.id, c.name', 'HAVING SUM(o.amount) > 500', 'ORDER BY total_spent DESC;'],
    expectedHeaders: ['name', 'total_spent'],
    expectedRows: [
      ['Meera', 900],
      ['Riya', 750],
    ],
    requiredPatterns: [
      { regexSource: '\\bJOIN\\s+orders\\b', label: 'JOIN orders', tip: 'Join customers with orders.' },
      { regexSource: '\\bSUM\\s*\\(\\s*\\w*\\.?amount\\s*\\)', label: 'SUM(amount) aggregate', tip: 'Compute total spend using SUM(o.amount).' },
      { regexSource: '\\bGROUP\\s+BY\\b', label: 'GROUP BY customer', tip: 'Group rows per customer.' },
      { regexSource: '\\bHAVING\\s+SUM\\s*\\([^)]+\\)\\s*>\\s*500\\b', label: 'HAVING SUM(...) > 500', tip: 'Filter aggregated totals using HAVING.' },
      { regexSource: '\\bORDER\\s+BY\\b[\\s\\S]*\\bDESC\\b', label: 'ORDER BY DESC', tip: 'Sort highest spenders first.' },
    ],
    forbiddenPatterns: [
      { regexSource: '\\bWHERE\\s+SUM\\s*\\(', label: 'Aggregate inside WHERE', warning: 'SQL syntax error: aggregate functions like SUM() must be placed in HAVING, not WHERE.' },
    ],
    explanation: 'Execution order matters: FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY.',
  },
  {
    id: 'sql-window-top-earner',
    number: 6,
    title: 'Top Earner Per Department (CTE + Window)',
    category: 'Window & CTE',
    difficulty: 'Hard',
    prompt:
      'Use a `WITH` CTE and `DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC)` to return name, dept and salary for the highest-paid employee(s) in every department.',
    goalSummary: 'Classic senior SQL interview query handling salary ties cleanly.',
    tables: [
      {
        name: 'employees',
        columns: [
          { name: 'id', type: 'INT', key: 'PK' },
          { name: 'name', type: 'VARCHAR(50)' },
          { name: 'dept', type: 'VARCHAR(40)' },
          { name: 'salary', type: 'INT' },
        ],
        rows: [
          { id: 1, name: 'Ananya', dept: 'Engineering', salary: 180 },
          { id: 2, name: 'Vikram', dept: 'Engineering', salary: 180 },
          { id: 3, name: 'Rohan', dept: 'Engineering', salary: 140 },
          { id: 4, name: 'Sanya', dept: 'Design', salary: 150 },
          { id: 5, name: 'Dev', dept: 'Design', salary: 120 },
        ],
      },
    ],
    starterSql: `WITH ranked AS (\n  SELECT name, dept, salary,\n    -- Add DENSE_RANK() window function\n  FROM employees\n)\nSELECT name, dept, salary\nFROM ranked\nWHERE rnk = 1;`,
    optimalSql: `WITH ranked AS (\n  SELECT name, dept, salary,\n    DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC) AS rnk\n  FROM employees\n)\nSELECT name, dept, salary\nFROM ranked\nWHERE rnk = 1;`,
    hints: [
      'DENSE_RANK() preserves ties cleanly (both Ananya & Vikram get rank 1 in Engineering).',
      'Wrap the window function in a CTE because window expressions cannot be filtered directly inside WHERE.',
    ],
    clauseBlocks: ['WITH ranked AS (', 'DENSE_RANK() OVER (', 'PARTITION BY dept ORDER BY salary DESC)', 'WHERE rnk = 1;'],
    expectedHeaders: ['name', 'dept', 'salary'],
    expectedRows: [
      ['Ananya', 'Engineering', 180],
      ['Vikram', 'Engineering', 180],
      ['Sanya', 'Design', 150],
    ],
    requiredPatterns: [
      { regexSource: '\\bWITH\\s+\\w+\\s+AS\\s*\\(', label: 'WITH Common Table Expression', tip: 'Wrap ranking logic inside a CTE.' },
      { regexSource: '\\bDENSE_RANK\\s*\\(\\s*\\)\\s*OVER\\s*\\(', label: 'DENSE_RANK() OVER (...)', tip: 'Use DENSE_RANK() to keep salary ties.' },
      { regexSource: '\\bPARTITION\\s+BY\\s+dept\\b', label: 'PARTITION BY dept', tip: 'Rank independently per department.' },
      { regexSource: '\\bORDER\\s+BY\\s+salary\\s+DESC\\b', label: 'ORDER BY salary DESC', tip: 'Order salaries highest first inside each partition.' },
      { regexSource: '\\bWHERE\\s+\\w+\\s*=\\s*1\\b', label: 'Filter rank = 1', tip: 'Return only top-ranked earners (rank = 1).' },
    ],
    explanation: 'Unlike ROW_NUMBER(), DENSE_RANK() assigns rank 1 to ALL tied top earners in a department without arbitrarily dropping one.',
  },
];
