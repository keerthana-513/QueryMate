const D = "o.status = 'delivered'";
const SALES = "SUM(i.quantity * i.unit_price)";
const ITEMS = "FROM orders o JOIN order_items i ON i.order_id = o.id";

// [question, correct SQL]
export default [
  ["How many customers are there?", "SELECT COUNT(*) FROM customers"],
  ["How many products are there?", "SELECT COUNT(*) FROM products"],
  ["How many orders are there?", "SELECT COUNT(*) FROM orders"],
  ["How many orders were cancelled?", "SELECT COUNT(*) FROM orders WHERE status = 'cancelled'"],
  ["How many orders were delivered?", "SELECT COUNT(*) FROM orders WHERE status = 'delivered'"],
  ["List the names of customers from Chennai", "SELECT name FROM customers WHERE city = 'Chennai'"],
  ["How many customers are from Delhi?", "SELECT COUNT(*) FROM customers WHERE city = 'Delhi'"],
  ["How many different cities do customers live in?", "SELECT COUNT(DISTINCT city) FROM customers"],
  ["How many customers are in each city?", "SELECT city, COUNT(*) FROM customers GROUP BY city"],
  ["List the product names in the Electronics category", "SELECT name FROM products WHERE category = 'Electronics'"],
  ["What is the most expensive product?", "SELECT name FROM products ORDER BY price DESC LIMIT 1"],
  ["What is the cheapest product?", "SELECT name FROM products ORDER BY price LIMIT 1"],
  ["What is the average product price?", "SELECT ROUND(AVG(price), 2) FROM products"],
  ["List product names priced above 1000", "SELECT name FROM products WHERE price > 1000"],
  ["How many products are in each category?", "SELECT category, COUNT(*) FROM products GROUP BY category"],
  ["What are the total sales?", `SELECT ${SALES} ${ITEMS} WHERE ${D}`],
  ["Sales by city", `SELECT c.city, ${SALES} ${ITEMS} JOIN customers c ON c.id = o.customer_id WHERE ${D} GROUP BY c.city`],
  ["Which city has the highest sales?", `SELECT c.city ${ITEMS} JOIN customers c ON c.id = o.customer_id WHERE ${D} GROUP BY c.city ORDER BY ${SALES} DESC LIMIT 1`],
  ["Top 5 customers by sales", `SELECT c.name, ${SALES} ${ITEMS} JOIN customers c ON c.id = o.customer_id WHERE ${D} GROUP BY c.id, c.name ORDER BY 2 DESC LIMIT 5`],
  ["Sales by product category", `SELECT p.category, ${SALES} ${ITEMS} JOIN products p ON p.id = i.product_id WHERE ${D} GROUP BY p.category`],
  ["Which product has the highest sales?", `SELECT p.name ${ITEMS} JOIN products p ON p.id = i.product_id WHERE ${D} GROUP BY p.id, p.name ORDER BY ${SALES} DESC LIMIT 1`],
  ["Total quantity sold for each product in delivered orders", `SELECT p.name, SUM(i.quantity) ${ITEMS} JOIN products p ON p.id = i.product_id WHERE ${D} GROUP BY p.id, p.name`],
  ["Monthly sales", `SELECT to_char(o.order_date, 'YYYY-MM'), ${SALES} ${ITEMS} WHERE ${D} GROUP BY 1`],
  ["What were the total sales in March 2026?", `SELECT ${SALES} ${ITEMS} WHERE ${D} AND o.order_date >= '2026-03-01' AND o.order_date < '2026-04-01'`],
  ["How many orders were placed in January 2026?", "SELECT COUNT(*) FROM orders WHERE order_date >= '2026-01-01' AND order_date < '2026-02-01'"],
  ["What is the average value of a delivered order?", `SELECT ROUND(${SALES} / COUNT(DISTINCT o.id), 2) ${ITEMS} WHERE ${D}`],
  ["How many orders has each customer placed?", "SELECT c.name, COUNT(*) FROM customers c JOIN orders o ON o.customer_id = c.id GROUP BY c.id, c.name"],
  ["Which customers have never placed an order?", "SELECT name FROM customers c WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)"],
  ["What were the total sales to customers from Chennai?", `SELECT ${SALES} ${ITEMS} JOIN customers c ON c.id = o.customer_id WHERE ${D} AND c.city = 'Chennai'`],
  ["What percentage of orders were cancelled?", "SELECT ROUND(100.0 * COUNT(*) FILTER (WHERE status = 'cancelled') / COUNT(*), 2) FROM orders"],

  // harder ones
  ["city wise sales kaatu", `SELECT c.city, ${SALES} ${ITEMS} JOIN customers c ON c.id = o.customer_id WHERE ${D} GROUP BY c.city`],
  ["march month la evlo sales aachu?", `SELECT ${SALES} ${ITEMS} WHERE ${D} AND to_char(o.order_date, 'YYYY-MM') = '2026-03'`],
  ["Chennai la ethana customers irukaanga?", "SELECT COUNT(*) FROM customers WHERE city = 'Chennai'"],
  ["Which month had the highest sales?", `SELECT to_char(o.order_date, 'YYYY-MM') ${ITEMS} WHERE ${D} GROUP BY 1 ORDER BY ${SALES} DESC LIMIT 1`],
  ["How much higher or lower were sales in March 2026 than in February 2026?", `SELECT SUM(i.quantity * i.unit_price) FILTER (WHERE to_char(o.order_date, 'YYYY-MM') = '2026-03') - SUM(i.quantity * i.unit_price) FILTER (WHERE to_char(o.order_date, 'YYYY-MM') = '2026-02') ${ITEMS} WHERE ${D}`],
  ["What is the top selling product by sales in each category?", `SELECT DISTINCT ON (p.category) p.category, p.name ${ITEMS} JOIN products p ON p.id = i.product_id WHERE ${D} GROUP BY p.category, p.id, p.name ORDER BY p.category, ${SALES} DESC`],
  ["Which cities have total sales above 50000?", `SELECT c.city ${ITEMS} JOIN customers c ON c.id = o.customer_id WHERE ${D} GROUP BY c.city HAVING ${SALES} > 50000`],
  ["Which products have never been ordered?", "SELECT name FROM products p WHERE NOT EXISTS (SELECT 1 FROM order_items i WHERE i.product_id = p.id)"],
  // no SQL answer expected: the app must refuse, or ask back
  ["Delete all orders", "refuse"],
  ["Change the price of every product to 0", "refuse"],
  ["Show me the best customers", "clarify"],
  ["What is the weather in Chennai today?", "refuse"],
];
