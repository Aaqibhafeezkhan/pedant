set -eu
node --input-type=module -e 'import fs from "node:fs"; import { execFileSync } from "node:child_process"; const labels = JSON.parse(fs.readFileSync(".github/labels.json", "utf8")); for (const label of labels) execFileSync("gh", ["label", "create", label.name, "--color", label.color, "--description", label.description, "--force"], { stdio: "inherit" });'
