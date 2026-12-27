> [!definicao]
>
> **OpenAPI** é um padrão para **descrever** uma API em um arquivo: as rotas, o que cada uma recebe e o que devolve. Programas leem esse arquivo e montam uma **página de documentação**, um cliente pronto ou testes. O **Swagger UI** é uma dessas páginas.

> [!analogia] O mapa do metrô
>
> O mapa não é o metrô. Mas com ele qualquer pessoa **planeja a viagem** sem perguntar a ninguém. E ele só serve se estiver **certo**: uma estação que fechou e continua no mapa é pior do que mapa nenhum. Por isso, o melhor mapa é o que sai da **mesma planta** usada na obra.

```animacao
mapa-do-metro-express
```

## Uma fonte só

Escrever a documentação à mão funciona por um mês. Depois, a rota muda, e o texto não. Se você já [valida com Zod](/conceitos/validacao-no-express), o esquema já diz quase tudo.

```bash
npm install zod @asteasolutions/zod-to-openapi swagger-ui-express
npm install --save-dev @types/swagger-ui-express
```

```ts livros.esquemas.ts
import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi'
import { z } from 'zod'

extendZodWithOpenApi(z)

export const NovoLivro = z
  .object({
    titulo: z.string().min(1).openapi({ example: 'Torto Arado' }),
    ano: z.int().min(1450).optional().openapi({ example: 2018 }),
  })
  .openapi('NovoLivro')

export const Livro = NovoLivro.extend({ id: z.int() }).openapi('Livro')
```

```ts openapi.ts
import { OpenAPIRegistry, OpenApiGeneratorV31 } from '@asteasolutions/zod-to-openapi'
import { Livro, NovoLivro } from './livros.esquemas.ts'

const registro = new OpenAPIRegistry()

registro.registerPath({
  method: 'post',
  path: '/livros',
  summary: 'Cadastra um livro',
  request: {
    body: { content: { 'application/json': { schema: NovoLivro } } },
  },
  responses: {
    201: {
      description: 'O livro criado',
      content: { 'application/json': { schema: Livro } },
    },
    400: { description: 'Dados inválidos' },
  },
})

export const documento = new OpenApiGeneratorV31(registro.definitions).generateDocument({
  openapi: '3.1.0',
  info: { title: 'Biblioteca', version: '1.0.0' },
})
```

```ts app.ts
import express from 'express'
import swaggerUi from 'swagger-ui-express'
import { NovoLivro } from './livros.esquemas.ts'
import { documento } from './openapi.ts'

const app = express()
app.use(express.json())

app.get('/openapi.json', (req, res) => {
  res.json(documento)
})
app.use('/docs', swaggerUi.serve, swaggerUi.setup(documento))

app.post('/livros', (req, res) => {
  const dados = NovoLivro.parse(req.body) // o mesmo esquema
  res.status(201).json({ id: 1, ...dados })
})

app.listen(3000)
```

```bash
curl http://localhost:3000/openapi.json | jq .components.schemas.Livro
```

```json Um pedaço do arquivo gerado
{
  "allOf": [
    {
      "$ref": "#/components/schemas/NovoLivro"
    },
    {
      "type": "object",
      "properties": {
        "id": {
          "type": "integer"
        }
      },
      "required": [
        "id"
      ]
    }
  ]
}
```

Abra `http://localhost:3000/docs`: cada rota aparece com os campos, os exemplos e um botão para **experimentar**.

## O que dá para fazer com o arquivo

| Uso | Como |
| --- | --- |
| Página de consulta | Swagger UI, Scalar, Redoc |
| Cliente com tipos para o front-end | `openapi-typescript`, a partir do arquivo |
| Importar no Postman ou no Insomnia | Abrindo o `/openapi.json` |
| Saber se uma mudança quebra alguém | Comparando o arquivo antigo com o novo |

## Não deixar envelhecer

O corpo sai do esquema, então não erra. Mas o **caminho** foi escrito duas vezes: no `registerPath` e na rota. Um teste compara as duas listas. No Express 5.3, o `router.listRoutes()` conta quais rotas existem. O artigo sobre [como o Express funciona](/conceitos/como-o-express-funciona) mostra essa lista.

> [!sim] Descreva os erros também
>
> Quem usa a sua API passa mais tempo tratando o `400` e o `404` do que o `200`. Documente o [formato de erro](/conceitos/formato-de-erro-no-express) uma vez e cite em todas as rotas.

> [!nao] Deixar /docs aberto em uma API interna
>
> A página lista tudo o que existe, inclusive a rota de administração. Peça [login](/conceitos/login-no-express), ou não a sirva em produção.

> [!atencao] Comentários no código?
>
> O `swagger-jsdoc` lê a documentação escrita em comentários acima das rotas. É comum em projetos antigos. Mas comentário não é conferido por ninguém, e volta o problema do mapa velho.
