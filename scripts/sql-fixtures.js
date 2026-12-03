import { DatabaseSync } from 'node:sqlite';

export function createSqlFixtures() {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(`
      CREATE TABLE customers(id INTEGER PRIMARY KEY, name TEXT, region TEXT);
      CREATE TABLE orders(id INTEGER PRIMARY KEY, customer_id INTEGER REFERENCES customers(id), amount INTEGER, ordered_on TEXT);
      INSERT INTO customers VALUES (1,'Ira','North'),(2,'Jai','South'),(3,'Kim','North');
      INSERT INTO orders VALUES (101,1,40,'2026-01-01'),(102,1,30,'2026-01-03'),(103,2,50,'2026-01-02');
    `);
    const statements = {
      region: 'SELECT c.region, COUNT(o.id) AS orders, SUM(o.amount) AS revenue\nFROM customers c JOIN orders o ON o.customer_id = c.id\nGROUP BY c.region ORDER BY c.region',
      latest: 'WITH ranked AS (\n  SELECT *, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY ordered_on DESC, id DESC) AS rn\n  FROM orders\n) SELECT customer_id, id, ordered_on FROM ranked WHERE rn = 1 ORDER BY customer_id',
      missing: 'SELECT c.id, c.name FROM customers c\nWHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)\nORDER BY c.id',
    };
    const queries = Object.fromEntries(Object.entries(statements).map(([name, statement]) => {
      const query = db.prepare(statement);
      return [name, { statement, columns: query.columns().map(({ name: column }) => column), rows: query.all().map(Object.values) }];
    }));
    const planQuery = 'SELECT amount FROM orders WHERE customer_id = 1';
    const explain = () => db.prepare('EXPLAIN QUERY PLAN ' + planQuery).all().map(({ id, parent, detail }) => [id, parent, detail]);
    const without = explain();
    db.exec('CREATE INDEX by_customer_amount ON orders(customer_id, amount)');
    return { queries, planQuery, plans: { no: without, yes: explain() } };
  } finally {
    db.close();
  }
}
