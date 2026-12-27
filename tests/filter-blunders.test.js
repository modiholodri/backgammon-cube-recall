const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../src/DigestBlunders.js'), 'utf8');
let collapsedSections = [];
const context = vm.createContext({
    collapseElements(sections) {
        collapsedSections = sections;
    },
});
vm.runInContext(`${source}
globalThis.filterBlundersByType = filterBlundersByType;
globalThis.collapseDigestSections = collapseDigestSections;`, context);

const filterBlundersByType = context.filterBlundersByType;
const collapseDigestSections = context.collapseDigestSections;
const moves = { positionID: 'move-1', type: 'cube' };
const cubes = { positionID: 'cube-1', properCubeAction: 'Double, Take' };

test('filters practice challenges to cubes when only cubes are enabled', () => {
    assert.deepEqual(filterBlundersByType([moves, cubes], false, true), [cubes]);
});

test('filters practice challenges to moves when only moves are enabled', () => {
    assert.deepEqual(filterBlundersByType([moves, cubes], true, false), [moves]);
});

test('includes both types when both are enabled and none when neither is enabled', () => {
    assert.deepEqual(filterBlundersByType([moves, cubes], true, true), [moves, cubes]);
    assert.deepEqual(filterBlundersByType([moves, cubes], false, false), []);
});

test('keeps Settings expanded during a challenge type refresh', () => {
    collapseDigestSections(true);
    assert.deepEqual(JSON.parse(JSON.stringify(collapsedSections)), ['blunderStore']);
});
