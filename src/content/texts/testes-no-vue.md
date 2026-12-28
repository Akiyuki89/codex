> [!definicao]
>
> Um **teste** é um código que usa o seu código e **confere o resultado**. No Vue, a dupla é o **Vitest**, que executa, e o **Vue Test Utils**, que monta componentes para testar.

> [!analogia] O simulador de voo
>
> O piloto treina a pane do motor **no simulador**, não com passageiros. A cabine é igual, mas nada cai de verdade. O Vitest é a sala, o jsdom é a cabine, e cada teste é um **treino** que você repete em segundos, quantas vezes quiser.

```animacao
simulador-de-voo-vuejs
```

## Preparar

O create-vue oferece o Vitest na criação. Num projeto pronto:

```bash
npm install -D vitest @vue/test-utils jsdom
```

```ts vitest.config.ts
import { mergeConfig, defineConfig } from 'vitest/config'
import viteConfig from './vite.config'

export default mergeConfig(viteConfig, defineConfig({ test: { environment: 'jsdom' } }))
```

O `jsdom` cria uma página de mentira: há `document`, elementos e cliques, mas nada é desenhado.

## O primeiro, sem Vue

Comece por uma função comum:

```ts preco.ts
export function comDesconto(preco: number, porcento: number): number {
  if (porcento < 0 || porcento > 100) throw new Error('Desconto fora de 0 a 100')
  return preco - (preco * porcento) / 100
}
```

```ts preco.spec.ts
import { describe, expect, it } from 'vitest'
import { comDesconto } from './preco'

describe('comDesconto', () => {
  it('tira a porcentagem do preço', () => {
    expect(comDesconto(200, 10)).toBe(180)
  })

  it('recusa desconto impossível', () => {
    expect(() => comDesconto(200, 150)).toThrow('fora de 0 a 100')
  })
})
```

- **`describe`** agrupa. **`it`** é um teste, e o nome diz o comportamento.
- **`expect(...).toBe(...)`** confere. Se não bater, o teste falha e mostra a diferença.

## O primeiro, com Vue

```vue ContadorDeVasos.vue
<script setup lang="ts">
import { ref } from 'vue'

const vasos = ref(0)
</script>

<template>
  <button @click="vasos++">Vasos: {{ vasos }}</button>
</template>
```

```ts ContadorDeVasos.spec.ts
import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'
import ContadorDeVasos from './ContadorDeVasos.vue'

it('soma um vaso a cada clique', async () => {
  const tela = mount(ContadorDeVasos)

  await tela.get('button').trigger('click')

  expect(tela.text()).toBe('Vasos: 1')
})
```

Três passos, sempre: **preparar** (montar), **agir** (clicar) e **conferir**. O `await` espera o [redesenho](/conceitos/nexttick).

## Rodar

```bash
npm run test:unit
```

O Vitest fica de olho e roda de novo os testes afetados a cada vez que você salva. Para rodar uma vez e sair, como na integração contínua, use `npx vitest run`.

## O que merece teste

| Tipo | Testa | Quantos |
| --- | --- | --- |
| De unidade | Funções, [composables e stores](/conceitos/testar-composables-e-stores-no-vue) | Muitos: são rápidos |
| De [componente](/conceitos/testar-componentes-no-vue) | O que aparece e o que acontece ao clicar | Os que têm lógica |
| [De ponta a ponta](/conceitos/testes-e2e) | O caminho inteiro, num navegador real | Poucos: compra, login |

> [!sim] Comece pelo que dói
>
> A conta do frete, a regra do cupom, o defeito que acabou de aparecer. Escreva um teste que **falha** com o defeito, conserte, e ele nunca mais volta calado.

> [!nao] Testar o Vue
>
> Não confira se o `ref` funciona ou se o `v-if` esconde. A equipe do Vue já faz isso.

> [!atencao] Veja o teste falhar uma vez
>
> Um teste que nunca falhou pode não estar testando nada. Troque o valor esperado, veja o vermelho e desfaça.
