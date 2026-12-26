import test from "node:test";
import assert from "node:assert/strict";
import { findIn, parseList } from "../lib/composio.ts";

const list = parseList(`## Composio-managed OAuth available (2)
| Toolkit | Slug |
|---------|------|
| [Google Calendar](/toolkits/googlecalendar.md) | \`GOOGLECALENDAR\` |
| [Slack](/toolkits/slack.md) | \`SLACK\` |

## Bring your own OAuth app (2)
| [8x8 Contact Center and Work](/toolkits/_8x8_connect.md) | \`_8X8_CONNECT\` |
| [21st MCP](/toolkits/21st_mcp.md) | \`21ST_MCP\` |`);

test("reads both tables", () => assert.deepEqual(list.map((e) => e.managed), [true, true, false, false]));
test("matches names however they are written", () => {
  assert.equal(findIn(list, "Google Calendar", "google-calendar").status, "managed");
  assert.equal(findIn(list, "21st", "21st").status, "own_app");
});
test("similar names don't match, and a failed check isn't a no", () => {
  assert.equal(findIn(list, "Slackline", "slackline").status, "not_listed");
  assert.equal(findIn([], "Slack", "slack").status, "unknown");
  assert.deepEqual(parseList("<html>error</html>"), []);
});
