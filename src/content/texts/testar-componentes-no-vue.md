> [!definicao]
>
> Testar um componente é **montá-lo sozinho**, entregar as props, **agir como uma pessoa** e conferir o que apareceu na tela e o que ele **avisou** ao pai.

> [!analogia] O provador de roupa
>
> Ninguém avalia uma calça lendo a etiqueta de costura. Você **veste**, senta, levanta, olha no espelho. Se serve, serve. Como a costura foi feita por dentro pode mudar amanhã, e a prova continua valendo.

```animacao
prova-da-calca-vuejs
```

## O componente

```vue SeletorDeMudas.vue
<script setup lang="ts">
import { ref } from 'vue'

const { nome, estoque } = defineProps<{ nome: string; estoque: number }>()
const emit = defineEmits<{ comprar: [quantidade: number] }>()

const quantidade = ref(1)
</script>

<template>
  <form @submit.prevent="emit('comprar', quantidade)">
    <h2>{{ nome }}</h2>
    <slot />
    <label>Quantidade <input v-model.number="quantidade" type="number" /></label>
    <p v-if="quantidade > estoque" role="alert">Só temos {{ estoque }}.</p>
    <button :disabled="quantidade > estoque">Comprar</button>
  </form>
</template>
```

## Os testes

```ts SeletorDeMudas.spec.ts
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import SeletorDeMudas from './SeletorDeMudas.vue'

function montar(estoque = 5) {
  return mount(SeletorDeMudas, {
    props: { nome: 'Jiboia', estoque },
    slots: { default: '<em>Cresce rápido</em>' },
  })
}

describe('SeletorDeMudas', () => {
  it('mostra o nome e o conteúdo do slot', () => {
    const tela = montar()

    expect(tela.get('h2').text()).toBe('Jiboia')
    expect(tela.text()).toContain('Cresce rápido')
  })

  it('avisa a quantidade ao comprar', async () => {
    const tela = montar()

    await tela.get('input').setValue(3)
    await tela.get('form').trigger('submit')

    expect(tela.emitted('comprar')).toEqual([[3]])
  })

  it('impede comprar mais que o estoque', async () => {
    const tela = montar(2)

    await tela.get('input').setValue(9)

    expect(tela.get('[role="alert"]').text()).toBe('Só temos 2.')
    expect(tela.get('button').attributes('disabled')).toBeDefined()
  })
})
```

`emitted('comprar')` devolve uma lista de avisos, e cada aviso é uma lista de argumentos. Daí os colchetes duplos: **um** aviso, com **um** valor.

## A caixa de ferramentas

| Você quer | Use |
| --- | --- |
| Achar, e falhar se não houver | `tela.get('button')` |
| Saber **se** existe | `tela.find('p').exists()` |
| Todos | `tela.findAll('li')` |
| Digitar ou marcar | `await campo.setValue(x)` |
| Disparar um evento | `await botao.trigger('click')` |
| Trocar uma prop | `await tela.setProps({ estoque: 0 })` |
| Achar um filho | `tela.findComponent(Filho)` |

## Teste pelo lado de fora

> [!nao] Espiar por dentro
>
> `expect(tela.vm.quantidade).toBe(3)`. Se você renomear a variável, o teste quebra e a tela continua certa.

> [!sim] O que a pessoa percebe
>
> Textos, campos, botões ligados ou não, avisos emitidos.

Procurar pelo papel, como em `[role="alert"]`, ou por um `data-testid`, aguenta mais mudanças que uma classe de CSS. A biblioteca **Testing Library** leva essa ideia adiante, com buscas pelo texto do rótulo.

## Filhos de verdade ou de mentira

O `mount` monta os filhos também. O `shallowMount` põe **bonecos** no lugar deles. Prefira o `mount`: ele testa a combinação que a pessoa usa. Troque só o filho que atrapalha, como um mapa: `global: { stubs: { MapaDaLoja: true } }`.

> [!atencao] Esqueceu o await
>
> Sem `await` no `trigger` ou no `setValue`, a conferência roda **antes** do redesenho e vê a tela antiga. É a causa mais comum de teste que falha sem motivo.
