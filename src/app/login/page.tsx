"use client";
import { useActionState, useState } from "react";
import { demo, google, submit } from "./actions";

export default function Login() {
  const [signup, setSignup] = useState(false);
  const [error, action, pending] = useActionState(submit, "");

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md space-y-4 glow rounded-3xl p-8">
        <b>QueryMate</b>
        <h1 className="text-5xl font-black">{signup ? <>Create<br />account.</> : <>Welcome<br />back.</>}</h1>
        <form action={action} className="space-y-4">
          <input type="hidden" name="mode" value={signup ? "signup" : "login"} />
          <label className="block text-sm">Email
            <input className="field mt-1" name="email" type="email" placeholder="you@example.com" required />
          </label>
          <label className="block text-sm">Password
            <input className="field mt-1" name="password" type="password" placeholder="Your password" required minLength={signup ? 8 : undefined} />
          </label>
          {error && <p className="text-sm text-[#f87171]">{error}</p>}
          <button className="pill w-full bg-white text-black" disabled={pending}>
            {pending ? "Please wait..." : signup ? "Sign up" : "Log in"}
          </button>
        </form>
        <form action={google}>
          <button className="pill w-full">Continue with Google</button>
        </form>
        <form action={demo}>
          <button className="pill w-full">Try demo</button>
        </form>
        <p className="text-center text-sm">
          {signup ? "Have an account?" : "New here?"}{" "}
          <button className="font-bold underline" onClick={() => setSignup(!signup)}>{signup ? "Log in" : "Create account"}</button>
        </p>
      </div>
    </main>
  );
}
