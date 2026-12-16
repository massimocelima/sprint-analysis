import { deepseek } from "@ai-sdk/deepseek";
import { verifyUser } from "./verifyUser";

// Swap the model for every AI feature here. Any AI SDK provider works, e.g. anthropic("…"), openai("…").
// "deepseek-flash" is DeepSeek's alias that currently serves V4.1 Flash.
export const model = deepseek("deepseek-flash");
const KEY = "DEEPSEEK_API_KEY"; // change with the provider

// Shared request handling for the AI routes: sign-in check, size limit, JSON check, key check, errors.
export async function handle(req, run) {
  if (!(await verifyUser(req))) return Response.json({ error: "Sign in again, then try once more." }, { status: 401 });
  const body = await req.text();
  if (body.length > 60_000) return Response.json({ error: "Request is too large." }, { status: 413 });
  let input;
  try {
    input = JSON.parse(body);
  } catch {
    return Response.json({ error: "Request is not valid JSON." }, { status: 400 });
  }
  if (!process.env[KEY]) {
    return Response.json({ error: `Add ${KEY} to .env.local, then restart the app.` }, { status: 500 });
  }
  try {
    return Response.json(await run(input));
  } catch (e) {
    return Response.json({ error: `The AI model failed: ${e.message}` }, { status: 502 });
  }
}
