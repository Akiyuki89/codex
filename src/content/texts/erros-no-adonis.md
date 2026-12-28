> [!definicao]
>
> Um **erro** (ou **exceção**) é um aviso de que algo deu errado e o caminho normal parou. No Adonis, todos os que ninguém tratou chegam a uma classe só, em `app/exceptions/handler.ts`: o **handler**.

> [!analogia] O SAC da loja
>
> Produto com defeito, entrega errada, cobrança dupla: tudo vai para o **mesmo balcão**. Ao cliente, o atendente diz o necessário, com educação. No sistema, ele registra o caso inteiro, para o gerente. São duas conversas diferentes sobre o mesmo problema.

```animacao
sac-da-loja-adonisjs
```

## Você lança, o handler responde

Não é preciso um `try/catch` em cada controller. O `findOrFail`, por exemplo, já lança um erro com status 404:

```ts start/routes.ts
import Quarto from '#models/quarto'

router.get('/quartos/:id', ({ params }) => Quarto.findOrFail(params.id))
router.get('/defeito', () => {
  throw new Error('conexão recusada em 10.0.0.5')
})
```

No handler, o `handle(error, ctx)` decide o que o **visitante** recebe. O `report(error, ctx)` decide o que fica **anotado** para você. Este já vem com juízo: erros 400, 401 e 422 não vão para o log, porque são enganos do visitante.

Use `try/catch` só quando você sabe **o que fazer** com o erro ali mesmo. Um `catch` vazio esconde o defeito de você, e ele continua lá.

## Um erro com o seu nome

“Quarto ocupado” é uma regra da pousada. Merece uma classe:

```bash
node ace make:exception quarto_ocupado
```

```text Saída
DONE:    create app/exceptions/quarto_ocupado_exception.ts
```

```ts app/exceptions/quarto_ocupado_exception.ts
import { Exception } from '@adonisjs/core/exceptions'

export default class QuartoOcupadoException extends Exception {
  static status = 409
  static code = 'E_QUARTO_OCUPADO'
  static message = 'O quarto já está reservado nessas datas'
}
```

```ts start/routes.ts
import QuartoOcupadoException from '#exceptions/quarto_ocupado_exception'

router.get('/reservar', () => {
  throw new QuartoOcupadoException()
})
```

```bash
curl -i http://localhost:3333/reservar -H 'accept: application/json'
curl -i http://localhost:3333/quartos/99 -H 'accept: application/json'
```

```text Em produção
HTTP/1.1 409 Conflict
{"message":"O quarto já está reservado nessas datas"}
HTTP/1.1 404 Not Found
{"message":"Row not found"}
```

O controller fica limpo: a regra **lança**, e a resposta certa sai sozinha. A classe também pode ter os seus próprios métodos `handle` e `report`, quando a resposta for especial.

## A conversa com o visitante

Em desenvolvimento, uma página bonita, a **Youch**, mostra o arquivo, a linha e o pedido. Em produção ela some. Mas olhe isto:

```bash
curl http://localhost:3333/defeito -H 'accept: application/json'
```

```json Em produção, na API
{ "message": "conexão recusada em 10.0.0.5" }
```

O **endereço interno** foi parar no cliente. O Adonis esconde a pilha do erro, e não a mensagem. Feche isso no handler:

```ts app/exceptions/handler.ts
import app from '@adonisjs/core/services/app'
import { type HttpContext, ExceptionHandler } from '@adonisjs/core/http'
import type { StatusPageRange, StatusPageRenderer } from '@adonisjs/core/types/http'

export default class HttpExceptionHandler extends ExceptionHandler {
  protected debug = !app.inProduction
  protected renderStatusPages = app.inProduction

  protected statusPages: Record<StatusPageRange, StatusPageRenderer> = {
    '404': (error, { view }) => view.render('pages/errors/not_found', { error }),
    '500..599': (error, { view }) => view.render('pages/errors/server_error', { error }),
  }

  async handle(error: unknown, ctx: HttpContext) {
    const { status } = this.toHttpError(error)
    const querPagina = ctx.request.accepts(['html', 'json']) === 'html'
    if (app.inProduction && status >= 500 && !querPagina) {
      return ctx.response.status(status).send({
        message: 'Algo deu errado do nosso lado',
        pedido: ctx.request.id(),
      })
    }
    return super.handle(error, ctx)
  }
}
```

```bash
curl http://localhost:3333/defeito -H 'accept: application/json'
```

```json O que o cliente vê agora
{
  "message": "Algo deu errado do nosso lado",
  "pedido": "44a25a66-1210-47a0-8575-67583b132f81"
}
```

O número do pedido também está no [log](/conceitos/logs-no-adonis). A pessoa manda o número, e você acha o caso inteiro.

## Páginas de erro

O `statusPages` do código acima liga cada status a uma tela. Ele vale para quem pede **página**. Uma faixa, como `'500..599'`, cobre vários. Veja a do kit em `resources/views/pages/errors/`.

> [!nao] Não ponha a mensagem na tela
>
> A página recebe o `error`. O modelo do kit mostra só o código, e faz bem. Escrever `error.message` ali traria o vazamento de volta.

> [!sim] Mensagem para gente, código para máquina
>
> `E_QUARTO_OCUPADO` não muda, e o front pode confiar nele. O texto ao lado pode ser reescrito quando você quiser. Para o código aparecer na resposta, inclua-o no `handle`.

> [!atencao] Mande os erros para um serviço
>
> O `report` é o lugar de chamar o Sentry ou parecido: `await super.report(error, ctx)` e, em seguida, o envio. Use `this.shouldReport(this.toHttpError(error))` antes, para não encher o painel com 404.
