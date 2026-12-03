# BooleLab — Laboratório Interativo de Álgebra de Boole

O **BooleLab** é uma aplicação web educacional para estudar Álgebra de Boole e circuitos digitais de forma visual e interativa. Todo o projeto é estático: HTML, CSS e JavaScript, sem servidor, banco de dados ou dependências externas de execução.

**Acesso publicado no GitHub Pages:**  
https://conrado-100.github.io/projeto-estudo-algebra-booleana/

## Conteúdo da trilha

A aplicação organiza o aprendizado em oito módulos:

1. Fundamentos da Álgebra de Boole
2. Portas lógicas
3. Tabelas-verdade
4. Simplificação de expressões
5. Mapas de Karnaugh
6. Circuitos lógicos
7. Aplicação prática: reservatório de água
8. Aplicação prática: prioridade de máquinas

O progresso concluído é registrado no navegador com `localStorage`. O acompanhamento é local ao dispositivo e ao perfil do navegador.

## Laboratórios disponíveis

- **Portas lógicas:** AND, OR, NOT, NAND, NOR, XOR e XNOR.
- **Tabela-verdade:** geração automática para expressões com até quatro variáveis.
- **Simplificador:** demonstração passo a passo da simplificação `A·B + A·~B = A`.
- **Mapa de Karnaugh:** edição visual de células para duas, três ou quatro variáveis.
- **Visualizador de circuitos:** composição e avaliação visual de circuitos.
- **Reservatório de água:** simulação dos sensores e das saídas de controle `X = ~B` e `Y = A·~C`.
- **Prioridade de máquinas:** simulação de seleção das duas máquinas de maior prioridade.
- **Questões práticas:** projetos interativos com tabelas-verdade, gabaritos e feedback.

## Tecnologias

- HTML5 semântico
- CSS3 responsivo
- JavaScript moderno sem frameworks
- APIs nativas do navegador
- `localStorage` para persistência do progresso
- Google Fonts para Inter e Fira Code

## Estrutura do projeto

```text
projeto-estudo-algebra-booleana/
├── index.html                 # Interface principal
├── css/
│   ├── main.css               # Estrutura geral
│   ├── components.css         # Componentes e controles
│   └── lab.css                # Estilos dos laboratórios
├── js/
│   ├── app.js                 # Navegação e carregamento dos módulos
│   ├── course-data.js         # Conteúdo da trilha
│   ├── logic-engine.js        # Avaliação de expressões booleanas
│   ├── kmap-engine.js         # Minimização de mapas de Karnaugh
│   ├── progress.js            # Progresso armazenado no navegador
│   └── labs/                  # Implementação de cada laboratório
├── tests/
│   └── run-tests.js           # Suíte única de testes
└── package.json
```

Os scripts são carregados diretamente por `index.html`. A ordem de carregamento é importante: os motores lógicos devem ser inicializados antes dos laboratórios e do controlador principal.

## Executar localmente

Como não há processo de compilação, abra `index.html` diretamente ou utilize um servidor estático:

```powershell
cd projeto-estudo-algebra-booleana
python -m http.server 5501
```

Depois, acesse `http://localhost:5501/`.

No VS Code, a extensão **Live Server** também pode ser usada na porta configurada pelo projeto.

## Sintaxe das expressões

O construtor aceita:

- `.` ou `AND` para conjunção
- `+` ou `OR` para disjunção
- `~`, `'` ou `NOT` para complementação
- `^` ou `XOR` para diferença exclusiva
- `XNOR` para equivalência
- Parênteses para controle de precedência

Exemplos:

```text
A . B + C
A AND B
~(A + B)
A XOR B
(A ^ B) . ~C
```

## Testes

A suíte consolidada usa apenas Node.js e valida o parser lógico, as leis booleanas, as tabelas-verdade e a minimização de Karnaugh.

```powershell
npm test
```

Ela testa todas as 16 funções possíveis de mapas de duas variáveis e todas as 256 funções possíveis de mapas de três variáveis, além de casos selecionados para quatro variáveis.

## Limitações e pontos de atenção

- **Estado local:** limpar os dados do navegador apaga o progresso salvo.
- **Fontes externas:** sem conexão com o Google Fonts, o navegador usa fontes alternativas do sistema.

## Publicação no GitHub Pages

O endereço publicado é derivado do usuário e do repositório:

```text
https://conrado-100.github.io/projeto-estudo-algebra-booleana/
```

Para publicar atualizações, confirme que a página está usando a raiz do branch no GitHub Pages: **Settings → Pages → Deploy from a branch**, selecionando o branch e a raiz `/`.
