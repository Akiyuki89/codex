> [!definicao]
>
> Quando nem todos podem ver um arquivo, ele não vai para a pasta pública: uma **rota** confere e envia. O **`res.sendFile`** mostra, e o **`res.download`** manda salvar. Os dois leem o arquivo **em pedaços** (um [stream](/conceitos/streams)).

> [!analogia] A mangueira e o balde
>
> Para encher a piscina da vizinha, você pode carregar **baldes**: enche um inteiro, leva, volta. Ou estica a **mangueira**, e a água passa sem parar em lugar nenhum. Ler o arquivo todo para depois enviar é o balde, e um arquivo de 2 GB não cabe nele. O stream é a mangueira.

```animacao
mangueira-e-balde-express
```

## Uma rota que confere antes

```ts app.ts
import path from 'node:path'
import express from 'express'

const app = express()
const PASTA = path.join(import.meta.dirname, 'guardados')

// viria do banco: o cliente só conhece o número
const recibos = new Map([
  [15, { arquivo: 'a91f.pdf', nome: 'recibo-março.pdf', leitor: 'ana' }],
])

app.get('/recibos/:id', (req, res) => {
  const recibo = recibos.get(Number(req.params.id))

  if (!recibo || recibo.leitor !== req.get('X-Leitor')) {
    res.status(404).json({ erro: 'Recibo não encontrado' })
    return
  }
  res.download(recibo.arquivo, recibo.nome, { root: PASTA })
})

app.listen(3000)
```

```bash
curl -i http://localhost:3000/recibos/15 -H 'X-Leitor: ana'
```

```http Resposta resumida
HTTP/1.1 200 OK
Content-Disposition: attachment; filename="recibo-mar?o.pdf"; filename*=UTF-8''recibo-mar%C3%A7o.pdf
Accept-Ranges: bytes
Content-Type: application/pdf
```

- O **`Content-Disposition: attachment`** é o que faz o navegador salvar. O nome com acento vai em um formato próprio, e o Express cuida disso.
- O **`Accept-Ranges`** permite continuar um download interrompido ou pular para o meio de um vídeo. Também vem pronto.
- Trocar por `res.sendFile(recibo.arquivo, { root: PASTA })` **abre** o PDF na página.

O cabeçalho `X-Leitor` só ilustra. A identidade de verdade vem da [sessão](/conceitos/sessoes-no-express).

## O caminho não vem do cliente

> [!nao] Montar o caminho com o que veio
>
> `res.sendFile(path.join('/dados', req.query.arquivo))`. Alguém pede `../../etc/passwd` e recebe um arquivo do sistema.

> [!sim] Buscar pelo número
>
> O cliente manda `15`. O banco diz qual é o arquivo e de quem ele é. O **`root`** é a segunda barreira: o Express recusa qualquer caminho que saia daquela pasta.

## Gerar na hora

Um relatório com cem mil linhas não precisa existir em lugar nenhum. Você produz um pedaço, envia e esquece:

```ts exportar.ts
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import express from 'express'

const app = express()

async function* linhasDoAcervo() {
  yield 'id;titulo\n'
  for (let id = 1; id <= 100_000; id++) {
    yield `${id};Livro ${id}\n` // viria do banco, aos poucos
  }
}

app.get('/acervo.csv', async (req, res) => {
  res.attachment('acervo.csv')
  await pipeline(Readable.from(linhasDoAcervo()), res)
})

app.listen(3000)
```

```bash
curl http://localhost:3000/acervo.csv | tail -n 1
```

```text Resposta
100000;Livro 100000
```

O **`pipeline`** liga a origem ao destino e respeita o ritmo de quem recebe. Se a pessoa fecha a página no meio, ele **para a produção**. O `origem.pipe(res)` dos exemplos antigos não faz essa limpeza.

> [!atencao] O erro no meio do caminho
>
> Depois do primeiro pedaço, o status 200 já foi. Se algo falha ali, só resta **cortar a conexão**, e o cliente percebe um download incompleto. Confira tudo o que puder antes de começar a enviar.
