/**
 * Basic tests for example scripts.
 * - Syntax check (parse without errors)
 * - Verify required patterns exist (ApifyClient usage, error handling)
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const examplesDir = path.join(__dirname, '..', 'examples');
const files = fs.readdirSync(examplesDir).filter(f => f.endsWith('.js'));

let passed = 0;
let failed = 0;

function assert(condition, msg) {
    if (!condition) throw new Error(msg);
}

for (const file of files) {
    const filePath = path.join(examplesDir, file);
    const code = fs.readFileSync(filePath, 'utf8');
    const tests = [];

    // Test 1: Syntax check
    tests.push(['syntax', () => {
        new vm.Script(code, { filename: file });
    }]);

    // Test 2: Uses ApifyClient
    tests.push(['imports apify-client', () => {
        assert(code.includes('apify-client'), 'Should require apify-client');
    }]);

    // Test 3: Has error handling
    tests.push(['has error handling', () => {
        assert(
            code.includes('.catch(') || code.includes('try') || code.includes('process.exit'),
            'Should have error handling'
        );
    }]);

    // Test 4: Checks for token
    tests.push(['checks APIFY_TOKEN', () => {
        assert(code.includes('APIFY_TOKEN'), 'Should reference APIFY_TOKEN env var');
    }]);

    console.log(`\n${file}:`);
    for (const [name, fn] of tests) {
        try {
            fn();
            console.log(`  ✓ ${name}`);
            passed++;
        } catch (err) {
            console.error(`  ✗ ${name}: ${err.message}`);
            failed++;
        }
    }
}

console.log(`\n${passed + failed} test(s): ${passed} passed, ${failed} failed.`);
if (failed) process.exit(1);
