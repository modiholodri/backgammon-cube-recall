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

test('uses compact blunder info text in portrait mode', () => {
    const portraitRule = css.match(
        /@media \(orientation: portrait\) \{([\s\S]*?)\n\}/
    );

    assert.ok(portraitRule, 'portrait media rule should exist');
    assert.match(
        portraitRule[1],
        /#blunderInfo \.form-control\s*\{[^}]*font-size:\s*clamp\(0\.75rem,[^}]*\}/
    );
});

test('shows the ego-bruising color scale only while digesting in portrait mode', () => {
    const html = fs.readFileSync(path.join(__dirname, '../src/index.html'), 'utf8');
    assert.match(html, /id="portraitEgoBruisingScale"/);

    for (const label of [
        'Supernatural',
        'World Class',
        'Expert',
        'Advanced',
        'Intermediate',
        'Hobbyist',
        'Beginner',
        'Awful'
    ]) {
        assert.ok(html.includes(`>${label}</span>`), `scale should include ${label}`);
    }

    assert.match(
        css,
        /@media \(orientation: portrait\) \{[\s\S]*body\.digesting \.portrait-ego-bruising-scale\s*\{[\s\S]*display:\s*block;/
    );
    assert.match(css, /\.ego-scale-track\s*\{[^}]*linear-gradient\(/);
    assert.match(html, /class="ego-scale-label" style="[^"]*--label-color:/);
    assert.equal((html.match(/class="ego-scale-tick"/g) || []).length, 7);
    assert.match(css, /\.ego-scale-label\s*\{[^}]*rotate\(-35deg\)/);
    assert.match(css, /\.ego-scale-label\s*\{[^}]*transform-origin:\s*right top;/);
    assert.match(css, /\.ego-scale-label:last-child\s*\{[^}]*rotate\(-35deg\)/);
    assert.match(css, /\.ego-scale-label\s*\{[^}]*top:\s*0\.8rem;/);
    assert.match(css, /\.ego-scale-tick\s*\{[^}]*border-left:\s*1px solid black;/);
    assert.doesNotMatch(html, /id="statisticsSpacer"/);
    assert.doesNotMatch(css, /#statisticsSpacer/);
});
