import Link from "next/link";

// one soft wave; y is its height, amp bends the middle
const wave = (y: number, amp: number) =>
  `M0 ${y + 40}C240 ${y + 110} 420 ${y - amp} 660 ${y}S1060 ${y + 110} 1280 ${y - 20}`;

function Arrow() {
  return (
    <svg className="arrow hidden md:block" width="110" height="16" viewBox="0 0 110 16" fill="none" stroke="#fff" strokeWidth="2" aria-hidden="true">
      <path d="M0 8H102" strokeDasharray="7 6" />
      <path d="M96 2l8 6-8 6" />
    </svg>
  );
}

export default function Landing() {
  return (
    <main className="relative flex min-h-screen flex-col items-center gap-6 overflow-hidden p-6 pb-32 text-center">
      <header className="flex w-full items-center justify-between">
        <b>QueryMate</b>
        <Link href="/login" className="pill">Log in</Link>
      </header>

      <h1 className="mt-6 text-4xl font-extrabold sm:text-6xl">Ask your data.<br />Skip the SQL.</h1>
      <p className="text-white/70">Type a question in plain English. Get the query, the table and the chart.</p>
      <Link href="/login" className="pill bg-white text-black">Try demo</Link>

      <div className="relative z-10 mt-auto flex flex-wrap items-center justify-center gap-4">
        <div className="card w-52 text-left">
          <small className="text-white/60">You ask</small>
          <p className="mt-2 font-semibold">Which city has the highest sales?</p>
        </div>
        <Arrow />
        <div className="glass flex size-44 flex-col items-center justify-center gap-2 rounded-[32px] text-3xl font-bold">
          <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.6" aria-hidden="true">
            <ellipse cx="12" cy="5" rx="8" ry="3" />
            <path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />
          </svg>
          SQL
        </div>
        <Arrow />
        <div className="card w-52 text-left">
          <small className="text-white/60">You get (example chart)</small>
          <div className="mt-3 flex h-28 items-end gap-3" aria-hidden="true">
            {[100, 70, 52, 36, 24].map((h) => (
              <div key={h} className="w-6 rounded-t bg-white" style={{ height: `${h}%` }} />
            ))}
          </div>
        </div>
      </div>

      <svg className="waves pointer-events-none absolute inset-x-0 bottom-0 h-[360px] w-full" viewBox="0 0 1280 360" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.14" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[[188, 0], [225, 20], [268, 10]].map(([y, amp]) => (
          <path key={y} d={`${wave(y, amp)}V360H0Z`} fill="url(#fill)" stroke="#fff" strokeOpacity="0.3" />
        ))}
      </svg>
    </main>
  );
}
