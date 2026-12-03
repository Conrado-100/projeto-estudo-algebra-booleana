'use strict';

const assert = require('assert');
const fs = require('fs');
const vm = require('vm');

function loadBrowserScript(relativePath) {
  const source = fs.readFileSync(relativePath, 'utf8');
  const context = vm.createContext({});
  vm.runInContext(`${source}\n;globalThis.__loadedObject = typeof LogicEngine !== "undefined" ? LogicEngine : (typeof KMapEngine !== "undefined" ? KMapEngine : CourseData);`, context, { filename: relativePath });
  return context;
}

const logicContext = loadBrowserScript('js/logic-engine.js');
const logic = logicContext.__loadedObject;
const kmapContext = loadBrowserScript('js/kmap-engine.js');
const kmap = kmapContext.__loadedObject;

let passed = 0;
let failed = 0;

function test(name, action) {
  try {
    action();
    passed++;
    console.log(`PASS ${name}`);
  } catch (error) {
    failed++;
    console.error(`FAIL ${name}`);
    console.error(error.message);
  }
}

test('Parse: AND', () => {
  assert.strictEqual(logic.evaluate('A AND B', { A: 1, B: 1 }), 1);
});

test('Parse: OR', () => {
  assert.strictEqual(logic.evaluate('A OR B', { A: 0, B: 1 }), 1);
});

test('Parse: NOT', () => {
  assert.strictEqual(logic.evaluate('NOT A', { A: 1 }), 0);
});

test('Parse: XOR encadeado', () => {
  assert.strictEqual(logic.evaluate('A XOR B XOR C', { A: 1, B: 1, C: 0 }), 0);
});

test('Parse: XNOR', () => {
  assert.strictEqual(logic.evaluate('A XNOR B', { A: 1, B: 1 }), 1);
});

test('Parse: negacao entre parenteses e apostrofo', () => {
  assert.strictEqual(logic.evaluate('~(A . B)', { A: 1, B: 1 }), 0);
  assert.strictEqual(logic.evaluate("A'.B", { A: 1, B: 1 }), 0);
});

test('Parse: expressões inválidas não são executadas', () => {
  assert.strictEqual(logic.evaluate('A.Z', { A: 1 }), 0);
  assert.strictEqual(logic.evaluate('A.(B+C', { A: 1, B: 1, C: 0 }), 0);
  assert.strictEqual(logic.evaluate('globalThis.process', { A: 1 }), 0);
  assert.strictEqual(logic.evaluate('', { A: 1 }), 0);
});

test('Parse: precedência booleana', () => {
  assert.strictEqual(logic.evaluate('A + B . C', { A: 0, B: 1, C: 0 }), 0);
  assert.strictEqual(logic.evaluate('A + B . C', { A: 0, B: 1, C: 1 }), 1);
  assert.strictEqual(logic.evaluate('(A + B) . C', { A: 0, B: 1, C: 1 }), 1);
});

test('Leis booleanas equivalentes', () => {
  assert.strictEqual(logic.areEquivalent('~(A.B)', '~A+~B', ['A', 'B']), true);
  assert.strictEqual(logic.areEquivalent('~(A+B)', '~A.~B', ['A', 'B']), true);
  assert.strictEqual(logic.areEquivalent('A+(A.B)', 'A', ['A', 'B']), true);
  assert.strictEqual(logic.areEquivalent('A.(A+B)', 'A', ['A', 'B']), true);
});

test('Lei booleana: equivalencia de XOR', () => {
  assert.strictEqual(logic.areEquivalent('A XOR B', "~A.B+A.~B", ['A', 'B']), true);
});

function evaluateMinterms(numVars, activeMinterms, expression) {
  const names = numVars === 2 ? ['A', 'B'] : (numVars === 3 ? ['A', 'B', 'C'] : ['A', 'B', 'C', 'D']);
  for (let minterm = 0; minterm < Math.pow(2, numVars); minterm++) {
    const inputs = {};
    names.forEach((name, index) => {
      inputs[name] = (minterm >> (numVars - 1 - index)) & 1;
    });
    const actual = logic.evaluate(expression, inputs);
    const expected = activeMinterms.includes(minterm) ? 1 : 0;
    assert.strictEqual(actual, expected, `mintermo ${minterm} difere em ${expression}`);
  }
}

test('K-Map: casos padrão equivalentes', () => {
  const cases = [
    { vars: 2, active: [0], expression: "A'.B'" },
    { vars: 2, active: [0, 1, 2, 3] },
    { vars: 3, active: [0, 1, 2, 3] },
    { vars: 4, active: [0, 1, 4, 5] }
  ];

  cases.forEach(({ vars, active }) => {
    const cellValues = {};
    const rowCount = vars === 2 ? 2 : 2;
    const colCount = vars === 2 ? 2 : (vars === 3 ? 4 : 4);
    const structure = kmap.getMapStructure(vars);
    for (let r = 0; r < rowCount; r++) {
      for (let c = 0; c < colCount; c++) {
        const minterm = kmap.getMintermIndex(vars, r, c);
        cellValues[`${r}_${c}`] = active.includes(minterm) ? 1 : 0;
      }
    }
    const result = kmap.minimizeMap(vars, cellValues);
    evaluateMinterms(vars, active, result);
  });
});

test('K-Map: todas as funções de 2 variáveis', () => {
  for (let mask = 0; mask < 16; mask++) {
    const active = [];
    const cellValues = {};
    for (let minterm = 0; minterm < 4; minterm++) {
      if ((mask & (1 << minterm)) !== 0) active.push(minterm);
    }
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 2; c++) {
        const minterm = kmap.getMintermIndex(2, r, c);
        cellValues[`${r}_${c}`] = active.includes(minterm) ? 1 : 0;
      }
    }
    evaluateMinterms(2, active, kmap.minimizeMap(2, cellValues));
  }
});

test('K-Map: todas as funções de 3 variáveis', () => {
  for (let mask = 0; mask < 256; mask++) {
    const active = [];
    const cellValues = {};
    for (let minterm = 0; minterm < 8; minterm++) {
      if ((mask & (1 << minterm)) !== 0) active.push(minterm);
    }
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 4; c++) {
        const minterm = kmap.getMintermIndex(3, r, c);
        cellValues[`${r}_${c}`] = active.includes(minterm) ? 1 : 0;
      }
    }
    evaluateMinterms(3, active, kmap.minimizeMap(3, cellValues));
  }
});

test('Tabelas-verdade: contagem para 1 a 4 variáveis', () => {
  const cases = [
    ['A', 2],
    ['A+B', 4],
    ['A+B+C', 8],
    ['A+B+C+D', 16]
  ];
  cases.forEach(([expression, rows]) => {
    assert.strictEqual(logic.generateTruthTable(expression).length, rows);
  });
});

test('Curso: oito módulos válidos', () => {
  const context = loadBrowserScript('js/course-data.js');
  assert.strictEqual(context.__loadedObject.length, 8);
});

console.log(`\nResultado: ${passed} aprovados, ${failed} reprovados.`);
process.exitCode = failed > 0 ? 1 : 0;
