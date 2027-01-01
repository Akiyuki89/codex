> [!definicao]
>
> Uma **stream** é uma resposta lida **enquanto chega**, pedaço por pedaço, em vez de esperar tudo. No `fetch`, ela está em **`resposta.body`**.

> [!analogia] A torneira e o balde
>
> `.json()` espera o **balde encher** e só então entrega. Com a stream, você põe o copo **direto na torneira**: bebe o primeiro gole enquanto o resto ainda está no cano. Para uma piscina, esperar o balde nem é possível.

```animacao
torneira-e-balde-js
```

## Ver os pedaços

```js pedacos.js
const r = await fetch('http://localhost:4872/historia')

for await (const pedaco of r.body.pipeThrough(new TextDecoderStream())) {
  console.log(JSON.stringify(pedaco))
}
console.log('fim')
```

```text saída
"Era uma vez "
"um sorvete "
"de uva."
fim
```

É assim que os assistentes de IA mostram o texto **sendo escrito**.

## Progresso do download

```js progresso.js
const r = await fetch('http://localhost:4872/historia')
const total = Number(r.headers.get('content-length'))
let recebido = 0

const leitor = r.body.getReader()
while (true) {
  const { done, value } = await leitor.read()
  if (done) break
  recebido += value.length
  console.log(Math.round((recebido / total) * 100) + '%')
}
```

O resultado:

```text saída
40%
77%
100%
```

O `getReader` é o jeito que funciona em **todos** os navegadores. O `content-length` pode faltar, ou contar o tamanho compactado: tenha um plano B sem porcentagem.

## O pedaço não respeita a linha

Os cortes caem em qualquer lugar. Aqui cada linha é um JSON, e um deles vem **partido**:

```js linhas.js
async function* linhas(corpo) {
  let resto = ''
  for await (const pedaco of corpo.pipeThrough(new TextDecoderStream())) {
    const partes = (resto + pedaco).split('\n')
    resto = partes.pop()      // a última pode estar incompleta
    yield* partes
  }
  if (resto) yield resto
}

const r = await fetch('http://localhost:4872/lista')
for await (const linha of linhas(r.body)) {
  console.log(JSON.parse(linha))
}
```

O resultado:

```text saída
{ sabor: 'uva' }
{ sabor: 'coco' }
{ sabor: 'menta' }
```

| Peça | Papel |
| --- | --- |
| `ReadableStream` | De onde os dados saem |
| `WritableStream` | Para onde vão |
| `TransformStream` | Muda no caminho |
| `pipeThrough`, `pipeTo` | Encaixam os canos |

Se quem recebe é lento, o cano **segura** quem envia. Esse controle se chama *backpressure* e já vem incluído.

> [!atencao] Um emoji cortado ao meio
>
> Um caractere pode ocupar até quatro bytes e cair metade em cada pedaço. Por isso use `TextDecoderStream`, ou um só `TextDecoder` com `{ stream: true }`, que **lembram** a metade que faltou.
