> [!definicao]
>
> **ASI** é a sigla em inglês de "inserção automática de ponto e vírgula". Quando você não escreve o `;`, o motor tenta adivinhar onde a instrução termina. Ele quase sempre acerta. Este artigo é sobre o "quase".

> [!analogia] O ajudante que pontua
>
> A Bia dita recados sem falar "ponto". O ajudante anota e pontua sozinho. "Lave as colheres limpe o balcão" vira duas frases, certinho. Mas um dia ela dita: "Não, tem morango". Ele escreve "**Não tem morango**", e a loja perde o dia de vendas.

```animacao
ajudante-que-pontua-js
```

## Na maioria das vezes, dá certo

```js certo.js
const sabor = 'uva'
const bolas = 2
console.log(sabor, bolas)
```

O resultado:

```text saída
uva 2
```

Cada linha terminou com sentido completo, então o motor fechou cada uma.

## Armadilha 1: o return sozinho

```js preco.js
function precoErrado() {
  return
  8
}

function precoCerto() {
  return (
    8
  )
}

console.log('Errado:', precoErrado())
console.log('Certo:', precoCerto())
```

O resultado:

```text saída
Errado: undefined
Certo: 8
```

Depois de `return`, uma quebra de linha **encerra a ordem**. O `8` ficou órfão embaixo. Para quebrar a linha, abra o parêntese **na mesma linha** do `return`.

## Armadilha 2: a linha que gruda na de cima

```js gruda.js
const total = 8
['uva', 'coco'].forEach((s) => console.log(s))
```

O resultado:

```text saída
TypeError: Cannot read properties of undefined (reading 'forEach')
```

O motor leu `8['uva', 'coco']`, tudo junto. Ele só separa as linhas quando **juntas não fariam sentido**, e aqui faziam.

Isso acontece quando a linha começa com um destes:

| Começa com | Gruda como |
| --- | --- |
| `(` | Chamada de função |
| `[` | Acesso por posição |
| `` ` `` | Texto com etiqueta |
| `+` `-` `/` | Conta |

## O que fazer

| Estilo | Regra | Quem usa |
| --- | --- | --- |
| Com `;` | Um no fim de cada instrução | A maioria dos projetos de empresa |
| Sem `;` | Um `;` na frente da linha que começa com `(` ou `[` | Projetos no estilo Standard |

Os dois são corretos. O que não funciona é **misturar**. Configure o formatador e esqueça o assunto.

```js conserto.js
const total = 8
;['uva', 'coco'].forEach((s) => console.log(s))
```

O resultado:

```text saída
uva
coco
```

> [!atencao] O erro fala da linha errada
>
> "Cannot read properties of undefined" ou "is not a function" em uma linha que parece perfeita? Olhe a linha **de cima**. Pode faltar um ponto e vírgula nela.
