const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { parseCubeDecision } = require('../src/ExtractBlunders');
const { findBestMove } = require('../src/DigestBlunders');

const blunderContext = vm.createContext({
    document: {
        getElementById: (id) => id === 'acceptedLostEquity'
            ? { value: '0.030' }
            : id === 'doubtfulLostEquity'
                ? { value: '0.030' }
                : id === 'veryBadLostEquity'
                    ? { value: '0.120' }
                    : null
    },
    blunderStore: {
        updateBlunder: () => Promise.resolve(),
        updateLevelStats: () => {}
    },
    module: { exports: {} }
});
const moveSource = fs.readFileSync(path.join(__dirname, '../src/Move.js'), 'utf8');
const blunderSource = fs.readFileSync(path.join(__dirname, '../src/Blunder.js'), 'utf8');
vm.runInContext(
    `${moveSource}\n${blunderSource}\nglobalThis.moveToTable = moveToTable;\nglobalThis.formatCubeNotation = formatCubeNotation;\nglobalThis.splitCubeNotation = splitCubeNotation;`,
    blunderContext
);
const Blunder = blunderContext.module.exports;
const moveToTable = blunderContext.moveToTable;
const formatCubeNotation = blunderContext.formatCubeNotation;
const splitCubeNotation = blunderContext.splitCubeNotation;
const cubeActionColor = blunderContext.cubeActionColor;

function cubeLines({ probs, rows, properAction }) {
    return [
        '<table class="cubedecision">',
        `<tr><td>&nbsp;</td><td colspan="3" class="cubeprobs"> ${probs}</td></tr>`,
        '<tr><td colspan="4">Cubeful equities:</td></tr>',
        ...rows,
        '<tr><td colspan="2">Proper cube action:</td><td colspan="2" class="cubeaction">' + properAction + '</td></tr>',
        '</table>'
    ];
}

test('extracts cube probabilities, equities, proper action, and lost equity', () => {
    const lines = cubeLines({
        probs: '67.0 20.3 0.8 - 33.0 6.6 0.2',
        rows: [
            '<tr><td>1.</td><td>Double, take</td><td class="cubeequity">+0.753</td><td>&nbsp;</td></tr>',
            '<tr><td>2.</td><td>Double, pass</td><td class="cubeequity">+1.000</td><td>+0.247</td></tr>',
            '<tr><td>3.</td><td>No double</td><td class="cubeequity">+0.697</td><td>-0.056</td></tr>'
        ],
        properAction: 'Double, take'
    });

    const decision = parseCubeDecision(lines);

    assert.equal(decision.properCubeAction, 'Double, take');
    assert.equal(decision.correctNotation, 'Double, Take');
    assert.equal(decision.chances, '67.0 20.3 0.8 - 33.0 6.6 0.2');
    assert.deepEqual(decision.moves.map((move) => ({
        notation: move.notation,
        chances: move.chances,
        equity: move.equity,
        lostEquity: move.lostEquity,
        lostEquityValue: move.lostEquityValue
    })), [
        { notation: 'No Double', chances: '67.0 20.3 0.8 - 33.0 6.6 0.2', equity: '+0.697', lostEquity: '(-0.056)', lostEquityValue: 0.056 },
        { notation: 'Double, Take', chances: '67.0 20.3 0.8 - 33.0 6.6 0.2', equity: '+0.753', lostEquity: '(0.000)', lostEquityValue: 0 },
        { notation: 'Double, Pass', chances: '67.0 20.3 0.8 - 33.0 6.6 0.2', equity: '+1.000', lostEquity: '(+0.247)', lostEquityValue: 0.247 },
        { notation: 'Too Good to Double', chances: '67.0 20.3 0.8 - 33.0 6.6 0.2', equity: '+0.697', lostEquity: '(0.000)', lostEquityValue: 0 }
    ]);
});

