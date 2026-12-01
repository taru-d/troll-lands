// Run with:  node tests/scoring.test.js   (or: npm test)
import { runTests } from "./cases.js";

const results = runTests();
let failed = 0;
for (const r of results) {
  if (r.pass) {
    console.log(`  ok   ${r.name}`);
  } else {
    failed++;
    console.log(`  FAIL ${r.name}: ${r.detail}`);
  }
}
console.log(`\n${results.length - failed}/${results.length} passed`);
process.exitCode = failed ? 1 : 0;
