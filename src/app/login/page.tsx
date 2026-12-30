import Link from "next/link";

// real login comes with Auth.js; only the demo button works now
export default function Login() {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md space-y-4 rounded-3xl border border-line bg-black p-8">
        <b>QueryMate</b>
        <h1 className="text-5xl font-black">Welcome<br />back.</h1>
        <label className="block text-sm">Email
          <input className="field mt-1" type="email" placeholder="you@example.com" disabled />
        </label>
        <label className="block text-sm">Password
          <input className="field mt-1" type="password" placeholder="Your password" disabled />
        </label>
        <button className="pill w-full bg-white text-black opacity-50" disabled>Log in</button>
        <button className="pill w-full opacity-50" disabled>Continue with Google</button>
        <Link href="/dashboard" className="pill block">Try demo</Link>
        <p className="text-center text-sm">Accounts are not ready yet. Use the demo.</p>
      </div>
    </main>
  );
}
