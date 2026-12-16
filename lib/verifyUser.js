import { createRemoteJWKSet, jwtVerify } from "jose";

const PROJECT = "sprint-analysis-171c5"; // projectId in lib/firebase.js
const GOOGLE_KEYS = createRemoteJWKSet(
  new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"),
);

// The user id from a request's Firebase ID token, or null when there is no valid token.
// The checks are the ones Firebase lists: signature, issuer, audience, expiry and a user id.
export async function verifyUser(req, keys = GOOGLE_KEYS) {
  const token = req.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, keys, {
      algorithms: ["RS256"],
      issuer: `https://securetoken.google.com/${PROJECT}`,
      audience: PROJECT,
      requiredClaims: ["sub", "exp"],
    });
    return payload.sub || null;
  } catch (e) {
    console.error("Sign-in check failed:", e.message);
    return null;
  }
}
