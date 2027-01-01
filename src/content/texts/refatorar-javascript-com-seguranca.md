> [!definicao]
>
> **Refatorar** é melhorar a **organização** do código **sem mudar o que ele faz**. Quem usa não percebe nada. Quem mantém percebe muito.

> [!analogia] A reforma com gente morando
>
> Ninguém derruba a casa inteira. Reforma-se **um cômodo por vez**, conferindo no fim do dia se a água e a luz funcionam. Se algo parar, foi o que se mexeu **hoje**.

```animacao
reforma-com-moradores-js
```

## Passo zero: fotografar o que existe

Herdou uma função que ninguém entende e não tem testes? Não tente adivinhar o certo. **Registre o que ela faz agora**, até o que parece estranho:

```js legado.js
export function f(p, c, v) {
  var x = p * 8
  if (c) x += 2
  if (v && x > 20) x = x - x * 0.1
  if (x < 0) x = 0
  return Math.round(x * 100) / 100
}
```

```js foto.test.js
import { expect, test } from 'vitest'
import { f as antiga } from './legado.js'
import { precoFinal } from './novo.js'

const casos = []
for (const bolas of [-1, 0, 1, 2, 3, 5])
  for (const calda of [true, false])
    for (const vip of [true, false]) casos.push([bolas, calda, vip])

test(`a nova dá o mesmo que a antiga em ${casos.length} casos`, () => {
  for (const [bolas, calda, vip] of casos) {
    expect(precoFinal(bolas, { calda, vip })).toBe(antiga(bolas, calda, vip))
  }
})
```

Agora reescreva **com calma**, e a cada mudança rode:

```js novo.js
const PRECO_DA_BOLA = 8
const PRECO_DA_CALDA = 2
const MINIMO_PARA_DESCONTO = 20
const DESCONTO_VIP = 0.1

const emCentavos = (v) => Math.round(v * 100) / 100

export function precoFinal(bolas, { calda = false, vip = false } = {}) {
  const cheio = bolas * PRECO_DA_BOLA + (calda ? PRECO_DA_CALDA : 0)
  const temDesconto = vip && cheio > MINIMO_PARA_DESCONTO
  const comDesconto = temDesconto ? cheio * (1 - DESCONTO_VIP) : cheio

  return emCentavos(Math.max(0, comDesconto))
}
```

```text npx vitest run
 ✓ foto.test.js > a nova dá o mesmo que a antiga em 24 casos

 Test Files  1 passed (1)
      Tests  1 passed (1)
```

A função antiga serviu de **gabarito**. Quando a troca terminar, ela e esse teste vão embora.

## Movimentos pequenos

| Movimento | Quando |
| --- | --- |
| Dar um nome melhor | Você precisou parar para entender |
| Extrair uma função | Um trecho pede um comentário |
| Extrair uma constante | Um número solto no meio da conta |
| Inverter um `if` e sair cedo | Muitos níveis de recuo |
| Juntar parâmetros em um objeto | Mais de três, ou algum `true` solto |
| Trocar `switch` por um objeto | Só escolhe um valor |

No VS Code, **F2** renomeia no projeto inteiro, e o menu *Refatorar* (Ctrl + Shift + R) extrai funções e constantes sem erro de digitação.

## Trocar algo grande

Um módulo inteiro não se troca em um dia. Ponha uma função na frente, faça o novo **atrás dela**, mande uma parte do uso para ele, compare, e só então aposente o velho.

> [!atencao] "Já que estou aqui…"
>
> Você ia renomear uma variável e, três horas depois, mudou quarenta arquivos, e algo quebrou. Não sabe o quê. Um commit para cada passo, e mudanças de comportamento em **outro** commit. Se der errado, volte ao último verde, em vez de consertar por cima.
