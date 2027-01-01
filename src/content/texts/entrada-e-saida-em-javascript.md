> [!definicao]
>
> **Entrada** é o que o programa recebe: uma resposta digitada, um clique, um arquivo. **Saída** é o que ele devolve: um aviso, uma linha no console, um número na tela. Quase todo programa é isto: recebe, pensa e responde.

> [!analogia] O pedido no balcão
>
> O cliente diz "dois sabores" (**entrada**). A Bia monta a casquinha (**o trabalho**). Ela entrega o sorvete (**saída**). Se o cliente não fala nada, a Bia espera. E se ele responde "abacaxi" quando a pergunta era "quantos?", ela precisa perguntar de novo.

```animacao
pedido-no-balcao-js
```

## No navegador: três caixinhas prontas

| Função | O que faz | O que devolve |
| --- | --- | --- |
| `alert('texto')` | Mostra um aviso | Nada |
| `confirm('texto')` | Pergunta com OK e Cancelar | `true` ou `false` |
| `prompt('texto')` | Pergunta com um campo para digitar | O texto, ou `null` se cancelar |

```html pedido.html
<script>
  const nome = prompt('Qual é o seu nome?')
  const quer = confirm('Quer cobertura?')

  console.log('Cliente:', nome)
  console.log('Cobertura:', quer)
</script>
```

Respondendo "Léo" e clicando em OK:

```text saída
Cliente: Léo
Cobertura: true
```

Elas servem para estudar. Em um site de verdade, ninguém gosta de uma janela que **trava a página** até responder. Lá se usam formulários.

## O número que é texto

Aqui mora o primeiro tropeço de quase todo mundo. O que se digita **sempre chega como texto**:

```js soma-errada.js
const casquinha = '8' // como se alguém tivesse digitado
const cobertura = '2'

console.log(casquinha + cobertura)
console.log(Number(casquinha) + Number(cobertura))
```

O resultado:

```text saída
82
10
```

Com textos, `+` **cola** um no outro. `Number(...)` transforma o texto em número antes da conta.

## No Node.js: perguntar no terminal

```js balcao.js
import { createInterface } from 'node:readline/promises'

const balcao = createInterface({ input: process.stdin, output: process.stdout })

const nome = await balcao.question('Seu nome? ')
const bolas = Number(await balcao.question('Quantas bolas? '))

console.log(`${nome}, são ${bolas * 5} reais.`)
balcao.close()
```

Digitando `Léo` e depois `3`:

```text saída
Seu nome? Léo
Quantas bolas? 3
Léo, são 15 reais.
```

O `import` no topo busca uma ferramenta que já vem com o Node.js. Para usá-lo, o arquivo se chama `balcao.mjs` ou a pasta tem um `package.json` com `"type": "module"`.

## Sem perguntar: argumentos

Para tarefas automáticas, é melhor mandar os dados junto com o comando:

```js preco.js
const [sabor, bolas] = process.argv.slice(2)
console.log(`${bolas} bolas de ${sabor}: ${bolas * 5} reais`)
```

```bash
node preco.js morango 2
```

```text saída
2 bolas de morango: 10 reais
```

> [!atencao] Cancelar devolve null
>
> Se a pessoa clica em Cancelar no `prompt`, vem `null`. E `Number(null)` é `0`, não um erro. Confira antes: se a resposta for `null`, pergunte de novo ou desista com educação.
