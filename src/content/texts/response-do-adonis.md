> [!definicao]
>
> O **response** é o objeto que monta a **resposta**. Ela tem três partes: o **status**, um número que resume o resultado; os **cabeçalhos**, que são informações extras; e o **corpo**, o conteúdo.

> [!analogia] O cartão do juiz
>
> No futebol, o juiz levanta um cartão e o estádio inteiro entende, antes de qualquer explicação. Amarelo é uma coisa, vermelho é outra. Depois ele conversa e detalha. O **status** é o cartão: 2xx deu certo, 4xx foi erro de quem pediu, 5xx foi erro nosso. O **corpo** é a explicação.

```animacao
cartao-do-juiz-adonisjs
```

## Responder com o status certo

```ts start/routes.ts
import Quarto from '#models/quarto'

router.get('/quartos/:id', async ({ params, response }) => {
  const quarto = await Quarto.find(params.id)
  if (!quarto) {
    return response.notFound({ mensagem: 'Quarto não encontrado' })
  }
  return { id: quarto.id, nome: quarto.nome }
})

router.delete('/quartos/:id', async ({ params, response }) => {
  const quarto = await Quarto.findOrFail(params.id)
  await quarto.delete()
  return response.noContent()
})
```

```bash
curl -w '%{http_code}' http://localhost:3333/quartos/2
curl -w '%{http_code}' http://localhost:3333/quartos/99
curl -w '%{http_code}' -X DELETE http://localhost:3333/quartos/4
```

```text Saída
{"id":2,"nome":"Ipê"}  200
{"mensagem":"Quarto não encontrado"}  404
204
```

O `noContent` responde 204, sem corpo. Os atalhos que você mais vai usar:

| Atalho | Status | Quando |
| --- | --- | --- |
| `response.ok(corpo)` | 200 | Deu certo |
| `response.created(corpo)` | 201 | Algo foi criado |
| `response.noContent()` | 204 | Feito, nada a mostrar |
| `response.badRequest(corpo)` | 400 | Pedido mal formado |
| `response.unauthorized(corpo)` | 401 | Não sei quem é você |
| `response.forbidden(corpo)` | 403 | Sei quem é, e não pode |
| `response.notFound(corpo)` | 404 | Não existe |
| `response.conflict(corpo)` | 409 | Bate com outra coisa, como datas ocupadas |

Para outro número, `response.status(202)`. Devolver `null` também vira 204.

## Mandar para outro endereço

```ts start/routes.ts
router.get('/reservar', ({ response }) => response.redirect().toPath('/entrar'))
router.get('/site-antigo', ({ response }) => {
  return response.redirect().status(301).toPath('/')
})
router.get('/voltar', ({ response }) => response.redirect().back('/inicio'))
```

```bash
for r in 'reservar?quarto=2' site-antigo voltar; do
  curl -o /dev/null -w '%{http_code} %{redirect_url}\n' "http://localhost:3333/$r"
done
```

```text Saída
302 http://localhost:3333/entrar?quarto=2
301 http://localhost:3333/
302 http://localhost:3333/inicio
```

O `?quarto=2` foi junto no redirecionamento. O kit liga isso com `forwardQueryString`; para um caso só, desligue com `.withQs(false)`. O `back` volta para a página anterior, e só aceita endereços do seu próprio site. O texto entre parênteses vale quando não há anterior.

> [!nao] Redirecionar para onde o usuário mandou
>
> Evite `redirect().toPath(request.input('para'))`. Alguém monta um link com o seu domínio que joga a vítima num site falso. Prefira o nome de uma rota sua.

## Entregar um arquivo

```ts start/routes.ts
import app from '@adonisjs/core/services/app'

router.get('/regras-da-casa', ({ response }) => {
  return response.attachment(app.makePath('regras.txt'), 'regras-da-pousada.txt')
})
```

```bash
curl -D - http://localhost:3333/regras-da-casa
```

```text Resposta (cabeçalhos do arquivo)
HTTP/1.1 200 OK
x-content-type-options: nosniff
content-disposition: attachment; filename=regras-da-pousada.txt
content-type: text/plain; charset=utf-8
content-length: 25
Silencio depois das 22h.
```

O `attachment` pede ao navegador que **baixe** com aquele nome. O `response.download` só envia, e o navegador decide se mostra. Os dois mandam o arquivo aos poucos, sem encher a memória. Nunca monte o caminho com um texto vindo do usuário: `../../.env` também é um caminho.

## Cabeçalhos

Use `response.header('cache-control', 'no-store')` para definir um. Os de segurança já vêm do [Shield](/conceitos/shield-no-adonis).

> [!atencao] Nada sai antes da hora
>
> Quando você devolve um valor, o Adonis guarda a resposta e só envia depois que todos os [middlewares](/conceitos/middleware-do-adonis) terminam. Por isso um middleware ainda consegue acrescentar um cabeçalho depois da rota. Se você responder duas vezes, vale a primeira: `response.send(a)` seguido de `return b` entrega `a`.
