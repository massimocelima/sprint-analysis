"use client";

import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { useEffect, useState } from "react";
import { auth } from "@/lib/firebase";

const CLOSED = ["auth/popup-closed-by-user", "auth/cancelled-popup-request"]; // the user changed their mind: not an error

// Shows the app only to a signed-in user.
export default function SignIn({ children }) {
  const [user, setUser] = useState(undefined); // undefined = not known yet, null = signed out
  const [error, setError] = useState(null);
  useEffect(() => onAuthStateChanged(auth, setUser), []);

  async function signIn() {
    setError(null);
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
    } catch (e) {
      if (CLOSED.includes(e.code)) return;
      setError(
        e.code === "auth/popup-blocked"
          ? "Your browser blocked the sign-in window. Allow pop-ups for this site, then try again."
          : `Sign-in failed: ${e.message}`,
      );
    }
  }

  if (user) {
    return (
      <>
        <div className="mx-auto flex w-full max-w-4xl items-center justify-end gap-3 px-6 pt-4 text-sm">
          <span className="truncate text-zinc-500">{user.email}</span>
          <button
            type="button"
            onClick={() => signOut(auth)}
            className="rounded-full border border-zinc-300 px-3 py-1 whitespace-nowrap dark:border-zinc-700"
          >
            Sign out
          </button>
        </div>
        {children}
      </>
    );
  }
  return (
    <main className="m-auto w-full max-w-sm space-y-4 p-6 text-center">
      <h1 className="text-2xl font-semibold">Sprint Acceleration Analysis</h1>
      {user === undefined ? (
        <p className="text-sm text-zinc-500">Loading…</p>
      ) : (
        <>
          <p className="text-zinc-600 dark:text-zinc-400">Sign in to analyse a sprint start from a video.</p>
          <button
            type="button"
            onClick={signIn}
            className="rounded-full bg-zinc-900 px-5 py-2 text-white dark:bg-zinc-100 dark:text-zinc-900"
          >
            Sign in with Google
          </button>
          {error && (
            <p role="alert" className="text-sm text-[var(--critical)]">
              {error}
            </p>
          )}
        </>
      )}
    </main>
  );
}
