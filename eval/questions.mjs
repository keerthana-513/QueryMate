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
];
