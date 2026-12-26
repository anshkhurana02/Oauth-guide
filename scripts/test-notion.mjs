// Proves that your Notion OAuth app works, from "Allow" to a real API call.
// It reads the secret from .env.local and never prints the secret or the token.
import http from "node:http";
import { randomUUID } from "node:crypto";

const id = process.env.NOTION_CLIENT_ID?.trim();
const secret = process.env.NOTION_CLIENT_SECRET?.trim();
const api = process.env.NOTION_BASE_URL ?? "https://api.notion.com";
const redirect = "http://localhost:3000/callback";
if (!id || !secret) {
  console.log("Add NOTION_CLIENT_ID and NOTION_CLIENT_SECRET to .env.local first, then save the file.");
  process.exit(1);
}

const state = randomUUID();
const basic = "Basic " + Buffer.from(`${id}:${secret}`).toString("base64");
const allow = `${api}/v1/oauth/authorize?${new URLSearchParams({ client_id: id, response_type: "code", owner: "user", redirect_uri: redirect, state })}`;

const post = (path, body) =>
  fetch(`${api}${path}`, { method: "POST", headers: { Authorization: basic, "Content-Type": "application/json", "Notion-Version": "2022-06-28" }, body: JSON.stringify(body) });

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, redirect);
  if (url.pathname !== "/callback") return res.writeHead(404).end();
  const finish = (message, code) => {
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" }).end(`${message}\n\nYou can close this tab and look at your terminal.`);
    console.log(message);
    server.close();
    setTimeout(() => process.exit(code), 300);
  };
  try {
    if (url.searchParams.get("error")) return finish(`FAILED at step 1: Notion said "${url.searchParams.get("error")}". Did you press Cancel?`, 1);
    if (url.searchParams.get("state") !== state) return finish("FAILED at step 1: this reply did not come from this test. Run the test again.", 1);
    console.log("Step 1 of 3 worked: you pressed Allow and Notion sent you back.");

    const reply = await post("/v1/oauth/token", { grant_type: "authorization_code", code: url.searchParams.get("code"), redirect_uri: redirect });
    const data = await reply.json();
    if (!reply.ok) return finish(`FAILED at step 2: Notion refused the code (${reply.status} ${data.error ?? data.code ?? ""}). Check the client ID and secret.`, 1);
    console.log("Step 2 of 3 worked: the code was swapped for an access token (hidden).");

    const me = await fetch(`${api}/v1/users/me`, { headers: { Authorization: `Bearer ${data.access_token}`, "Notion-Version": "2022-06-28" } });
    if (!me.ok) return finish(`FAILED at step 3: the token did not work (${me.status}).`, 1);
    console.log(`Step 3 of 3 worked: the token can call Notion's API for the workspace "${data.workspace_name}".`);

    const revoked = await post("/v1/oauth/revoke", { token: data.access_token }).catch(() => null);
    console.log(revoked?.ok ? "Cleaned up: the test token was cancelled." : "Note: the test token was not cancelled. You can disconnect the app in Notion's settings.");
    finish("ALL WORKED. Your Notion OAuth app is set up correctly.", 0);
  } catch (error) {
    finish(`FAILED: ${error.message}`, 1);
  }
});

server.on("error", (e) => {
  console.log(e.code === "EADDRINUSE" ? "Your site is still running. Stop it with Ctrl + C, then run this test again." : e.message);
  process.exit(1);
});
server.listen(3000, () => console.log(`Hold Ctrl and click this link, then press Allow in Notion:\n\n${allow}\n\nWaiting...`));
