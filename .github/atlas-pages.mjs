import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { appendFileSync, cpSync, lstatSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const git = (...args) => execFileSync("git", args, { encoding: "utf8" });
const hash = (value) => createHash("sha256").update(value).digest("hex");
const tree = (ref) => git("ls-tree", "-z", ref).split("\0").filter(Boolean)
  .map((line) => {
    const [metadata, name] = [line.slice(0, line.indexOf("\t")), line.slice(line.indexOf("\t") + 1)];
    const [mode, type, sha] = metadata.split(" ");
    return { mode, type, sha, name };
  });
const json = (path) => JSON.parse(readFileSync(path, "utf8"));

function sources() {
  const root = tree("HEAD");
  const familyRoot = root.find(({ name }) => name === "familias");
  if (familyRoot && familyRoot.type !== "tree") throw new Error("familias must be a directory");
  const apps = familyRoot ? tree("HEAD:familias").filter(({ type }) => type === "tree") : [];
  for (const app of apps) {
    if (!slugPattern.test(app.name)) throw new Error("Invalid family slug: " + app.name);
    if (json(join("familias", app.name, "src/data/app-config.json")).basePath !== "/" + app.name + "/") {
      throw new Error("Unexpected basePath in " + app.name);
    }
  }
  // Do not hash the whole familias tree. Every non-family tracked root is shared.
  // Direct files under familias are also shared (e.g. a future shared manifest).
  const shared = root.filter(({ name }) => name !== "familias");
  if (familyRoot) shared.push(...tree("HEAD:familias").filter(({ type }) => type !== "tree"));
  return { apps, shared };
}

function identity(slug, npmVersion) {
  const { apps, shared } = sources();
  const app = apps.find(({ name }) => name === slug);
  const repository = process.env.GITHUB_REPOSITORY;
  if (!app || !repository?.includes("/") || !npmVersion) throw new Error("Missing app/toolchain/repository identity");
  const repo = repository.split("/")[1];
  const digest = hash(JSON.stringify({
    app, shared, repository, node: process.version, npmVersion,
    platform: process.platform, architecture: process.arch,
    runner: process.env.RUNNER_OS ?? "", image: process.env.ImageOS ?? "",
    imageVersion: process.env.ImageVersion ?? "",
  }));
  return { key: "atlas-pages-v1-" + slug + "-" + digest, publicBase: "/" + repo + "/" + slug + "/" };
}

function bundleDigest(directory, path = "", list = []) {
  if (!lstatSync(directory).isDirectory()) throw new Error("Bundle root is not a real directory");
  for (const entry of readdirSync(directory, { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0)) {
    const local = join(directory, entry.name);
    const relative = path + entry.name;
    if (entry.name.startsWith(".")) throw new Error("Unexpected hidden bundle entry: " + relative);
    if (entry.isDirectory()) bundleDigest(local, relative + "/", list);
    else if (entry.isFile()) list.push([relative, hash(readFileSync(local))]);
    else throw new Error("Unsupported bundle entry: " + relative);
  }
  return hash(JSON.stringify(list));
}

function inspectDist(dist, publicBase) {
  const digest = bundleDigest(dist);
  const index = readFileSync(join(dist, "index.html"), "utf8");
  const scripts = [...index.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)].map((match) => match[1]);
  const assets = scripts.filter((src) => src.startsWith(publicBase + "assets/"));
  if (!assets.length) throw new Error("No compiled script using the expected public path " + publicBase);
  for (const src of assets) {
    if (!lstatSync(join(dist, "assets", basename(src))).isFile()) throw new Error("Missing compiled script: " + src);
  }
  return digest;
}

function stage(slug, key, isExactHit, cacheDir, publishDir, publicBase) {
  const cachedDist = join(cacheDir, "dist");
  const manifestPath = join(cacheDir, "manifest.json");
  let valid = false;
  if (isExactHit === "true") {
    try {
      const manifest = json(manifestPath);
      valid = manifest.key === key && manifest.digest === inspectDist(cachedDist, publicBase);
    } catch (error) {
      console.log("Cache could not be verified: " + error.message);
    }
  }
  if (valid) {
    console.log(slug + ": verified cache hit");
    cpSync(cachedDist, join(publishDir, slug), { recursive: true, errorOnExist: true, force: false });
  } else {
    console.log(slug + ": cache miss or invalid bundle");
  }
  return valid;
}

function packageBuilt(slug, key, cacheDir, publishDir, publicBase) {
  const dist = join("familias", slug, "dist");
  const digest = inspectDist(dist, publicBase);
  cpSync(dist, join(publishDir, slug), { recursive: true, errorOnExist: true, force: false });
  // Cache archive is separate from the deploy artifact and never contains sources.
  if (cacheDir === "-") return;
  mkdirSync(cacheDir, { recursive: true });
  cpSync(dist, join(cacheDir, "dist"), { recursive: true, force: false, errorOnExist: true });
  writeFileSync(join(cacheDir, "manifest.json"), JSON.stringify({ key, digest }) + "\n");
}

function assemble(publishDir) {
  const expected = sources().apps.map(({ name }) => name).sort();
  mkdirSync(publishDir, { recursive: true });
  const actual = readdirSync(publishDir).sort();
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error("Incomplete Pages artifact. Expected: " + expected.join(", ") + "; received: " + actual.join(", "));
  }
  const repo = process.env.GITHUB_REPOSITORY?.split("/")[1];
  if (!repo) throw new Error("Missing repository identity");
  for (const slug of expected) inspectDist(join(publishDir, slug), "/" + repo + "/" + slug + "/");
  if (!expected.length) {
    writeFileSync(join(publishDir, "index.html"), '<!doctype html>\n<html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n<title>Atlas Genealógicos</title>\n<main><h1>Atlas Genealógicos</h1><p>El alojamiento está configurado. Las aplicaciones familiares aparecerán aquí cuando se incorporen.</p></main>\n');
  }
  writeFileSync(join(publishDir, ".nojekyll"), "");
  console.log("Complete Pages artifact: " + expected.length + " family apps");
}

const [command, ...args] = process.argv.slice(2);
const output = (name, value) => {
  const line = name + "=" + value + "\n";
  if (process.env.GITHUB_OUTPUT) appendFileSync(resolve(process.env.GITHUB_OUTPUT), line);
  else process.stdout.write(line);
};
if (command === "plan") {
  const slugs = sources().apps.map(({ name }) => name);
  output("has_apps", String(slugs.length > 0));
  output("slugs", JSON.stringify(slugs));
} else if (command === "key") {
  const { key, publicBase } = identity(...args);
  output("key", key);
  output("base", publicBase);
} else if (command === "restore") {
  output("valid", String(stage(...args)));
} else if (command === "package") {
  packageBuilt(...args);
} else if (command === "assemble") {
  assemble(...args);
} else {
  throw new Error("Unknown atlas-pages command");
}
