"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const files = fs.readdirSync(path.join(__dirname, "..", "test"))
  .filter(name => name.endsWith(".test.cjs")).sort()
  .map(name => path.join(__dirname, "..", "test", name));
if (!files.length) throw new Error("Aucun test unitaire trouvé.");
const result = spawnSync(process.execPath, ["--test", "--test-concurrency=4", ...files], { stdio: "inherit" });
if (result.error) throw result.error;
process.exit(result.status ?? 1);