test('gives synthetic Too Good to Double zero lost equity', () => {
    const decision = parseCubeDecision(cubeLines({
        probs: '67.0 20.3 0.8 - 33.0 6.6 0.2',
        rows: [
            '<tr><td>1.</td><td>Double, take</td><td class="cubeequity">+0.753</td><td>&nbsp;</td></tr>',
            '<tr><td>2.</td><td>Double, pass</td><td class="cubeequity">+1.000</td><td>+0.247</td></tr>',
            '<tr><td>3.</td><td>No double</td><td class="cubeequity">+0.697</td><td>-0.056</td></tr>'
        ],
        properAction: 'Too good to double'
    }));

    const noDouble = decision.moves.find((move) => move.notation === 'No Double');
    const tooGood = decision.moves.find((move) => move.notation === 'Too Good to Double');

    assert.equal(decision.correctNotation, 'Too Good to Double');
    assert.equal(tooGood.lostEquity, '(0.000)');
    assert.equal(tooGood.lostEquityValue, 0);
});

test('finds the best move without an isCorrect flag', () => {
    const moves = [
        { notation: 'No Double', lostEquityValue: 0.056 },
        { notation: 'Double, Take', lostEquityValue: 0 },
        { notation: 'Double, Pass', lostEquityValue: 0.247 }
    ];

    assert.equal(findBestMove(moves, 'Double, Take').notation, 'Double, Take');
    assert.equal(findBestMove(moves).notation, 'Double, Take');
});

test('scores cube answers against the proper cube action, not lost equity', async () => {
    const correctAnswer = new Blunder({
        level: 1,
        properCubeAction: 'Double, take (38.8%)'
    });
    const incorrectAnswer = new Blunder({
        level: 1,
        properCubeAction: 'Double, take (38.8%)'
    });
    correctAnswer.showStatistics = () => {};
    incorrectAnswer.showStatistics = () => {};

    correctAnswer.updateStatistics({ notation: 'Double, Take', lostEquityValue: 0.5 });
    incorrectAnswer.updateStatistics({ notation: 'No Double', lostEquityValue: 0 });
    await new Promise((resolve) => setImmediate(resolve));

    assert.equal(correctAnswer.level, 2);
    assert.equal(incorrectAnswer.level, 0);
});

test('accepts Too Good to Double as correct despite trailing proper-action text', async () => {
    const tooGoodAnswer = new Blunder({
        level: 1,
        properCubeAction: 'Too good to double, pass (34.7%)',
        correctNotation: 'Too Good to Double'
    });
    tooGoodAnswer.showStatistics = () => {};

    tooGoodAnswer.updateStatistics({ notation: 'Too Good to Double', lostEquityValue: 0 });
    await new Promise((resolve) => setImmediate(resolve));

    assert.equal(tooGoodAnswer.level, 2);
    assert.equal(cubeActionColor('Too Good to Double', 'Too good to double, pass (34.7%)', 0), 'lime');
});

test('uses proper cube action as the only cube question differentiator', async () => {
    const contradictoryMove = new Blunder({
        type: 'cube',
        level: 1,
        properCubeAction: null
    });
    contradictoryMove.showStatistics = () => {};

    contradictoryMove.updateStatistics({ notation: 'Some Move', lostEquityValue: 0.031 });
    await new Promise((resolve) => setImmediate(resolve));

    assert.equal(contradictoryMove.level, 0);
});

test('preserves redouble action text and recognizes no-redouble and too-good variants', () => {
    const noRedouble = parseCubeDecision(cubeLines({
        probs: '33.7 4.9 0.0 - 66.3 14.8 0.3',
        rows: [
            '<tr><td>1.</td><td>No double</td><td class="cubeequity">-0.320</td><td>&nbsp;</td></tr>',
            '<tr><td>2.</td><td>Double, pass</td><td class="cubeequity">+1.000</td><td>+1.320</td></tr>',
            '<tr><td>3.</td><td>Double, take</td><td class="cubeequity">-1.157</td><td>-0.837</td></tr>'
        ],
        properAction: 'No redouble, take (38.8%)'
    }));

    assert.equal(noRedouble.properCubeAction, 'No redouble, take (38.8%)');
    assert.equal(noRedouble.correctNotation, 'No Redouble, Take');
    assert.equal(noRedouble.actionClass, 'no-double');
    assert.equal(noRedouble.chances, '33.7 4.9 0.0 - 66.3 14.8 0.3');
    assert.ok(noRedouble.moves.some((move) => move.notation === 'No Redouble, Take'));
    assert.equal(noRedouble.moves.some((move) => Object.prototype.hasOwnProperty.call(move, 'isCorrect')), false);

    const tooGood = parseCubeDecision(cubeLines({
        probs: '81.4 44.0 1.1 - 18.6 2.1 0.0',
        rows: [
            '<tr><td>1.</td><td>No double</td><td class="cubeequity">+1.274</td><td>&nbsp;</td></tr>',
            '<tr><td>2.</td><td>Double, take</td><td class="cubeequity">+1.791</td><td>+0.517</td></tr>',
            '<tr><td>3.</td><td>Double, pass</td><td class="cubeequity">+1.000</td><td>-0.274</td></tr>'
        ],
        properAction: 'Too good to redouble, pass (34.7%)'
    }));

    assert.equal(tooGood.properCubeAction, 'Too good to redouble, pass (34.7%)');
    assert.equal(tooGood.correctNotation, 'Too Good to Redouble, Pass');
    assert.ok(tooGood.moves.some((move) => move.notation === 'Too Good to Redouble, Pass'));
    assert.equal(tooGood.moves.some((move) => Object.prototype.hasOwnProperty.call(move, 'isCorrect')), false);
});

