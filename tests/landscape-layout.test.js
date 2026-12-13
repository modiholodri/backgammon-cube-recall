const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const css = fs.readFileSync(path.join(__dirname, '../src/RollRecall.css'), 'utf8');

test('hides the delete button in mobile landscape mode', () => {
    const landscapeRule = css.match(
        /@media \(orientation: landscape\) and \(max-height: 600px\) \{([\s\S]*)\n\}\s*$/ 
    );

    assert.ok(landscapeRule, 'mobile landscape media rule should exist');
    assert.match(
        landscapeRule[1],
        /#deleteBlunder\s*\{[^}]*display:\s*none\s*!important;[^}]*\}/
    );
});
