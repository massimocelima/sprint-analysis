import { getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

// Not secret: every Firebase web app sends these values to the browser.
// `next dev` runs this file again after an edit, so reuse the app that is there. Restart it after you change a value here.
export const app = getApps()[0] ?? initializeApp({
  projectId: "sprint-analysis-171c5", // lib/verifyUser.js checks against the same id
  appId: "1:494076725816:web:ee6c6c36d93faf562874cd",
  apiKey: "AIzaSyCbpXEymC1dlmhhmT9TCkC1d_e_9DDVZXM",
  authDomain: "sprint-analysis-171c5.firebaseapp.com",
  storageBucket: "sprint-analysis-171c5.firebasestorage.app",
});
export const auth = getAuth(app);

// POST to one of our AI routes as the signed-in user. Returns { data } or { error }.
export async function askAI(path, body) {
  try {
    const token = await auth.currentUser.getIdToken(); // renews itself when it is old
    const res = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    return res.ok ? { data } : { error: data.error };
  } catch (e) {
    return { error: e.message };
  }
}
