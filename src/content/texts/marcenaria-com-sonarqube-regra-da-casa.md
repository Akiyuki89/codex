> [!definicao]
>
> Uma **regra própria** ensina à ferramenta algo que só a sua equipe sabe. As melhores nascem de um defeito que já aconteceu **duas vezes**. A primeira foi azar. A segunda pede uma regra.

> [!analogia] A receita da avó
>
> O livro de culinária diz “sal a gosto”. No caderno da avó está escrito, com três riscos embaixo: “**neste forno**, tire cinco minutos antes”. Nenhum livro do mundo teria essa linha. Ela custou dois bolos queimados.

```animacao
caderno-da-avo-sonarqube
```

## O defeito que virou regra

O orçamento é guardado em centavos inteiros. Um desconto de `total * 0.1` devolve pedaços de centavo, e a soma da nota não bate com a do boleto.

```js regras/dinheiro-em-centavos.js
// Regra da casa: valor em dinheiro é número inteiro, em centavos. Conta com número quebrado precisa de Math.round.
const DINHEIRO = /(valor|total|preco|frete|desconto|centavos)$/i
const nomeDe = (no) => (no.type === 'Identifier' ? no.name : no.type === 'MemberExpression' ? nomeDe(no.property) : '')
const quebrado = (no) => no.type === 'Literal' && typeof no.value === 'number' && !Number.isInteger(no.value)

export default {
  meta: { type: 'problem', schema: [], messages: { centavos: 'Dinheiro multiplicado por {{ n }} sem Math.round: o centavo some ou sobra.' } },
  create(contexto) {
    const protegido = (no) => contexto.sourceCode.getAncestors(no).some((pai) =>
      pai.type === 'CallExpression' && contexto.sourceCode.getText(pai.callee) === 'Math.round')
    return {
      BinaryExpression(no) {
        if (no.operator !== '*' && no.operator !== '/') return
        const n = [no.left, no.right].find(quebrado), valor = [no.left, no.right].some((lado) => DINHEIRO.test(nomeDe(lado)))
        if (n && valor && !protegido(no)) contexto.report({ node: no, messageId: 'centavos', data: { n: n.value } })
      },
    }
  },
}
```

A regra percorre a **árvore** do código, e não o texto. Ela procura uma multiplicação em que um lado tem nome de dinheiro e o outro é um número quebrado. Se um `Math.round` estiver em volta, fica quieta.

## O teste da regra

```js testes/regra.test.js
import { test } from 'node:test'
import { RuleTester } from 'eslint'
import regra from '../regras/dinheiro-em-centavos.js'

test('a regra da casa acusa e absolve certo', () => {
  new RuleTester().run('dinheiro-em-centavos', regra, {
    valid: ['Math.round(total * 0.1)', 'total * 2', 'largura * 0.5'],
    invalid: [
      { code: 'const x = total * 0.1', errors: [{ messageId: 'centavos' }] },
      { code: 'const x = 1.05 * pedido.valor', errors: [{ messageId: 'centavos' }] },
    ],
  })
})
```

Os casos **válidos** importam mais. `largura * 0.5` não é dinheiro. Uma regra que acusa à toa é desligada em uma semana, junto com as que tinham razão.

## Onde ela é ligada

```js eslint.config.js
import centavos from './regras/dinheiro-em-centavos.js'

export default [
  { files: ['src/**/*.js'], plugins: { marcenaria: { rules: { 'dinheiro-em-centavos': centavos } } }, rules: { 'marcenaria/dinheiro-em-centavos': 'error' } },
]
```

```json package.json
{
  "name": "marcenaria",
  "private": true,
  "type": "module",
  "engines": {
    "node": ">=24"
  },
  "scripts": {
    "teste": "node --test testes/*.test.js",
    "cobertura": "mkdir -p saida && node --test --experimental-test-coverage --test-coverage-include='src/**' --test-reporter=lcov --test-reporter-destination=saida/lcov.info testes/*.test.js",
    "regras": "mkdir -p saida && eslint src --format json --output-file saida/eslint.json"
  },
  "devDependencies": {
    "eslint": "10.17.0"
  }
}
```

O `sonar.eslint.reportPaths` leva o arquivo ao servidor. Os achados aparecem como `external_eslint_repo:marcenaria/dinheiro-em-centavos`, contam no portão e **não** podem ser ajustados pela tela: quem manda neles é o arquivo no Git.

No legado, ela achou dois casos, nos descontos de cliente antigo. O portão não cobrou, porque são velhos. Agora a equipe sabe que existem.

> [!nao] Regra para gosto
>
> “Não use tal nome”, “prefira tal formato”: cada uma parece pequena, e juntas viram uma multa por linha. Formato é trabalho para um formatador automático. Guarde as regras para o que **quebra**.

> [!atencao] E escrever dentro do SonarQube?
>
> Dá para criar regra em Java, como um plugin do servidor. Ela aparece junto das de fábrica e precisa acompanhar cada versão nova. O caminho do ESLint é menor, roda também no editor de cada pessoa, e por isso foi o nosso.
