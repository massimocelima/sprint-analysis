import assert from "node:assert/strict";
import { test } from "node:test";
import { generateKeyPair, SignJWT } from "jose";
import { verifyUser } from "./verifyUser.js";

const PROJECT = "sprint-analysis-171c5";
const ours = await generateKeyPair("RS256");
const other = await generateKeyPair("RS256");

const token = ({ key = ours.privateKey, aud = PROJECT, iss = `https://securetoken.google.com/${PROJECT}`, exp = "1h", sub = "user-1" } = {}) =>
  new SignJWT({}).setProtectedHeader({ alg: "RS256" }).setIssuedAt().setIssuer(iss).setAudience(aud).setSubject(sub).setExpirationTime(exp).sign(key);
const check = (authorization) =>
  verifyUser(new Request("http://x", { headers: authorization ? { authorization } : {} }), ours.publicKey);

test("only a valid token for this project gives a user id", async () => {
  assert.equal(await check(`Bearer ${await token()}`), "user-1");
  assert.equal(await check(), null, "no token");
  assert.equal(await check("Bearer nonsense"), null);
  assert.equal(await check(`Bearer ${await token({ key: other.privateKey })}`), null, "signed by someone else");
  assert.equal(await check(`Bearer ${await token({ aud: "other-project" })}`), null);
  assert.equal(await check(`Bearer ${await token({ iss: "https://securetoken.google.com/other-project" })}`), null);
  assert.equal(await check(`Bearer ${await token({ exp: "-1h" })}`), null, "too old");
  assert.equal(await check(`Bearer ${await token({ sub: "" })}`), null, "no user id");
});
