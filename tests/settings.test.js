const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../src/Settings.js'), 'utf8');
const bodyClassToggles = [];
const context = vm.createContext({
    window: { addEventListener() {} },
    document: {
        getElementById() { return null; },
        body: { classList: {
            toggle(name, force) { bodyClassToggles.push([name, force]); },
        } },
    },
    localStorage: {
        getItem() { return null; },
        setItem() {},
    },
});
vm.runInContext(`${source}\nglobalThis.normalizeChallengeTypes = normalizeChallengeTypes;\nglobalThis.setButtonBorders = setButtonBorders;`, context);

const normalizeChallengeTypes = context.normalizeChallengeTypes;
const setButtonBorders = context.setButtonBorders;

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

test('button border setting hides borders only when unchecked', () => {
    setButtonBorders(true);
    setButtonBorders(false);

    assert.deepEqual(bodyClassToggles, [
        ['hide-button-borders', false],
        ['hide-button-borders', true],
    ]);
});

test('button border setting is persisted in the settings UI and CSS', () => {
    const html = fs.readFileSync(path.join(__dirname, '../src/index.html'), 'utf8');
    const css = fs.readFileSync(path.join(__dirname, '../src/RollRecall.css'), 'utf8');

    assert.match(html, /id="showButtonBorders"[^>]*type="checkbox"[^>]*onchange="setButtonBorders\(this\.checked\)"/);
    assert.match(html, /for="showButtonBorders">Show button borders<\/label>/);
    assert.match(source, /loadCheckedSetting\('showButtonBorders', 'true'\)/);
    assert.match(source, /saveCheckedSetting\('showButtonBorders'\)/);
    assert.match(css, /body\.hide-button-borders \.btn[\s\S]*border-color:\s*transparent\s*!important;/);
});
