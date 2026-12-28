> [!definicao]
>
> Muita etapa comum **já está pronta**. Algumas vêm no próprio Express. Outras são pacotes do mesmo time ou da comunidade, que você instala quando precisa.

> [!analogia] A caixa de ferramentas
>
> A furadeira vem com **cinco brocas** na caixa. A loja vende **outras da mesma marca**, que encaixam sem folga. E há boas brocas de **outros fabricantes**. Você não leva a loja inteira para casa: compra a broca **quando aparece o furo**.

```animacao
caixa-de-ferramentas-express
```

## Os que já vêm

| Middleware | Faz |
| --- | --- |
| `express.json()` | Lê o [corpo em JSON](/conceitos/corpo-da-requisicao-no-express) |
| `express.urlencoded()` | Lê [formulários](/conceitos/formularios-no-express) |
| `express.static('public')` | Entrega [arquivos de uma pasta](/conceitos/arquivos-estaticos-no-express) |
| `express.raw()` | Entrega o corpo em bytes, para [webhooks](/conceitos/webhooks-no-express) |
| `express.text()` | Entrega o corpo como texto |

Todos são funções que **fabricam** o middleware. Daí os parênteses.

## Os que se instalam

| Pacote | Faz | De quem |
| --- | --- | --- |
| [`cors`](/conceitos/cors-no-express) | Autoriza outros sites a ler a API | Time do Express |
| [`compression`](/conceitos/compressao-no-express) | Encolhe as respostas | Time do Express |
| [`multer`](/conceitos/upload-com-multer) | Recebe arquivos | Time do Express |
| [`express-session`](/conceitos/sessoes-no-express) | Lembra de quem entrou | Time do Express |
| [`cookie-parser`](/conceitos/cookies-no-express) | Lê cookies | Time do Express |
| `morgan` | Escreve uma linha de log por pedido | Time do Express |
| [`helmet`](/conceitos/helmet-no-express) | Liga proteções do navegador | Comunidade |
| [`express-rate-limit`](/conceitos/limite-de-requisicoes-no-express) | Limita pedidos por cliente | Comunidade |
| [`pino-http`](/conceitos/logs-no-express) | Log em JSON | Comunidade |

## Uma ordem que funciona

```bash
npm install helmet cors compression
npm install --save-dev @types/cors @types/compression
```

```ts app.ts
import compression from 'compression'
import cors from 'cors'
import express from 'express'
import helmet from 'helmet'

const app = express()

app.use(helmet()) // vale para toda resposta, até a de erro
app.use(cors({ origin: 'https://biblioteca.example' }))
app.use(compression())
app.use(express.static('public')) // arquivo não precisa de corpo nem de login
app.use(express.json())

app.get('/livros', (req, res) => {
  res.json([{ id: 1, titulo: 'Torto Arado' }])
})

app.listen(3000)
```

```bash
curl -i http://localhost:3000/livros
```

```http Resposta resumida
HTTP/1.1 200 OK
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Frame-Options: SAMEORIGIN
Access-Control-Allow-Origin: https://biblioteca.example
Vary: Origin, Accept-Encoding
Content-Type: application/json; charset=utf-8
[{"id":1,"titulo":"Torto Arado"}]
```

A ideia por trás da ordem: o que **barra** ou **vale para todos** vem antes. O que dá **trabalho** vem o mais tarde possível.

> [!nao] body-parser no package.json
>
> Tutoriais antigos mandam instalar. O Express já traz esse pacote dentro: `express.json()` é ele.

> [!nao] csurf
>
> O pacote de proteção CSRF do time foi **arquivado** e não recebe correções. Veja o que usar no [artigo de CSRF](/conceitos/csrf-no-express).

## Antes de instalar mais um

- **Quando foi a última versão?** E ela diz funcionar com o Express 5?
- **Quantas dependências** ele traz junto?
- **Dez linhas suas** resolveriam? Um middleware que põe um cabeçalho não precisa de pacote.

Rode `npm audit` de vez em quando: ele cruza o que você instalou com a lista de falhas conhecidas.

> [!atencao] Só na rota que precisa
>
> Nem todo middleware precisa do `app.use`. O `multer` deve ficar **só** nas rotas que recebem arquivo. Ligado para todas, qualquer endereço do site aceitaria upload.
