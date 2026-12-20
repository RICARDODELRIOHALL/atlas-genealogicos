import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const cli = fileURLToPath(new URL("./atlas-pages.mjs", import.meta.url));
const repository = "RICARDODELRIOHALL/atlas-genealogicos";
const slugs = ["familia-del-rio-castillo", "familia-jaime-hall-navarro"];
const gitIdentity = ["-c", "user.name=Atlas CI fixture", "-c", "user.email=ci@example.invalid"];

function fixture(apps = slugs) {
  const workspace = mkdtempSync(join(tmpdir(), "atlas-pages-fixture-"));
  const cwd = join(workspace, "checkout");
  mkdirSync(cwd);
  const env = { ...process.env, GITHUB_REPOSITORY: repository };
  delete env.GITHUB_OUTPUT;
  function command(program, args, allowFailure = false) {
    const r = spawnSync(program, args, { cwd, env, encoding: "utf8" });
    assert.ifError(r.error);
    if (!allowFailure) assert.equal(r.status, 0, r.stderr + r.stdout);
    return r;
  }
  function run(name, ...args) {
    return command(process.execPath, [cli, name, ...args]).stdout.trim();
  }
  function put(path, data) {
    const absolute = join(cwd, path);
    mkdirSync(join(absolute, ".."), { recursive: true });
    writeFileSync(absolute, data);
  }
  function commit() {
    command("git", ["add", "--all", "--", "README.md", ...(apps.length ? ["familias"] : [])]);
    command("git", [...gitIdentity, "commit", "-qm", "fixture"]);
  }
  command("git", ["init", "-q"]);
  put("README.md", "shared inputs");
  for (const slug of apps) {
    put("familias/" + slug + "/src/data/app-config.json", JSON.stringify({ basePath: "/" + slug + "/" }));
    put("familias/" + slug + "/src/version.txt", "v1");
    put("familias/" + slug + "/.gitignore", "dist/\n");
  }
  commit();
  function keys(slug, npm = "10.1.0") {
    const [key, base] = run("key", slug, npm).split("\n").map((line) => line.slice(line.indexOf("=") + 1));
    return { key, base };
  }
  function fakeBuild(slug, version) {
    const { base } = keys(slug);
    put("familias/" + slug + "/dist/index.html", '<script type="module" src="' + base + 'assets/site.js"></script>\n');
    put("familias/" + slug + "/dist/assets/site.js", "globalThis.atlasVersion = " + JSON.stringify(version) + ";\n");
  }
  const cache = (slug, version = "v1") => join(workspace, "cache-" + slug + "-" + version);
  const final = (version) => join(workspace, "stage-" + version);
  const packageBuild = (slug, target, destination = cache(slug)) => {
    const { key, base } = keys(slug);
    run("package", slug, key, destination, target, base);
  };
  const restore = (slug, target, hit = "true") => {
    const { key, base } = keys(slug);
    return run("restore", slug, key, hit, cache(slug), target, base).endsWith("valid=true");
  };
  return { workspace, cwd, put, commit, command, run, keys, fakeBuild, cache, final, packageBuild, restore };
}

test("cold cache builds both, then a committed Castillo-only change rebuilds exactly Castillo", () => {
  const f = fixture();
  const cold = f.final("cold");
  for (const slug of slugs) {
    assert.equal(f.restore(slug, cold, ""), false);
    f.fakeBuild(slug, "v1");
    f.packageBuild(slug, cold);
  }
  assert.match(f.run("assemble", cold), /2 family apps/);
  const before = slugs.map((s) => f.keys(s).key);
  f.put("familias/" + slugs[0] + "/src/version.txt", "v2");
  f.commit();
  assert.notEqual(f.keys(slugs[0]).key, before[0]);
  assert.equal(f.keys(slugs[1]).key, before[1]);
  const warm = f.final("warm");
  assert.equal(f.restore(slugs[0], warm), false); // even if a stale bundle was handed to restore
  assert.equal(f.restore(slugs[1], warm), true);
  f.fakeBuild(slugs[0], "v2");
  f.packageBuild(slugs[0], warm, f.cache(slugs[0], "v2"));
  // Model separate jobs' directory upload/download: selective or not, all slugs stay in the artifact root.
  const packed = f.final("download");
  mkdirSync(packed);
  for (const slug of slugs) cpSync(join(warm, slug), join(packed, slug), { recursive: true });
  assert.match(f.run("assemble", packed), /2 family apps/);
  assert.deepEqual(readdirSync(packed).sort(), [".nojekyll", ...slugs].sort());
  assert.match(readFileSync(join(packed, slugs[0], "assets/site.js"), "utf8"), /v2/);
  assert.match(readFileSync(join(packed, slugs[1], "assets/site.js"), "utf8"), /v1/);
  assert.equal(readFileSync(join(warm, slugs[1], "index.html"), "utf8"), readFileSync(join(cold, slugs[1], "index.html"), "utf8"));
});

test("shared source/toolchain changes invalidate every affected family key", () => {
  const f = fixture();
  const before = slugs.map((s) => f.keys(s).key);
  for (const slug of slugs) {
    f.fakeBuild(slug, "v1");
    f.packageBuild(slug, f.final("initial"));
  }
  f.put("README.md", "a tracked shared-root change");
  f.commit();
  for (const [i, slug] of slugs.entries()) {
    assert.notEqual(f.keys(slug).key, before[i]);
    assert.notEqual(f.keys(slug).key, f.keys(slug, "11.0.0").key);
    assert.equal(f.restore(slug, f.final("new")), false);
    f.fakeBuild(slug, "v2");
    f.packageBuild(slug, f.final("new"), f.cache(slug, "v2"));
  }
  assert.match(f.run("assemble", f.final("new")), /2 family apps/);
});

test("corrupted bundles rebuild without replacing immutable cache; partial artifacts fail closed", () => {
  const f = fixture();
  const [slug] = slugs;
  f.fakeBuild(slug, "v1");
  f.packageBuild(slug, f.final("old"));
  writeFileSync(join(f.cache(slug), "dist/assets/site.js"), "corrupted!");
  assert.equal(f.restore(slug, f.final("repaired")), false);
  f.fakeBuild(slug, "v2");
  f.packageBuild(slug, f.final("repaired"), "-");
  assert.match(readFileSync(join(f.final("repaired"), slug, "assets/site.js"), "utf8"), /v2/);
  assert.equal(readFileSync(join(f.cache(slug), "dist/assets/site.js"), "utf8"), "corrupted!");
  const partial = f.command(process.execPath, [cli, "assemble", f.final("repaired")], true);
  assert.notEqual(partial.status, 0);
  assert.match(partial.stderr, /Incomplete Pages artifact/);
});

test("zero families preserves the default index and .nojekyll", () => {
  const f = fixture([]);
  assert.equal(f.run("plan"), "has_apps=false\nslugs=[]");
  assert.match(f.run("assemble", f.final("empty")), /0 family apps/);
  assert.deepEqual(readdirSync(f.final("empty")).sort(), [".nojekyll", "index.html"]);
});
