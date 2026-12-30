import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { findUser } from "@/lib/users";

// login is kept in a signed cookie (JWT), made with AUTH_SECRET
export const { handlers, auth, signIn } = NextAuth({
  pages: { signIn: "/login" },
  callbacks: {
    // a fixed id per account, used to keep each user's files private
    jwt({ token, account }) {
      if (account) token.owner = `${account.provider}:${token.email}`;
      return token;
    },
    session({ session, token }) {
      session.user.id = String(token.owner ?? "");
      return session;
    },
  },
  providers: [
    Google, // reads AUTH_GOOGLE_ID and AUTH_GOOGLE_SECRET from .env.local
    Credentials({
      credentials: { email: {}, password: {} },
      authorize: ({ email, password }) => findUser(String(email).trim().toLowerCase(), String(password)),
    }),
    // one click login for recruiters, no password
    Credentials({ id: "demo", credentials: {}, authorize: () => ({ id: "demo", email: "demo@querymate.app" }) }),
  ],
});
