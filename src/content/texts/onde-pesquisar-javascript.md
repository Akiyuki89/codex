> [!definicao]
>
> Ninguém decora a linguagem inteira. Programar é, em boa parte, **saber procurar**. A **MDN Web Docs** é a enciclopédia da web, mantida pela Mozilla com ajuda de outras empresas e da comunidade.

> [!analogia] O livro de receitas com índice
>
> A Bia não sabe de cor as 300 receitas. Ela sabe que existe um **livro**, sabe usar o **índice** e reconhece uma receita pelas partes: ingredientes, modo de fazer, rendimento. Cozinheiro experiente não é quem decorou. É quem acha rápido.

```animacao
livro-com-indice-js
```

## Como achar

Escreva no buscador o nome da função e a palavra `mdn`:

```text
array map mdn
```

O endereço `developer.mozilla.org` costuma ser o primeiro. Muitas páginas existem em português; quando a tradução estiver velha, mude para o inglês.

## Como ler uma página sem susto

Toda página de função tem as mesmas partes. Comece pelo que dói menos:

| Ordem | Parte | O que procurar |
| --- | --- | --- |
| 1 | Exemplo no topo | O que entra e o que sai |
| 2 | Parâmetros (*Parameters*) | O que você precisa passar |
| 3 | Valor de retorno (*Return value*) | O que volta |
| 4 | Exemplos (*Examples*) | Um caso parecido com o seu |
| 5 | Compatibilidade | Se funciona nos navegadores |

## Decifrar a sintaxe

A página de `slice` mostra algo assim:

```text
slice()
slice(start)
slice(start, end)
```

São as **formas válidas** de chamar. Em textos mais antigos, os colchetes marcam o que é opcional: `slice([start[, end]])`. Vamos conferir:

```js slice.js
const sabores = ['uva', 'coco', 'limão', 'menta']

console.log(sabores.slice())
console.log(sabores.slice(1))
console.log(sabores.slice(1, 3))
```

O resultado:

```text saída
[ 'uva', 'coco', 'limão', 'menta' ]
[ 'coco', 'limão', 'menta' ]
[ 'coco', 'limão' ]
```

Ler e **testar em seguida** grava muito melhor do que só ler.

## Pesquisar um erro

Apareceu isto:

```text
TypeError: Cannot read properties of undefined (reading 'precoDaCasquinha')
```

Tire o que é só seu e procure o resto: `Cannot read properties of undefined`. Milhares de pessoas já passaram por ele, com outros nomes.

## Cada lugar tem a sua serventia

| Lugar | Bom para |
| --- | --- |
| MDN | Saber como algo funciona de verdade |
| Stack Overflow | Erros específicos. Olhe a **data** da resposta |
| Documentação da biblioteca | React, Vite, Express e companhia |
| Especificação (tc39.es) | A palavra final, em linguagem de advogado |
| Assistentes de IA | Explicar e sugerir. **Confira** rodando |

> [!atencao] Resposta velha com muitos votos
>
> Uma resposta de 2011 pode ter dez mil votos e ensinar um jeito que ninguém usa mais. Votos contam a história; a data conta se ainda vale.
