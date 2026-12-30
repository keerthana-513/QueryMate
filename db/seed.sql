INSERT INTO customers (name, city) VALUES
('Arun Kumar','Chennai'), ('Priya Raman','Chennai'), ('Karthik S','Coimbatore'),
('Divya M','Madurai'), ('Rahul Sharma','Delhi'), ('Sneha Iyer','Bengaluru'),
('Vikram Reddy','Hyderabad'), ('Anjali Nair','Kochi'), ('Rohan Mehta','Mumbai'),
('Pooja Kulkarni','Pune'), ('Suresh Babu','Salem'), ('Meena Lakshmi','Trichy'),
('Amit Das','Kolkata'), ('Neha Gupta','Delhi'), ('Farhan Ali','Hyderabad'),
('Lavanya R','Bengaluru'), ('Joseph Mathew','Kochi'), ('Nisha Patel','Ahmedabad'),
('Ganesh V','Chennai'), ('Ritu Singh','Mumbai');

INSERT INTO products (name, category, price) VALUES
('Wireless Mouse','Electronics',599), ('Keyboard','Electronics',1299),
('Headphones','Electronics',2499), ('Water Bottle','Home',349),
('Desk Lamp','Home',899), ('Mixer Grinder','Home',3499),
('Notebook Pack','Stationery',199), ('Backpack','Fashion',1499),
('Running Shoes','Fashion',2999), ('T-Shirt','Fashion',499);

-- same seed = same "random" data every run, so eval answers stay stable
SELECT setseed(0.42);

-- 200 orders in 2026, about 1 in 10 cancelled
INSERT INTO orders (customer_id, order_date, status)
SELECT 1 + floor(power(random(), 1.5) * 20)::int,
       DATE '2026-01-01' + floor(random() * 360)::int,
       CASE WHEN random() < 0.1 THEN 'cancelled' ELSE 'delivered' END
FROM generate_series(1, 200);

-- 1 to 3 items per order
INSERT INTO order_items (order_id, product_id, quantity, unit_price)
SELECT x.order_id, p.id, x.quantity, p.price
FROM (
  SELECT o.id AS order_id,
         1 + floor(random() * 10)::int AS product_id,
         1 + floor(random() * 3)::int AS quantity
  FROM orders o, generate_series(1, 3) AS n
  WHERE n <= 1 + o.id % 3
) x
JOIN products p ON p.id = x.product_id;
