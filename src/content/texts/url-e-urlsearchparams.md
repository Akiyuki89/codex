> [!definicao]
>
> Um endereço tem partes: protocolo, site, caminho, busca e âncora. **`URL`** separa essas partes, e **`URLSearchParams`** cuida dos pares depois do `?`.

> [!analogia] O envelope preenchido
>
> Um endereço é um envelope com campos: cidade, rua, número, complemento. Escrever tudo em uma linha e depois **recortar com tesoura** dá errado assim que uma rua tem vírgula no nome. Melhor um envelope com **espaços marcados**.

```animacao
envelope-com-campos-js
```

## Separar

```js separar.js
const u = new URL('https://loja.exemplo.com/cardapio/uva?bolas=2&calda=sim#preco')

console.log(u.hostname, '|', u.pathname, '|', u.hash)
console.log(u.searchParams.get('bolas'), u.searchParams.get('nada'))
console.log(u.searchParams.has('calda'))
```

O resultado:

```text saída
loja.exemplo.com | /cardapio/uva | #preco
2 null
true
```

Na página, o endereço atual é `new URL(location.href)`.

## Montar

```js montar.js
const u = new URL('https://loja.exemplo.com/busca')
u.searchParams.set('q', 'açaí & limão')
u.searchParams.append('tag', 'frio')
u.searchParams.append('tag', 'novo')

console.log(u.href)
console.log(u.searchParams.getAll('tag'))

const errado = 'https://loja.exemplo.com/busca?q=' + 'açaí & limão'
console.log(new URL(errado).searchParams.get('q'))
```

O resultado:

```text saída
https://loja.exemplo.com/busca?q=a%C3%A7a%C3%AD+%26+lim%C3%A3o&tag=frio&tag=novo
[ 'frio', 'novo' ]
açaí 
```

O `&` do texto foi convertido em `%26`. Na versão somada à mão, ele foi entendido como "começa outro parâmetro", e o limão se perdeu.

## Juntar com um caminho

```js relativo.js
console.log(new URL('../fotos/uva.png', 'https://a.com/loja/cardapio/').href)
console.log(URL.canParse('uva'), URL.canParse('https://a.com'))
console.log(`/sabores/${encodeURIComponent('limão/menta')}`)
```

O resultado:

```text saída
https://a.com/loja/fotos/uva.png
false true
/sabores/lim%C3%A3o%2Fmenta
```

Para pôr um texto no meio do **caminho**, use `encodeURIComponent`: a barra dele vira `%2F` e não cria uma pasta a mais.

## Conferir um link que veio de fora

Um endereço pode começar com outra coisa além de `https:`. Antes de usar em um link, confira:

```js conferir.js
function linkSeguro(texto) {
  if (!URL.canParse(texto)) return null
  const u = new URL(texto)
  return ['https:', 'http:'].includes(u.protocol) ? u.href : null
}

console.log(linkSeguro('https://a.com/x'), linkSeguro('ftp://a.com'), linkSeguro('oi'))
```

O resultado:

```text saída
https://a.com/x null null
```

| Parte | Propriedade |
| --- | --- |
| `https:` | `protocol` |
| `loja.exemplo.com:8080` | `host` |
| `/cardapio` | `pathname` |
| `?bolas=2` | `search` |
| `#preco` | `hash` |
| `https://loja.exemplo.com:8080` | `origin` |

> [!atencao] get devolve sempre texto
>
> `searchParams.get('pagina') + 1` com `2` dá `21`. Converta com `Number` e trate o que não é número: qualquer um escreve o que quiser no endereço.
