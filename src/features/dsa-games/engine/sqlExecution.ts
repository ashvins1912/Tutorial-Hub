import type { Database, SqlJsStatic } from 'sql.js';
import type { SqlGameChallenge, SqlJudgeResult } from '../types';
import { judgeSqlSubmission, stripSqlComments } from './sqlJudge';

function requireCheck(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}
function seed(db: Database, challenge: SqlGameChallenge, extra: boolean) {
  db.run('PRAGMA foreign_keys = ON');
  for (const t of challenge.tables) {
    const columns = t.columns.map((c) => c.name + ' ' + c.type + (c.key === 'PK' ? ' PRIMARY KEY' : ''));
    db.run('CREATE TABLE ' + t.name + ' (' + columns.join(',') + ')');
    for (const row of t.rows)
      db.run(
        'INSERT INTO ' + t.name + ' VALUES (' + columns.map(() => '?').join(',') + ')',
        t.columns.map((c) => row[c.name]),
      );
  }
  if (!extra) return;
  switch (challenge.id) {
    case 'sql-operators-case-coalesce':
      db.run("INSERT INTO invoices VALUES(3,'Delta',1000,NULL),(4,'Echo',999,0)");
      break;
    case 'sql-joins-high-spenders':
      db.run(
        "INSERT INTO customers VALUES(4,'Riya'),(5,'Asha'); INSERT INTO orders VALUES(105,4,500),(106,5,501)",
      );
      break;
    case 'sql-window-top-earner':
      db.run("INSERT INTO employees VALUES(6,'Tara','Design',150),(7,'Sam','Ops',100)");
      break;
    case 'sql-dml-safe-update':
      db.run("INSERT INTO products VALUES(4,'Adapter','electronics',33,1),(5,'Table','furniture',22,0)");
      break;
  }
}

function checkSchema(db: Database, index: boolean) {
  if (index) {
    const keys = db
      .exec("PRAGMA index_xinfo('idx_orders_user_status_created')")[0]
      ?.values.filter((row) => row[5] === 1);
    requireCheck(
      keys?.map((r) => r[2]).join(',') === 'user_id,status,created_at',
      'Check the index key order.',
    );
    const info = db
      .exec("PRAGMA index_list('orders')")[0]
      ?.values.find((row) => row[1] === 'idx_orders_user_status_created');
    requireCheck(info?.[4] === 0 && info[2] === 0, 'Use a non-unique index covering every row.');
    return;
  }
  const columns = db.exec('PRAGMA table_info(orders)')[0]?.values ?? [];
  requireCheck(
    columns.some((r) => r[1] === 'id' && r[5] === 1),
    'id must be the primary key.',
  );
  db.run('INSERT INTO orders(id,user_id,total_cents) VALUES (1,1,0),(2,1,42)');
  requireCheck(
    db.exec('SELECT status FROM orders WHERE id=1')[0].values[0][0] === 'pending',
    'Check the default status.',
  );
  for (const values of ['1,1,100', '3,1,-1', '4,999,20', '5,NULL,20', '6,1,NULL']) {
    let rejected = false;
    try {
      db.run('INSERT INTO orders(id,user_id,total_cents) VALUES (' + values + ')');
    } catch {
      rejected = true;
    }
    requireCheck(
      rejected,
      'The schema accepted an invalid order. Check uniqueness, references, nullability and totals.',
    );
  }
}

function execute(SQL: SqlJsStatic, c: SqlGameChallenge, sql: string, extra: boolean) {
  const db = new SQL.Database();
  try {
    seed(db, c, extra);
    const result = db.exec(sql);
    if (c.category === 'DDL') {
      checkSchema(db, c.id === 'sql-ddl-composite-index');
      return;
    }
    if (c.category === 'DML')
      return db.exec('SELECT id,name,category,round(price,8),stock FROM products ORDER BY id')[0];
    requireCheck(result.length === 1, 'Return one non-empty result set.');
    return result[0];
  } finally {
    db.close();
  }
}

export function executeFixture(SQL: SqlJsStatic, c: SqlGameChallenge, sql: string): SqlJudgeResult {
  const rubric = judgeSqlSubmission(c, sql);
  if (!rubric.passed) return rubric;
  try {
    const statement = sql.trim().replace(/;$/, '').trim();
    const allowed =
      c.category === 'DDL'
        ? /^CREATE\s+(TABLE|INDEX)\b/i
        : c.category === 'DML'
          ? /^UPDATE\s+products\b/i
          : /^(SELECT|WITH)\b/i;
    requireCheck(
      sql.length <= 6000 &&
        allowed.test(stripSqlComments(statement)) &&
        !statement.includes(';') &&
        !/\b(?:recursive|pragma|attach|detach|load_extension|randomblob|zeroblob)\b/i.test(statement),
      'Use one supported SQLite statement.',
    );
    for (const extra of [false, true]) {
      const actual = execute(SQL, c, statement, extra);
      if (c.category === 'DDL') break;
      const expected = execute(SQL, c, c.optimalSql, extra);
      if (!actual || !expected) throw new Error('Missing result.');
      const rows = (values: unknown[][]) => {
        const list = values.map((row) => JSON.stringify(row));
        return c.category === 'Joins & Group' ? list : list.sort();
      };
      requireCheck(
        JSON.stringify(actual.columns) === JSON.stringify(expected.columns),
        'Check the requested output columns and aliases.',
      );
      requireCheck(
        JSON.stringify(rows(actual.values)) === JSON.stringify(rows(expected.values)),
        extra
          ? 'Result differs on a boundary fixture. Check ties, nulls and thresholds.'
          : 'Result differs from the expected rows.',
      );
      if (!extra && c.expectedRows) {
        rubric.resultRows = actual.values as SqlJudgeResult['resultRows'];
        rubric.resultHeaders = actual.columns;
      }
    }
    return rubric;
  } catch (e) {
    return {
      ...rubric,
      passed: false,
      score: 0,
      grade: 'C',
      resultRows: undefined,
      resultHeaders: undefined,
      warnings: [e instanceof Error ? e.message : 'SQLite could not verify the statement.'],
    };
  }
}
