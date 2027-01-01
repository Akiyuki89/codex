> [!definicao]
>
> A **Testing Library** testa a tela **do ponto de vista de quem usa**: em vez de procurar `.btn-primary`, você pede "o **botão** chamado **Salvar**".

> [!analogia] Pedir informação na rua
>
> Ninguém diz "vá até o objeto de ferro 3B". Diz "**a banca de jornal, ao lado da padaria**". Se a prefeitura pintar a banca de outra cor, a explicação continua valendo. Se tirarem a banca, aí sim é preciso saber.

```animacao
informacao-na-rua-js
```

## Um contador

```js contador.js
export function contador(raiz) {
  raiz.innerHTML = `
    <label>Sabor <input></label>
    <button>Adicionar</button>
    <ul></ul>`
  const campo = raiz.querySelector('input')

  raiz.querySelector('button').addEventListener('click', async () => {
    await Promise.resolve()
    const li = document.createElement('li')
    li.textContent = campo.value
    raiz.querySelector('ul').append(li)
    campo.value = ''
  })
}
```

```js contador.test.js
// @vitest-environment jsdom
import { screen } from '@testing-library/dom'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test } from 'vitest'
import { contador } from './contador.js'

beforeEach(() => contador(document.body))

test('adiciona o sabor digitado', async () => {
  const pessoa = userEvent.setup()

  await pessoa.type(screen.getByLabelText('Sabor'), 'uva')
  await pessoa.click(screen.getByRole('button', { name: 'Adicionar' }))

  expect((await screen.findByRole('listitem')).textContent).toBe('uva')
  expect(screen.getByLabelText('Sabor').value).toBe('')
})
```

```text npx vitest run
 ✓ contador.test.js > adiciona o sabor digitado

 Test Files  1 passed (1)
      Tests  1 passed (1)
```

O teste não cita nenhuma classe, `id` nem nome de função. Você pode refazer tudo por dentro, e ele continua valendo.

## Em que ordem procurar

| Busca | Serve para |
| --- | --- |
| `getByRole('button', { name: 'Salvar' })` | Quase tudo: **a primeira opção** |
| `getByLabelText('E-mail')` | Campos de formulário |
| `getByText('Pedido enviado')` | Textos |
| `getByTestId('grafico')` | Último caso: o que não tem texto nem papel |

## get, query ou find

| | Não achou | Espera? |
| --- | --- | --- |
| `getBy` | Erro, mostrando a tela | Não |
| `queryBy` | `null`: serve para dizer "não deve estar aqui" | Não |
| `findBy` | Erro, depois de esperar | Sim |

## Onde isso roda

O **jsdom** é um navegador de mentira, escrito em JavaScript. Ele tem elementos e eventos, e **não tem layout**: toda medida dá zero, e o CSS quase não conta. Para arrastar, medir ou ver cores, use um navegador real: o modo *browser* do Vitest ou o Playwright.

Há versões para React, Vue, Svelte e Angular: a ideia e as buscas são as mesmas.

> [!nao] Por que user-event e não element.click()?
>
> Porque uma pessoa, ao clicar, também passa o mouse, dá foco e solta o botão. O `user-event` dispara a sequência inteira, e não clica em um botão desabilitado.

> [!atencao] O teste não acha o botão
>
> Antes de apelar para `getByTestId`, desconfie da tela: se é um `div` com um ícone e sem nome, um leitor de tela **também não acha**. Corrija o HTML, e o teste passa junto.