test('adds a short line break to long cube action labels', () => {
    assert.equal(
        formatCubeNotation('Too Good to Double'),
        'Too Good<br>to Double'
    );
    assert.equal(
        formatCubeNotation('Too Good to Redouble, Pass'),
        'Too Good to<br>Redouble,<br>Pass'
    );
    assert.deepEqual(
        Array.from(splitCubeNotation('Too Good to Double')),
        ['Too Good ', 'to Double']
    );
    assert.deepEqual(
        Array.from(splitCubeNotation('Too Good to Redouble, Pass')),
        ['Too Good ', 'to Redouble, Pass']
    );
});

test('formats cube blunder details with proper action and all probabilities', () => {
    const cubeMove = {
        notation: 'Double, Take',
        chances: '67.0 20.3 0.8 - 33.0 6.6 0.2',
        equity: '+0.753',
        lostEquity: '(0.000)',
        lostEquityValue: 0
    };

    const table = moveToTable(cubeMove, 'Double, take');

    assert.match(table, /\*\*Double,<br>take\*\*/);
    assert.doesNotMatch(table, /Proper cube action/);
    assert.match(table, /\| \| \| \|\n\|:-:\|:-:\|:-:\|\n\|/);
    assert.doesNotMatch(table, /\|Equity\|Cube decision\|Lost equity\|/);
    assert.match(table, /67\.0/);
    assert.match(table, /20\.3/);
    assert.match(table, /0\.8/);
    assert.match(table, /33\.0/);
    assert.match(table, /6\.6/);
    assert.match(table, /0\.2/);
});

test('colors cube answer options according to absolute lost equity', () => {
    assert.match(cubeActionColor('Too Good to Double', 'Double, take (38.8%)', 0.056), /^hsl\(/);
    assert.equal(cubeActionColor('Double, Take', 'Double, take (38.8%)', 0), 'lime');
    assert.equal(cubeActionColor('Too Good to Double', 'Too good to double (38.8%)', 0), 'lime');
    assert.match(cubeActionColor('No Double', 'No double, take (38.8%)', -0.020), /^hsl\(/);
    assert.equal(cubeActionColor('Double, Pass', 'Double, take (38.8%)', 0.247), 'magenta');

    const wrongTooGoodTable = moveToTable({
        notation: 'Too Good to Double',
        chances: '67.0 20.3 0.8 - 33.0 6.6 0.2',
        equity: '+0.697',
        lostEquity: '(+0.056)',
        lostEquityValue: 0.056
    }, 'Double, take');

    assert.match(wrongTooGoodTable, /<span style="color: hsl\([^"]+\)">Too Good<br>to Double<\/span>/);

    const correctNoDoubleTable = moveToTable({
        notation: 'No Double',
        chances: '67.0 20.3 0.8 - 33.0 6.6 0.2',
        equity: '+0.697',
        lostEquity: '(0.000)',
        lostEquityValue: 0
    }, 'No double, take (38.8%)');

    assert.match(correctNoDoubleTable, /<span style="color: lime">No Double<\/span>/);
});
