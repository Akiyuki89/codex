> [!definicao]
>
> **Cobertura** é a parte do código que os testes **executaram**. A de **linhas** pergunta se a linha rodou. A de **condições** pergunta se cada `if` foi testado dos **dois lados**. O número que aparece no painel mistura as duas.

> [!analogia] Passou pela rua, olhou as esquinas?
>
> O instrutor percorreu **todas as ruas** do bairro com o aluno. Na primeira esquina, viraram à direita, e em todas as outras também. Linhas: 100%. Só que ninguém nunca virou **à esquerda**, e é ali que o aluno bate. Contar ruas não conta **escolhas**.

```animacao
ruas-e-esquinas-sonar
```

## Uma linha, dois caminhos

```js src/frete.js
export function frete(distancia, vip) {
  const base = distancia > 10 ? 50 : 20
  return vip ? 0 : base
}
```

```js frete.test.js
import test from 'node:test'
import assert from 'node:assert/strict'
import { frete } from './src/frete.js'

test('perto, cliente comum', () => assert.equal(frete(3, false), 20))
```

O Node mede a cobertura e grava no formato **LCOV**, que o SonarQube lê:

```bash
node --test --experimental-test-coverage \
  --test-coverage-exclude='*.test.js' \
  --test-reporter=lcov --test-reporter-destination=lcov.info
```

```text o que o servidor calculou
line_coverage = 100.0
branch_coverage = 50.0
coverage = 75.0
lines_to_cover = 4
uncovered_lines = 0
conditions_to_cover = 4
uncovered_conditions = 2
```

Um teste só passou por todas as linhas. Metade das escolhas ficou sem visita.

## A conta

```text cobertura
(condições cobertas + linhas cobertas)
--------------------------------------
(total de condições + total de linhas)
```

Por isso o número do SonarQube costuma ser **diferente** do que a ferramenta de testes mostra no terminal. Não é erro: são contas diferentes.

## Feche os caminhos que faltam

```js frete.test.js
import test from 'node:test'
import assert from 'node:assert/strict'
import { frete } from './src/frete.js'

test('perto, cliente comum', () => assert.equal(frete(3, false), 20))
test('longe, cliente comum', () => assert.equal(frete(30, false), 50))
test('vip não paga', () => assert.equal(frete(30, true), 0))
```

```text depois
line_coverage = 100.0
branch_coverage = 100.0
coverage = 100.0
```

## Coberto não é conferido

Este teste dá 100% e não serve para nada:

```js
test('inútil', () => { frete(3, false); frete(30, false); frete(30, true) })
```

Ele executa tudo e **não confere** nenhum resultado. A cobertura mostra com certeza o que **não** foi testado. Sobre o resto, ela só diz "alguém passou por aqui".

```ramos
Onde vale escrever o próximo teste?
Regra de dinheiro, prazo ou permissão, sem cobertura -> Aqui, primeiro
if com um lado só percorrido -> Aqui também
Função que só repassa um valor -> Pode esperar
Arquivo gerado por ferramenta -> Tire da conta
```

> [!nao] Os 80%
>
> A condição padrão pede 80% de cobertura no código **novo**. É um bom ponto de partida, e não uma lei. Uma regra de cálculo merece 100%. Uma tela de apresentação pode viver com menos.

> [!atencao] Ruas e esquinas
>
> Passar por toda rua é fácil. O acidente mora na esquina em que ninguém virou. Olhe as condições, e confira o resultado.
