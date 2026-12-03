/**
 * Motor de Avaliação Lógica e Validação Matemática
 */
const LogicEngine = {
  // Avalia uma expressão booleana dadas as variáveis em um objeto (ex: {A: 1, B: 0})
  evaluate(expression, inputs) {
    try {
      return this._parseExpression(expression, inputs) ? 1 : 0;
    } catch (e) {
      console.error("Erro ao avaliar expressão:", expression, e);
      return 0;
    }
  },

  _parseExpression(expression, inputs) {
    const source = expression == null ? '' : String(expression).trim();
    let position = 0;

    const skipSpaces = () => {
      while (position < source.length && /\s/.test(source[position])) position++;
    };

    const readKeyword = () => {
      skipSpaces();
      const remaining = source.slice(position);
      const operators = ['XNOR', 'XOR', 'AND', 'NOT', 'OR'];
      for (const operator of operators) {
        if (remaining.toUpperCase().startsWith(operator)) {
          return remaining.slice(0, operator.length);
        }
      }
      if (/^[A-Za-z]/.test(remaining)) return remaining[0];
      return null;
    };

    const parsePrimary = () => {
      skipSpaces();
      if (source[position] === '(') {
        position++;
        const value = parseOr();
        skipSpaces();
        if (source[position] !== ')') throw new Error('Parêntese fechado ausente.');
        position++;
        return value;
      }
      if (source[position] === '~' || source[position] === '!') {
        position++;
        return !parsePrimary();
      }

      const barredVariables = {
        'Ā': 'A',
        'B̄': 'B',
        'C̄': 'C',
        'D̄': 'D'
      };
      const barredName = Object.keys(barredVariables).find(symbol =>
        source.startsWith(symbol, position)
      );
      if (barredName) {
        position += barredName.length;
        const name = barredVariables[barredName];
        if (!Object.prototype.hasOwnProperty.call(inputs, name)) {
          throw new Error(`Variável "${name}" não foi definida.`);
        }
        let value = inputs[name] ? false : true;
        while (position < source.length) {
          const nextBar = Object.keys(barredVariables).find(symbol =>
            source.startsWith(symbol, position)
          );
          if (nextBar) {
            position += nextBar.length;
            const nextName = barredVariables[nextBar];
            if (!Object.prototype.hasOwnProperty.call(inputs, nextName)) {
              throw new Error(`Variável "${nextName}" não foi definida.`);
            }
            value = value && (inputs[nextName] ? false : true);
          } else if (/^[A-D]$/.test(source[position] || '')) {
            const nextName = source[position];
            position++;
            if (!Object.prototype.hasOwnProperty.call(inputs, nextName)) {
              throw new Error(`Variável "${nextName}" não foi definida.`);
            }
            value = value && (inputs[nextName] ? true : false);
          } else {
            break;
          }
        }
        return value;
      }

      const keyword = readKeyword();
      if (keyword) {
        const upper = keyword.toUpperCase();
        if (upper === 'NOT') {
          position += keyword.length;
          return !parsePrimary();
        }
        if (['AND', 'OR', 'XOR', 'XNOR'].includes(upper)) {
          throw new Error(`Operador "${keyword}" encontrado fora de uma expressão.`);
        }
        if (!/^[A-Z]$/.test(upper)) throw new Error('Variável inválida.');
        position += keyword.length;
        const name = keyword.toUpperCase();
        if (!Object.prototype.hasOwnProperty.call(inputs, name)) {
          throw new Error(`Variável "${name}" não foi definida.`);
        }
        let value = inputs[name] ? 1 : 0;
        if (source[position] === "'") {
          position++;
          value = value ? 0 : 1;
        }
        let result = value === 1;
        while (/^[A-D]$/.test(source[position] || '') ||
               Object.keys(barredVariables).some(symbol => source.startsWith(symbol, position))) {
          const nextBar = Object.keys(barredVariables).find(symbol =>
            source.startsWith(symbol, position)
          );
          if (nextBar) {
            position += nextBar.length;
            const nextName = barredVariables[nextBar];
            if (!Object.prototype.hasOwnProperty.call(inputs, nextName)) {
              throw new Error(`Variável "${nextName}" não foi definida.`);
            }
            result = result && (inputs[nextName] ? false : true);
          } else {
            const nextName = source[position];
            position++;
            if (!Object.prototype.hasOwnProperty.call(inputs, nextName)) {
              throw new Error(`Variável "${nextName}" não foi definida.`);
            }
            result = result && (inputs[nextName] ? true : false);
          }
        }
        return result;
      }

      if (/^[01]$/.test(source[position] || '')) {
        const value = source[position] === '1';
        position++;
        return value;
      }
      throw new Error(`Símbolo inválido na posição ${position}.`);
    };

    const parseAnd = () => {
      let value = parsePrimary();
      while (true) {
        skipSpaces();
        if (source[position] === '.') {
          position++;
          const right = parsePrimary();
          value = value && right;
        } else if (source.slice(position, position + 3).toUpperCase() === 'AND') {
          position += 3;
          const right = parsePrimary();
          value = value && right;
        } else {
          break;
        }
      }
      return value;
    };

    const parseXor = () => {
      let value = parseAnd();
      while (true) {
        skipSpaces();
        if (source[position] === '^') {
          position++;
          value = value !== parseAnd();
        } else if (source.slice(position, position + 3).toUpperCase() === 'XOR') {
          position += 3;
          value = value !== parseAnd();
        } else if (source.slice(position, position + 4).toUpperCase() === 'XNOR') {
          position += 4;
          value = value === parseAnd();
        } else {
          break;
        }
      }
      return value;
    };

    const parseOr = () => {
      let value = parseXor();
      while (true) {
        skipSpaces();
        if (source[position] === '+') {
          position++;
          const right = parseXor();
          value = value || right;
        } else if (source.slice(position, position + 2).toUpperCase() === 'OR') {
          position += 2;
          const right = parseXor();
          value = value || right;
        } else {
          break;
        }
      }
      return value;
    };

    if (!source) throw new Error('Expressão vazia.');
    const result = parseOr();
    skipSpaces();
    if (position !== source.length) throw new Error(`Texto inesperado em "${source.slice(position)}".`);
    return result;
  },

  // Extrai as variáveis únicas de uma expressão booleana (letras maiúsculas A-Z)
  extractVariables(expression) {
    const matches = expression.match(/\b[A-Z]\b/g);
    if (!matches) return [];
    // Remove duplicatas e ordena alfabeticamente
    return [...new Set(matches)].sort();
  },

  // Alias para manter compatibilidade com chamadores que usam evaluateExpr
  evaluateExpr(expression, inputs) {
    return this.evaluate(expression, inputs);
  },

  // Verifica se duas expressões são matematicamente equivalentes
  areEquivalent(expr1, expr2, variables) {
    const table1 = this._generateTruthTableRaw(variables, (inputs) => this.evaluate(expr1, inputs));
    const table2 = this._generateTruthTableRaw(variables, (inputs) => this.evaluate(expr2, inputs));

    return table1.every((row, idx) => row.output === table2[idx].output);
  },

  // Geração interna de tabela-verdade (assinatura original: array + callback)
  // Usada por areEquivalent para não quebrar a lógica existente.
  _generateTruthTableRaw(variables, evalFn) {
    const numVars = variables.length;
    const rowsCount = Math.pow(2, numVars);
    const table = [];

    for (let i = 0; i < rowsCount; i++) {
      const inputs = {};
      for (let j = 0; j < numVars; j++) {
        const bit = (i >> (numVars - 1 - j)) & 1;
        inputs[variables[j]] = bit;
      }
      const output = evalFn(inputs);
      table.push({ inputs, output });
    }
    return table;
  },

  // Gera tabela-verdade aceitando:
  //   - (expressionString)            → retorna [{inputs, result}] (usado por truth-builder.js)
  //   - (variables[], evalFn)         → retorna [{inputs, output}] (assinatura legada)
  generateTruthTable(variablesOrExpr, evalFn) {
    // Chamada com string: nova interface usada pelo truth-builder.js
    if (typeof variablesOrExpr === 'string') {
      const expression = variablesOrExpr;
      const variables = this.extractVariables(expression);
      const numVars = variables.length;
      const rowsCount = Math.pow(2, numVars);
      const table = [];

      for (let i = 0; i < rowsCount; i++) {
        const inputs = {};
        for (let j = 0; j < numVars; j++) {
          const bit = (i >> (numVars - 1 - j)) & 1;
          inputs[variables[j]] = bit;
        }
        const result = this.evaluate(expression, inputs);
        table.push({ inputs, result });
      }
      return table;
    }

    // Chamada legada com array + callback (mantém compatibilidade com areEquivalent
    // e qualquer outro código que use a assinatura original)
    return this._generateTruthTableRaw(variablesOrExpr, evalFn);
  }
};
// Adicionar ao final do ficheiro js/logic-engine.js:

/**
 * Autoteste de Validação Matemática e Integridade Lógica
 */
LogicEngine.runSelfTest = function() {
  console.log("⚡ Executando bateria de autotestes lógicos...");
  
  // Teste 1: Validação de Tabela-Verdade AND
  const andValid = this.evaluate("A . B", {A: 1, B: 1}) === 1 && this.evaluate("A . B", {A: 1, B: 0}) === 0;
  
  // Teste 2: Validação da 1ª Lei de De Morgan ~(A . B) == ~A + ~B
  const deMorganValid = this.areEquivalent("~(A . B)", "~A + ~B", ['A', 'B']);

  // Teste 3: Validação da Absorção A + A.B == A
  const absorptionValid = this.areEquivalent("A + A . B", "A", ['A', 'B']);

  if (andValid && deMorganValid && absorptionValid) {
    console.log("✅ Todos os testes matemáticos foram concluídos com 100% de exatidão!");
  } else {
    console.error("❌ Falha na validação dos testes lógicos!");
  }
};

// Executar verificação na inicialização
LogicEngine.runSelfTest();