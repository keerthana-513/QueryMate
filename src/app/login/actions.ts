"use server";
import { AuthError } from "next-auth";
import { signIn } from "@/auth";
import { createUser } from "@/lib/users";

const redirectTo = "/dashboard";

export async function submit(_error: string, form: FormData) {
  const email = String(form.get("email")).trim().toLowerCase();
  const password = String(form.get("password"));
  try {
    if (form.get("mode") === "signup") {
      if (!email.includes("@") || password.length < 8) return "Enter a valid email and 8+ character password.";
      if (!(await createUser(email, password))) return "This email is already registered.";
    }
    await signIn("credentials", { email, password, redirectTo });
  } catch (error) {
    if (error instanceof AuthError) return "Wrong email or password.";
    if ((error as Error).message === "NEXT_REDIRECT") throw error; // success: go to dashboard
    console.error(error);
    return "Something went wrong. Try again.";
  }
  return "";
}

export async function demo() {
  await signIn("demo", { redirectTo });
}

export async function google() {
  await signIn("google", { redirectTo });
}
