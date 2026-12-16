/** Downloadable reference program. Never evaluate learner input in the application. */
export const checkout = `"""Run with Python 3.12. Prices are whole currency units in this exercise."""
import sqlite3


def make_receipt(cart, prices):
    if not cart:
        raise ValueError("Choose at least one item")
    subtotal = 0
    for product in cart:
        price = prices.get(product)
        if type(price) is not int or price < 0:
            raise ValueError("Missing or invalid price for " + product)
        subtotal += price
    fee = 0 if subtotal >= 100 else 10
    return subtotal, fee


def save_order(db, key, cart, prices):
    # In this single-user exercise a key belongs to one ordered list of products.
    import json
    basket = json.dumps(cart)
    with db:
        existing = db.execute(
            "SELECT basket, subtotal, fee FROM orders WHERE request_key = ?", (key,)
        ).fetchone()
        if existing:
            if existing[0] != basket:
                raise ValueError("This key was already used for a different cart")
            return existing[1], existing[2]
        subtotal, fee = make_receipt(cart, prices)
        db.execute(
            "INSERT INTO orders VALUES (?, ?, ?, ?)", (key, basket, subtotal, fee)
        )
        return subtotal, fee


if __name__ == "__main__":
    db = sqlite3.connect(":memory:")
    db.execute("""CREATE TABLE orders (
        request_key TEXT PRIMARY KEY, basket TEXT, subtotal INTEGER, fee INTEGER
    )""")
    prices = {"tea": 20, "rice": 60, "sample": 0}
    cart = ["tea", "rice"]
    for attempt in range(2):
        subtotal, fee = save_order(db, "order-1", cart, prices)
        print("Total", subtotal + fee)
    count = db.execute("SELECT COUNT(*) FROM orders").fetchone()[0]
    print("Orders", count)
    db.close()
`;
