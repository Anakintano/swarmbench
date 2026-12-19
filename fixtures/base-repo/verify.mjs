import assert from "node:assert/strict";
import * as format from "./src/format.js";
import * as math from "./src/math.js";
import * as router from "./src/router.js";
import * as client from "./src/client.js";

const mode = process.argv[2] ?? "disjoint";

if (mode === "disjoint") {
  assert.equal(typeof format.formatBytes, "function", "missing formatBytes");
  assert.equal(format.formatBytes(512), "512 B");
  assert.equal(format.formatBytes(2048), "2.0 KiB");
  assert.equal(typeof math.clamp, "function", "missing clamp");
  assert.equal(math.clamp(12, 0, 10), 10);
  assert.equal(math.clamp(-2, 0, 10), 0);
} else if (mode === "conflict") {
  const cfg = router.createRouterConfig();
  assert.equal(cfg.maxRequests, 60, `expected maxRequests=60, got ${cfg.maxRequests}`);
} else if (mode === "semantic") {
  const summary = client.summarizeItems(["alpha", "beta"]);
  assert.equal(typeof summary, "object", "expected summary object");
  assert.equal(summary.count, 2, `expected count=2, got ${String(summary.count)}`);
} else {
  console.error(`Unknown fixture verification mode: ${mode}`);
  process.exit(2);
}
