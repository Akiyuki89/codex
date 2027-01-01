> [!definicao]
>
> Os **operadores lógicos** juntam perguntas: `&&` é **E**, `||` é **OU** e `!` é **NÃO**. **Curto-circuito** é a preguiça inteligente da linguagem: se a primeira resposta já decide, a segunda nem é lida.

> [!analogia] As perguntas da Bia
>
> "Está aberto **e** tem uva?" Se a loja está fechada, a Bia **nem olha** o freezer: a resposta já é não. "Aceita cartão **ou** dinheiro?" O cartão passou: ninguém procura a carteira. Ela não é preguiçosa. Ela sabe quando parar.

```animacao
perguntas-da-bia-js
```

## As três tabelas em uma

| A | B | `A && B` | `A \|\| B` | `!A` |
| --- | --- | --- | --- | --- |
| sim | sim | **sim** | sim | não |
| sim | não | não | sim | não |
| não | sim | não | sim | sim |
| não | não | não | **não** | sim |

O E só dá sim com **tudo** sim. O OU só dá não com **tudo** não.

```js perguntas.js
const aberto = true
const temUva = false
const temCoco = true

console.log(aberto && temUva)
console.log(aberto && (temUva || temCoco))
console.log(!aberto)
```

O resultado:

```text saída
false
true
false
```

## Curto-circuito: a segunda nem roda

```js curto.js
function olharFreezer() {
  console.log('...abrindo o freezer')
  return true
}

const fechado = false
console.log(fechado && olharFreezer())
console.log(true || olharFreezer())
console.log(true && olharFreezer())
```

O resultado:

```text saída
false
true
...abrindo o freezer
true
```

O freezer só foi aberto na terceira linha. Isso tem um uso muito bom: **proteger** a segunda pergunta.

```js protege.js
const cliente = null
console.log(cliente !== null && cliente.nome === 'Léo')
```

O resultado:

```text saída
false
```

Sem a primeira parte, `cliente.nome` derrubaria o programa.

## Eles devolvem o valor, não só sim ou não

```js valor.js
console.log('uva' || 'coco')
console.log('' || 'sem nome')
console.log('uva' && 'coco')
console.log(0 && 'coco')
```

O resultado:

```text saída
uva
sem nome
coco
0
```

- `||` devolve o **primeiro que vale como sim**, ou o último.
- `&&` devolve o **primeiro que vale como não**, ou o último.

Daí vem o truque antigo do valor padrão, `nome || 'visitante'`. Ele tem um defeito: se o valor for `0`, também troca.

```js defeito.js
const desconto = 0
console.log(desconto || 10)
console.log(desconto ?? 10)
```

O resultado:

```text saída
10
0
```

Zero de desconto virou dez. O `??` só troca quando o valor está **ausente**.

> [!atencao] Parênteses para quem lê
>
> `a || b && c` tem uma ordem definida (o E vem primeiro), mas quase ninguém lembra. Escreva `a || (b && c)`. E `a || b ?? c`, sem parênteses, a linguagem recusa.
