> [!definicao]
>
> Um **identificador** é o nome que você dá a uma variável, função ou classe. A linguagem impõe poucas regras. As outras são **combinados** entre programadores, para que todos leiam o código uns dos outros.

> [!analogia] As etiquetas dos potes
>
> No freezer da Bia, cada pote tem uma etiqueta. "**creme**" ajuda pouco: creme de quê? "**cremeDeAvela**" resolve. E "x2"? Ninguém sabe, nem quem escreveu. Há também nomes proibidos: não dá para chamar um pote de "SAÍDA", porque essa placa já significa outra coisa.

```animacao
etiqueta-do-pote-js
```

## O que pode e o que não pode

| Nome | Vale? | Por quê |
| --- | --- | --- |
| `precoTotal` | Sim | |
| `preço` | Sim | Acentos são letras, mas quase ninguém usa |
| `_interno`, `$botao` | Sim | `_` e `$` são permitidos |
| `sabor2` | Sim | Número no meio ou no fim |
| `2sabores` | **Não** | Começa com número |
| `preco-total` | **Não** | O `-` vira uma subtração |
| `preco total` | **Não** | Tem espaço |
| `class` | **Não** | Palavra reservada |

```js numero.js
const 2sabores = 'uva e coco'
```

O resultado:

```text saída
SyntaxError: Invalid or unexpected token
```

```js reservada.js
const class = 'infantil'
```

O resultado:

```text saída
SyntaxError: Unexpected token 'class'
```

As palavras reservadas são as que a própria linguagem usa: `if`, `else`, `for`, `while`, `return`, `function`, `class`, `const`, `new`, `this`, `true`, `null`, `import`, `export`, `try`, `throw` e mais algumas. O editor pinta todas de outra cor, então você percebe na hora.

## Os combinados

| Formato | Como é | Usado em |
| --- | --- | --- |
| camelCase | `precoTotal` | Variáveis, funções, propriedades |
| PascalCase | `PedidoDeSorvete` | Classes e componentes |
| MAIÚSCULAS | `TAXA_DE_ENTREGA` | Valores fixos do programa inteiro |
| kebab-case | `pedido-de-sorvete.js` | Nomes de arquivo |

O camelCase tem esse nome porque as maiúsculas no meio parecem corcovas de **camelo**.

## Nomes que se explicam

```js antes.js
const d = 3
const p = 8
const r = d * p
console.log(r)
```

```js depois.js
const bolas = 3
const precoPorBola = 8
const total = bolas * precoPorBola
console.log(total)
```

Os dois mostram `24`. Só o segundo conta uma história.

Três dicas que funcionam sempre:

- **Sim ou não** começa com pergunta: `estaAberto`, `temCobertura`, `podeEntregar`.
- **Lista** fica no plural: `sabores`, e cada item no singular: `sabor`.
- **Função** começa com verbo: `calcularTroco`, `buscarPedido`.

> [!nao] Português ou inglês?
>
> Empresas costumam usar inglês, porque o código se mistura com bibliotecas em inglês. Para estudar, português é ótimo. O pecado é misturar os dois no mesmo projeto.

> [!atencao] Nome curto tem hora
>
> `i` em um laço de três linhas está bom: todo mundo conhece. Em um arquivo de duzentas linhas, uma variável chamada `i` é um pote sem etiqueta.
