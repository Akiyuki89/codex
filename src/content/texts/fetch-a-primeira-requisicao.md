> [!definicao]
>
> **`fetch(endereço)`** pede algo a um servidor e devolve uma Promise com a **resposta**. Funciona igual no navegador e no Node.js. O conteúdo vem em uma **segunda** espera.

> [!analogia] A encomenda
>
> Primeiro toca a campainha: **a caixa chegou** (a resposta, com a etiqueta do lado de fora). Você lê a etiqueta: era para mim? Veio inteira? Só depois **abre a caixa** (`.json()`), e isso leva mais um tempinho.

```animacao
caixa-e-etiqueta-js
```

## O primeiro pedido

Os exemplos conversam com um servidor de testes, rodando no próprio computador.

```js pedir.js
const resposta = await fetch('http://localhost:4870/sabores')

console.log(resposta.status, resposta.ok)
console.log(resposta.headers.get('content-type'))

const sabores = await resposta.json()
console.log(sabores)
```

```text saída
200 true
application/json
[ { nome: 'uva', preco: 8 }, { nome: 'coco', preco: 9 } ]
```

## Com filtros no endereço

Monte a busca com `URL`, que cuida dos acentos e dos sinais:

```js filtro.js
const url = new URL('http://localhost:4870/sabores')
url.searchParams.set('ate', 8)

const r = await fetch(url)
console.log(url.search, await r.json())
```

O resultado:

```text saída
?ate=8 [ { nome: 'uva', preco: 8 } ]
```

## O engano mais comum

```js engano.js
try {
  const r = await fetch('http://localhost:4870/sabor-que-nao-existe')
  console.log('não caiu no catch!', r.status, r.ok)
} catch (erro) {
  console.log('caiu')
}
```

O resultado:

```text saída
não caiu no catch! 404 false
```

Para o `fetch`, receber um "não encontrado" é um **sucesso**: o servidor respondeu. O `catch` só pega quando **não houve resposta**: sem internet, endereço errado. Por isso, todo projeto acaba com algo assim:

```js buscar.js
async function buscarJson(url, opcoes) {
  const r = await fetch(url, opcoes)
  if (!r.ok) throw new Error(`${r.status} em ${new URL(r.url).pathname}`)
  return r.json()
}

console.log((await buscarJson('http://localhost:4870/sabores')).length, 'sabores')
await buscarJson('http://localhost:4870/xis').catch((e) => console.log(e.message))
```

O resultado:

```text saída
2 sabores
404 em /xis
```

## Abrir a caixa

| Método | Entrega |
| --- | --- |
| `.json()` | Objetos e listas |
| `.text()` | Texto |
| `.blob()` | Um arquivo: imagem, PDF |
| `.arrayBuffer()` | Os bytes crus |
| `.formData()` | Campos de um formulário |

A caixa só se abre **uma vez**. Chamar `.json()` e depois `.text()` dá erro. Precisa dos dois? `resposta.clone()` antes de ler.

> [!atencao] Nunca ponha uma senha no fetch da página
>
> Tudo o que o navegador envia, a pessoa pode ver na aba Rede. Chaves de API de verdade ficam no **seu** servidor: a página fala com ele, e ele fala com o fornecedor.
