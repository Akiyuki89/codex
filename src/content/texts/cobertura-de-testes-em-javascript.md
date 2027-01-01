> [!definicao]
>
> A **cobertura** mede **por onde os testes passaram**: quais linhas, funções e ramos (`if`, `?:`) foram executados. O que ficou de fora **com certeza** não foi testado.

> [!analogia] A lanterna no porão
>
> A cobertura mostra por onde você **andou com a lanterna**. Onde não andou, não sabe o que há. Mas ter passado por um canto não quer dizer que você **olhou**: pode ter atravessado falando ao telefone.

```animacao
lanterna-no-porao-js
```

## Ver o relatório

```js frete.js
export function frete(total, cidade) {
  if (total >= 100) return 0
  if (cidade === 'Recife') return 8
  return 20
}

export function prazo(cidade) {
  return cidade === 'Recife' ? 1 : 5
}
```

```js frete.test.js
import { expect, test } from 'vitest'
import { frete } from './frete.js'

test('grátis a partir de 100', () => expect(frete(100, 'Olinda')).toBe(0))
test('Recife paga 8', () => expect(frete(50, 'Recife')).toBe(8))
```

```text npx vitest run --coverage
----------|---------|----------|---------|---------|-------------------
File      | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
----------|---------|----------|---------|---------|-------------------
All files |   66.66 |       50 |      50 |      50 |                   
 frete.js |   66.66 |       50 |      50 |      50 | 4-8               
----------|---------|----------|---------|---------|-------------------
```

A coluna **Uncovered** aponta onde olhar: o frete de 20 e a função `prazo` inteira.

## Os quatro números

| Coluna | Pergunta |
| --- | --- |
| *Lines* | A linha rodou? |
| *Statements* | Cada instrução rodou? |
| *Functions* | A função foi chamada? |
| *Branch* | O `if` foi testado **dos dois lados**? |

O de ramos é o mais exigente e o mais útil.

## Cem por cento e errado

```js mentira.test.js
import { expect, test } from 'vitest'
const dobro = (n) => n + 2      // defeito!

test('cobre tudo, não confere nada', () => {
  dobro(5)
  expect(dobro(2)).toBe(4)
})
```

```text npx vitest run
 ✓ mentira.test.js > cobre tudo, não confere nada

 Test Files  1 passed (1)
      Tests  1 passed (1)
```

Cobertura total, teste verde e uma conta errada: `2 + 2` e `2 × 2` dão o mesmo.

## Que número pedir?

Não há um certo. Perseguir 100% leva a testes de enfeite. Um caminho que funciona: **não deixar cair**, e exigir bastante nas pastas das regras de negócio.

```js
// vitest.config.js
coverage: {
  thresholds: { 'src/regras/**': { branches: 90 } },
}
```

> [!atencao] A cobertura esconde o que nem foi carregado
>
> Alguns relatórios só listam arquivos que algum teste importou. Um arquivo esquecido nem aparece como 0%. Diga quais contar: `coverage.include: ['src/**']`.
