> [!definicao]
>
> **Análise estática** é examinar um programa **sem executá-lo**. Uma ferramenta lê os arquivos, entende a estrutura e compara com uma lista de padrões que costumam dar problema. "Estática" quer dizer isto: o programa está parado.

> [!analogia] O carro no elevador
>
> O carro chega à oficina e sobe no elevador, com o **motor desligado**. O mecânico anda por baixo com uma lanterna: mangueira ressecada, parafuso faltando, pneu careca. Nada disso precisou de uma volta no quarteirão. Mas há um barulho que só aparece a 80 por hora, e esse ele **não vai ouvir** com o carro parado.

```animacao
carro-no-elevador-sonar
```

## Parado ou andando

| | Análise estática | Teste, ou análise dinâmica |
| --- | --- | --- |
| O programa roda? | Não | Sim |
| O que olha | Todos os caminhos escritos | Só os caminhos executados |
| Acha bem | Variável esquecida, condição sempre verdadeira, senha no código | Conta errada, tela quebrada, lentidão |
| Não enxerga | Se o resultado está certo | O que nenhum teste visitou |

As duas se completam. Uma não substitui a outra.

## Como um programa lê outro

Para a ferramenta, o código não é um texto. Ela o transforma em uma **árvore**, em que cada pedaço tem um nome:

```arvore
atribuição
├── total (o alvo)
└── multiplicação (o valor)
    ├── preco (lado esquerdo)
    └── 2 (lado direito)
```

Com a árvore pronta, uma regra vira uma pergunta: "existe alguma comparação com a **mesma coisa** dos dois lados?".

## Faça um analisador em 15 linhas

Este arquivo tem dois defeitos. Procure antes de seguir:

```js ordem.js
export function podeEntregar(ordem) {
  if (ordem.paga === ordem.paga) {
    return true
  }
  return false
}

export function desconto(cliente) {
  if (cliente.antigo = true) {
    return 0.1
  }
  return 0
}
```

E este é o nosso inspetor. O `acorn` faz a árvore, e nós fazemos duas perguntas:

```js inspetor.mjs
import { readFileSync } from 'node:fs'
import { parse } from 'acorn'
import { simple } from 'acorn-walk'

const arquivo = process.argv[2]
const codigo = readFileSync(arquivo, 'utf8')
const arvore = parse(codigo, { sourceType: 'module', ecmaVersion: 'latest', locations: true })
const avisa = (no, texto) => console.log(`${arquivo}:${no.loc.start.line}  ${texto}`)
const texto = (no) => codigo.slice(no.start, no.end)

simple(arvore, {
  BinaryExpression(no) {
    if (texto(no.left) === texto(no.right)) avisa(no, 'os dois lados são iguais')
  },
  IfStatement(no) {
    if (no.test.type === 'AssignmentExpression') avisa(no, 'atribuição dentro do if')
  },
})
```

```bash
npm install acorn acorn-walk
node inspetor.mjs ordem.js
```

```text saída
ordem.js:2  os dois lados são iguais
ordem.js:9  atribuição dentro do if
```

Ele achou os dois sem chamar nenhuma função. Um `=` no lugar de `===` faz **todo** cliente virar antigo, e um teste só com clientes antigos passaria sem reclamar.

O SonarQube faz o mesmo, com milhares de perguntas e dezenas de linguagens.

## Os três erros de um inspetor

| Nome | O que é | Na oficina |
| --- | --- | --- |
| **Falso positivo** | Avisa, mas não há problema | "Está vazando!" Era água da chuva |
| **Falso negativo** | Há problema, e ele não avisa | A trinca estava atrás da roda |
| **Verdadeiro positivo** | Avisa, e há problema | O pneu estava mesmo careca |

Toda ferramenta erra dos dois jeitos. Por isso a decisão final continua sendo de uma pessoa.

> [!nao] Você já usa análise estática
>
> O risco vermelho embaixo de uma variável no editor é análise estática. O compilador do TypeScript e o [linter](/conceitos/linters-e-formatters) também fazem. A novidade do SonarQube é guardar o histórico, somar tudo e barrar a entrega.

> [!atencao] Motor desligado
>
> Ler o código parado acha mangueira ressecada em todo canto do carro. Não acha o barulho da estrada. Para esse existe o teste.
