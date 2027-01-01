> [!definicao]
>
> Para **enviar** dados, passe um segundo parâmetro ao `fetch`: o **método** (`POST`, `PUT`, `PATCH`, `DELETE`), os **cabeçalhos** e o **corpo** (`body`).

> [!analogia] Três embalagens
>
> **JSON** é uma carta: só texto, e você escreve na frente "contém carta". **Formulário** é um envelope com **divisórias**, onde cabem até fotos. Nesse, a própria gráfica imprime as divisórias e **a etiqueta**: se você colar outra por cima, ninguém sabe onde uma começa e a outra acaba.

```animacao
tres-embalagens-js
```

## JSON

```js json.js
const r = await fetch('http://localhost:4871/pedidos', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ sabor: 'uva', bolas: 2 }),
})

console.log(r.status, await r.json())
```

```text saída
201 { tipo: 'application/json', recebi: { sabor: 'uva', bolas: 2 } }
```

O servidor de testes devolve o que recebeu. O corpo é sempre **texto**; por isso o `JSON.stringify`.

## Formulário com arquivo

```js form.js
const dados = new FormData()
dados.append('cliente', 'Léo')
dados.append('foto', new File(['bytes da foto'], 'sundae.png', { type: 'image/png' }))

const r = await fetch('http://localhost:4871/fotos', { method: 'POST', body: dados })
console.log(await r.json())
```

O resultado:

```text saída
{
  tipo: 'multipart/form-data; boundary=…',
  recebi: { cliente: 'Léo', foto: 'arquivo sundae.png, 13 bytes' }
}
```

Não escrevemos `content-type`. O navegador o criou, com o **`boundary`**: o texto que marca as divisórias. Em uma página, `new FormData(formulario)` já vem preenchido.

## Formulário só de textos

```js simples.js
const r = await fetch('http://localhost:4871/entrar', {
  method: 'POST',
  body: new URLSearchParams({ sabor: 'uva & coco', bolas: 2 }),
})
console.log(await r.json())
```

O resultado:

```text saída
{
  tipo: 'application/x-www-form-urlencoded;charset=UTF-8',
  recebi: { sabor: 'uva & coco', bolas: '2' }
}
```

## Esqueci o cabeçalho

```js esqueci.js
const r = await fetch('http://localhost:4871/pedidos', {
  method: 'POST',
  body: JSON.stringify({ sabor: 'uva' }),
})
console.log(await r.json())
```

O resultado:

```text saída
{ tipo: 'text/plain;charset=UTF-8', recebi: '{"sabor":"uva"}' }
```

Foi como **texto comum**. Muitos servidores respondem 415, ou entendem um pedido vazio.

| `body` | `content-type` |
| --- | --- |
| `JSON.stringify(...)` | Você escreve |
| `FormData` | Automático, e não mexa |
| `URLSearchParams` | Automático |
| `File` ou `Blob` | Automático, pelo tipo do arquivo |

> [!nao] E a barra de progresso do envio?
>
> O `fetch` ainda não mostra de forma ampla quanto já **subiu**. Para isso, usa-se o antigo `XMLHttpRequest`, com `xhr.upload.onprogress`.

> [!atencao] O botão apertado duas vezes
>
> Um POST repetido cria dois pedidos. Desabilite o botão enquanto envia e mande um identificador único (`crypto.randomUUID()`), para o servidor reconhecer a repetição.
