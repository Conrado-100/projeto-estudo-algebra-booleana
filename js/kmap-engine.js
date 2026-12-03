/**
 * Motor de Minimização do Mapa de Karnaugh
 * Totalmente Sincronizado com a Notação Acadêmica do Professor:
 * - 4 Variáveis:
 *   • Linhas:  A (linhas 2 e 3) e C (linhas 1 e 2)
 *   • Colunas: B (colunas 2 e 3) e D (colunas 1 e 2)
 * - 3 Variáveis: Linhas (A) e Colunas (B, C)
 * - 2 Variáveis: Linhas (A) e Colunas (B)
 */
const KMapEngine = {
  getMapStructure(numVars) {
    if (numVars === 2) {
      return { rowLabels: ['0', '1'], colLabels: ['0', '1'] };
    } else if (numVars === 3) {
      return { rowLabels: ['0', '1'], colLabels: ['00', '01', '11', '10'] };
    } else {
      return {
        rowLabels: ['00', '01', '11', '10'],
        colLabels: ['00', '01', '11', '10']
      };
    }
  },

  /**
   * Converte a coordenada da célula (rIdx, cIdx) no valor binário exato ABCD (0 a 15)
   */
  getMintermIndex(numVars, rIdx, cIdx) {
    if (numVars === 2) {
      const a = rIdx === 1 ? 1 : 0;
      const b = cIdx === 1 ? 1 : 0;
      return (a << 1) | b; // String binária: AB
    } else if (numVars === 3) {
      const a = rIdx === 1 ? 1 : 0;
      const b = (cIdx === 2 || cIdx === 3) ? 1 : 0;
      const c = (cIdx === 1 || cIdx === 2) ? 1 : 0;
      return (a << 2) | (b << 1) | c; // String binária: ABC
    } else {
      // 4 Variáveis: A (rIdx 2,3), B (cIdx 2,3), C (rIdx 1,2), D (cIdx 1,2)
      const a = (rIdx === 2 || rIdx === 3) ? 1 : 0;
      const b = (cIdx === 2 || cIdx === 3) ? 1 : 0;
      const c = (rIdx === 1 || rIdx === 2) ? 1 : 0;
      const d = (cIdx === 1 || cIdx === 2) ? 1 : 0;
      return (a << 3) | (b << 2) | (c << 1) | d; // String binária: ABCD
    }
  },

  /**
   * Executa a minimização lógica retornando a expressão simplificada
   */
  minimizeMap(numVars, cellValues) {
    const activeMinterms = [];
    const totalCells = Math.pow(2, numVars);

    Object.keys(cellValues).forEach(key => {
      if (cellValues[key] === 1) {
        const [rIdx, cIdx] = key.split('_').map(Number);
        const mIdx = this.getMintermIndex(numVars, rIdx, cIdx);
        if (!activeMinterms.includes(mIdx)) {
          activeMinterms.push(mIdx);
        }
      }
    });

    if (activeMinterms.length === 0) return "0";
    if (activeMinterms.length === totalCells) return "1";

    return this.quineMcCluskey(numVars, activeMinterms);
  },

  /**
   * Algoritmo de Quine-McCluskey para redução exata das expressões booleanas
   */
  quineMcCluskey(numVars, minterms) {
    const varNames = numVars === 2 ? ['A', 'B'] : (numVars === 3 ? ['A', 'B', 'C'] : ['A', 'B', 'C', 'D']);
    let terms = minterms.map(m => m.toString(2).padStart(numVars, '0'));
    const primeImplicants = new Set();

    while (terms.length > 0) {
      const nextTerms = new Set();
      const used = new Set();

      for (let i = 0; i < terms.length; i++) {
        for (let j = i + 1; j < terms.length; j++) {
          let diffCount = 0;
          let diffIndex = -1;
          for (let k = 0; k < numVars; k++) {
            if (terms[i][k] !== terms[j][k]) {
              diffCount++;
              diffIndex = k;
            }
          }
          if (diffCount === 1) {
            nextTerms.add(terms[i].substring(0, diffIndex) + '-' + terms[i].substring(diffIndex + 1));
            used.add(i);
            used.add(j);
          }
        }
      }

      terms.forEach((term, index) => {
        if (!used.has(index)) primeImplicants.add(term);
      });
      terms = [...nextTerms];
    }

    const implicants = [...primeImplicants].map(pattern => {
      const covered = new Set();
      for (let minterm = 0; minterm < Math.pow(2, numVars); minterm++) {
        const binary = minterm.toString(2).padStart(numVars, '0');
        if ([...pattern].every((bit, index) => bit === '-' || bit === binary[index])) {
          if (minterms.includes(minterm)) covered.add(minterm);
        }
      }
      return { pattern, covered };
    }).filter(implicant => implicant.covered.size > 0);

    let best = null;
    for (let mask = 0; mask < Math.pow(2, implicants.length); mask++) {
      const chosen = [];
      const coverage = new Set();
      let literals = 0;

      for (let i = 0; i < implicants.length; i++) {
        if ((mask & (1 << i)) !== 0) {
          chosen.push(implicants[i]);
          implicants[i].covered.forEach(minterm => coverage.add(minterm));
          literals += [...implicants[i].pattern].filter(bit => bit !== '-').length;
        }
      }

      if (![...minterms].every(minterm => coverage.has(minterm))) continue;
      if (!best ||
          chosen.length < best.chosen.length ||
          (chosen.length === best.chosen.length && literals < best.literals)) {
        best = { chosen, literals };
      }
    }

    if (!best) return minterms.join(' + ');

    const formattedTerms = best.chosen.map(implicant => {
      let expression = '';
      for (let i = 0; i < numVars; i++) {
        if (implicant.pattern[i] === '1') {
          expression += varNames[i];
        } else if (implicant.pattern[i] === '0') {
          const barred = {
            A: 'Ā',
            B: 'B̄',
            C: 'C̄',
            D: 'D̄'
          };
          expression += barred[varNames[i]];
        }
      }
      return expression || '1';
    });

    return formattedTerms.join(' + ');
  }
};