// rws_write_module and rws_write_file against a stub client: what happens to the module that
// was there when a load cannot be verified, and when the restore itself does not take.

import { test } from "node:test";
import assert from "node:assert/strict";
import { decodeBase64 } from "../src/rws-parse.js";
import { registerRwsTools } from "../src/tools/rws.js";

const OLD = "MODULE M1\n  VAR num a := 1;\nENDMODULE\n";
const NEW = "MODULE M1\n  VAR num a := 2;\nENDMODULE\n";

type Handler = (args: Record<string, unknown>) => Promise<{ isError?: boolean; content: { text: string }[] }>;

// A one-module controller. loadmod always answers 2xx, as the real ones do.
function stub(opts: { failVerify?: boolean; ignoreRestore?: boolean } = {}) {
  const state = { module: OLD, upload: "", loads: 0, puts: 0 };
  const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const rws = {
    ready: async () => ({ version: "v2", robotWare: "7.21" }),
    version: async () => "v2",
    get: async (path: string) => path.includes("/rapid/execution")
      ? '<span class="ctrlexecstate">stopped</span><span class="cycle">forever</span>'
      : `<span class="module-text">${escape(state.module)}</span>`,
    items: async (path: string) => path.includes("modules")
      ? [{ cls: "", title: "M1", fields: { name: "M1", type: "ProgMod" } }]
      : [{ cls: "", title: "T_ROB1", fields: { name: "T_ROB1", taskstate: "init" } }],
    elogNewestFirst: async () => {
      if (opts.failVerify && state.loads === 1) throw new Error("event log timed out");
      return [];
    },
    postWhenReady: async () => {
      state.loads++;
      if (!(opts.ignoreRestore && state.loads > 1)) state.module = state.upload;
      return "";
    },
    request: async (method: string, _url: string, o: { bytes?: Uint8Array } = {}) => {
      if (method === "PUT") { state.puts++; state.upload = Buffer.from(o.bytes!).toString("utf8"); }
      return { ok: true, status: 200, body: "" };
    },
    error: () => new Error("unexpected"),
  };
  const tools = new Map<string, Handler>();
  registerRwsTools({ registerTool: (name: string, _s: unknown, cb: Handler) => tools.set(name, cb) } as any, rws as any);
  return { state, call: (name: string, args: Record<string, unknown>) => tools.get(name)!(args) };
}

const write = { task: "T_ROB1", module: "M1", code: NEW };

test("a verified module write replaces the module", async () => {
  const { state, call } = stub();
  const r = await call("rws_write_module", write);
  assert.ok(!r.isError, r.content[0].text);
  assert.equal(state.module, NEW);
});

test("a load that cannot be verified is rolled back", async () => {
  const { state, call } = stub({ failVerify: true });
  const r = await call("rws_write_module", write);
  assert.equal(r.isError, true);
  assert.match(r.content[0].text, /could not be verified: event log timed out/);
  assert.match(r.content[0].text, /previous version was restored/);
  assert.equal(state.module.trim(), OLD.trim()); // RWS returns module text without its final newline
});

test("a restore that did not take is not reported as restored", async () => {
  const { state, call } = stub({ failVerify: true, ignoreRestore: true });
  const r = await call("rws_write_module", write);
  assert.equal(r.isError, true);
  assert.match(r.content[0].text, /RESTORING THE PREVIOUS VERSION FAILED/);
  assert.equal(state.module, NEW);
});

test("damaged base64 never reaches the controller", async () => {
  const { state, call } = stub();
  for (const content of ["!!!!", "QUJ", "QUJD*A==", "QQ==QQ=="]) {
    const r = await call("rws_write_file", { path: "$home/a.bin", content, encoding: "base64" });
    assert.equal(r.isError, true, content);
  }
  assert.equal(state.puts, 0);
  assert.equal(decodeBase64("QUJD\r\nRA==").toString(), "ABCD");
  assert.equal(decodeBase64("").length, 0);
});
