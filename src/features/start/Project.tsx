import { checkout } from './checkout';
import { CartLab } from './StudyLabs';
export function Project() {
  return (
    <details>
      <summary>Build a checkout with Python and SQL</summary>
      <p>
        Create a receipt, reject bad prices and save the same purchase only once. Use Python 3.12 with its built-in
        SQLite database. No account, cloud service or payment is needed.
      </p>
      <ol className="list-decimal pl-5 space-y-2">
        <li>
          Write a dictionary with tea at 20, rice at 60 and a free sample at 0. Choose a list of products. Reject
          an empty order and an unknown product.
        </li>
        <li>
          Sum one price per entry. Charge 10 delivery below 100. Test the exact boundary by adding a second tea to
          tea and rice.
        </li>
        <li>
          Create a table with a unique request key, the basket, subtotal and fee. Use a question mark in the query
          to supply a value separately from SQL text.
        </li>
        <li>
          Save the order twice with key order-1. On a repeat, compare the basket and read the stored result. Reject
          a changed basket with the same key.
        </li>
      </ol>
      <CartLab />
      <p>
        Use the calculator to check arithmetic. Your program should also enforce the empty-order rule. Write your
        own version before opening the reference.
      </p>
      <details>
        <summary>Compare with the reference program</summary>
        <pre tabIndex={0}>{checkout}</pre>
        <a href={'data:text/plain;charset=utf-8,' + encodeURIComponent(checkout)} download="checkout.py">
          Download checkout.py
        </a>
        <p>
          Open the file in IDLE and press F5. You should see Total 90 twice, followed by Orders 1. The in-memory
          database disappears on exit. The first request saves 80 plus 10, and the second reads it back.
        </p>
        <p>
          Try changing the second basket while keeping the key. The program raises an error instead of overwriting
          the first purchase. This single-user exercise does not handle simultaneous requests or charge real
          payments.
        </p>
      </details>
      <p>
        Next, group orders by fee and compare free and paid deliveries. Read the{' '}
        <a href="https://docs.python.org/3.12/library/sqlite3.html#tutorial" target="_blank" rel="noreferrer">
          Python SQLite tutorial
        </a>{' '}
        for parameter binding and transaction examples.
      </p>
    </details>
  );
}
