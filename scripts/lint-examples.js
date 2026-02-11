/**
 * Lint check for example scripts.
 * Verifies all .js files in examples/ parse without syntax errors.
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const examplesDir = path.join(__dirname, '..', 'examples');
const files = fs.readdirSync(examplesDir).filter(f => f.endsWith('.js'));

let failed = 0;

for (const file of files) {
    const filePath = path.join(examplesDir, file);
    const code = fs.readFileSync(filePath, 'utf8');
    try {
        new vm.Script(code, { filename: file });
        console.log(`  ✓ ${file}`);
    } catch (err) {
        console.error(`  ✗ ${file}: ${err.message}`);
        failed++;
    }
}

console.log(`\n${files.length} file(s) checked, ${failed} error(s).`);
if (failed) process.exit(1);
