#!/usr/bin/env node
// No-op shim: satisfies `npx playwright install ...` on unsupported runners.
console.log('[shim] playwright ' + process.argv.slice(2).join(' ') + ' -> skipped');
process.exit(0);
