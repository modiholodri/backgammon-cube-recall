const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../src/Settings.js'), 'utf8');
const context = vm.createContext({
    window: { addEventListener() {} },
});
vm.runInContext(`${source}\nglobalThis.normalizeChallengeTypes = normalizeChallengeTypes;`, context);

const normalizeChallengeTypes = context.normalizeChallengeTypes;

test('allows both challenge types or one challenge type', () => {
    assert.deepEqual(JSON.parse(JSON.stringify(normalizeChallengeTypes(true, false))), {
        includeMoves: true,
        includeCubes: false,
    });
    assert.deepEqual(JSON.parse(JSON.stringify(normalizeChallengeTypes(false, true))), {
        includeMoves: false,
        includeCubes: true,
    });
    assert.deepEqual(JSON.parse(JSON.stringify(normalizeChallengeTypes(true, true))), {
        includeMoves: true,
        includeCubes: true,
    });
});

test('enables the other challenge type when the last selected type is unchecked', () => {
    assert.deepEqual(JSON.parse(JSON.stringify(normalizeChallengeTypes(false, false, 'challengeMoves'))), {
        includeMoves: false,
        includeCubes: true,
    });
    assert.deepEqual(JSON.parse(JSON.stringify(normalizeChallengeTypes(false, false, 'challengeCubes'))), {
        includeMoves: true,
        includeCubes: false,
    });
});
