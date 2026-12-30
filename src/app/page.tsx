import Link from "next/link";

const features = [
  ["Safe by design", "Read-only queries only."],
  ["Self-correcting", "Fixes its own SQL errors."],
  ["Measured", "Tested with an eval set."],
];

export default function Landing() {
  return (
    <main className="mx-auto max-w-3xl p-4 text-center">
      <header className="flex items-center justify-between">
        <b>QueryMate</b>
        <Link href="/login" className="pill">Log in</Link>
      </header>

      <h1 className="mt-16 text-4xl font-bold sm:text-5xl">Ask your data.<br />Skip the SQL.</h1>
      <p className="mx-auto my-6 max-w-sm">
        Type a question in plain English. Get the query, the table and the chart.
      </p>
      <Link href="/login" className="pill">Get started</Link>

      <pre className="card mt-10 overflow-x-auto text-left text-sm"><code className="typing block">{`> Which city has the highest sales?
SELECT c.city, SUM(i.quantity * i.unit_price) AS sales
FROM customers c
JOIN orders o ON o.customer_id = c.id
JOIN order_items i ON i.order_id = o.id
WHERE o.status = 'delivered'
GROUP BY c.city ORDER BY sales DESC LIMIT 1;`}</code></pre>

      <div className="mt-3 grid gap-3 text-left sm:grid-cols-3">
        {features.map(([title, text]) => (
          <div key={title} className="card">
            <b>{title}</b>
            <p>{text}</p>
          </div>
        ))}
      </div>
    </main>
  );
}
