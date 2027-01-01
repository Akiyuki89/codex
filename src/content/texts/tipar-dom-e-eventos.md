> [!definicao]
>
> O **DOM** é a página vista pelo JavaScript. O TypeScript já traz os tipos dele: `HTMLInputElement` é um campo de texto, `HTMLButtonElement`, um botão, `MouseEvent`, um clique. O trabalho é dizer **qual** elemento você pegou e lidar com o "**e se não existir?**".

> [!analogia] Pedir algo pelo rádio
>
> O Téo chama pelo rádio: "tragam o que está na **prateleira 7**". Pode voltar uma caixa, pode voltar uma escada, e pode voltar "**não tem nada lá**". Se ele disser "tragam a **escada** da prateleira 7", já sabe o que esperar. Mas ainda pode não haver nada.

```animacao
pedido-pelo-radio-ts
```

## Dois avisos logo na primeira linha

```ts avisos.ts
const campo = document.querySelector('#peso')
//    ^?
console.log(campo.value)
```

O resultado:

```text saída
const campo: Element | null
avisos.ts:3:13 - error TS18047: 'campo' is possibly 'null'.

3 console.log(campo.value)
              ~~~~~

avisos.ts:3:19 - error TS2339: Property 'value' does not exist on type 'Element'.

3 console.log(campo.value)
                    ~~~~~
```

Pela busca `'#peso'`, o conferente só sabe que é **um elemento qualquer**, e que talvez não exista.

## Dizer o que é

```ts pagina.ts
const campo = document.querySelector<HTMLInputElement>('#peso')
const botao = document.querySelector('button')
//    ^?
const saida = document.querySelector('#total')

if (!campo || !botao || !saida) throw new Error('a página está sem algum elemento')

botao.addEventListener('click', () => {
  const peso = campo.valueAsNumber
  saida.textContent = Number.isNaN(peso) ? 'digite um número' : `R$ ${peso * 2}`
})
```

O resultado:

```text saída
const botao: HTMLButtonElement | null
```

Com o nome de uma tag, como `'button'`, ele descobre sozinho. Com um id ou uma classe, **você** diz entre os sinais. O `if` resolve o `null` dos três de uma vez, e depois dele ninguém mais precisa de interrogação.

Na página de verdade:

```html pagina.html
<input id="peso" type="number" />
<button>Calcular</button>
<p id="total"></p>
<script type="module" src="pagina.js"></script>
```

```text saída
vazio: digite um número
com 10: R$ 20
```

## O <...> é uma promessa sua

`querySelector<HTMLInputElement>('#peso')` não confere nada. Se `#peso` for uma `div`, o tipo mente. Para **ter certeza**, pergunte:

```ts certeza.ts
function pegar<E extends Element>(seletor: string, Tipo: new () => E): E {
  const achado = document.querySelector(seletor)
  if (!(achado instanceof Tipo)) throw new Error(`${seletor} não é ${Tipo.name}`)
  return achado
}

const campo = pegar('#peso', HTMLInputElement)
//    ^?
campo.focus()
```

O resultado:

```text saída
const campo: HTMLInputElement
```

Uma função de quatro linhas troca o palpite por uma conferência, com uma mensagem boa.

## Eventos

Dentro do `addEventListener`, o tipo do evento sai do **nome** dele:

```ts eventos.ts
const campo = document.querySelector<HTMLInputElement>('#peso')

campo?.addEventListener('keydown', (evento) => {
  //                                ^?
  if (evento.key === 'Enter') console.log('enviar')
})

campo?.addEventListener('input', (evento) => {
  console.log(evento.target.value)
})
```

O resultado:

```text saída
(parameter) evento: KeyboardEvent
eventos.ts:9:15 - error TS18047: 'evento.target' is possibly 'null'.

9   console.log(evento.target.value)
                ~~~~~~~~~~~~~

eventos.ts:9:29 - error TS2339: Property 'value' does not exist on type 'EventTarget'.

9   console.log(evento.target.value)
                              ~~~~~
```

O **`target`** é **quem disparou** o evento, e pode ser outra coisa, como um item dentro do botão. Por isso o tipo é genérico. Três saídas:

| Saída | Quando |
| --- | --- |
| Usar a variável que você já tem: `campo.value` | Quase sempre |
| `evento.currentTarget` | O elemento em que o ouvinte foi posto. Ainda pede uma conferência |
| `if (evento.target instanceof HTMLInputElement)` | Um ouvinte só para muitos elementos |

## Um ouvinte para a lista toda

```ts lista.ts
document.querySelector('ul')?.addEventListener('click', (evento) => {
  if (!(evento.target instanceof Element)) return

  const item = evento.target.closest<HTMLLIElement>('li[data-codigo]')
  if (!item) return

  const codigo = item.dataset['codigo']
  //    ^?
  console.log(codigo)
})
```

O resultado:

```text saída
const codigo: string | undefined
```

`dataset` sempre pode não ter o campo: é um fichário de textos.

## document não existe?

Em um projeto de **servidor**, `document` nem deve existir nos tipos. Com `"lib": ["es2025"]`, sem `dom`, usá-lo vira erro. Em um projeto de página, deixe o `dom` na lista.

> [!atencao] Não cale o null com a exclamação
>
> `document.querySelector('#peso')!` funciona até alguém trocar o id no HTML. Aí a página quebra longe dali. Uma conferência no começo diz **qual** elemento sumiu.
