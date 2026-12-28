> [!definicao]
>
> O **request** é o objeto que descreve o **pedido** que chegou: endereço, método, cabeçalhos, dados, cookies e IP. Ele só lê. Quem responde é o [response](/conceitos/response-do-adonis).

> [!analogia] O interfone com câmera
>
> Alguém toca. Antes de abrir, você olha a tela: quem é, o que traz na mão, com quem quer falar. Você ainda não fez nada. Só **reuniu informação** para decidir. O request é a tela do interfone.

```animacao
interfone-com-camera-adonisjs
```

## As perguntas mais comuns

```ts start/routes.ts
router.get('/quartos/:id', ({ request }) => ({
  id: request.param('id'),
  filtros: request.qs(),
  pagina: request.input('pagina', 1),
  ordem: request.input('ordem', 'nome'),
  metodo: request.method(),
  caminho: request.url(),
  comFiltros: request.url(true),
  programa: request.header('user-agent', 'desconhecido'),
  ip: request.ip(),
}))
```

```bash
curl -A 'app-da-pousada/1.0' 'http://localhost:3333/quartos/2?pagina=3&vista=lago'
```

```json
{
  "id": "2",
  "filtros": { "pagina": "3", "vista": "lago" },
  "pagina": "3",
  "ordem": "nome",
  "metodo": "GET",
  "caminho": "/quartos/2",
  "comFiltros": "/quartos/2?pagina=3&vista=lago",
  "programa": "app-da-pousada/1.0",
  "ip": "127.0.0.1"
}
```

Repare em três coisas:

- `pagina` chegou como `"3"`, texto. O padrão `1` só entra quando o campo **falta**.
- `ordem` não foi enviada, então valeu o padrão.
- `url()` vem sem os filtros. Para ter tudo, `url(true)`.

## Escolher os campos

```ts start/routes.ts
router.post('/hospedes', ({ request }) => ({
  tudo: request.all(),
  escolhidos: request.only(['nome', 'cidade']),
  semSenha: request.except(['senha']),
}))
```

```bash
curl http://localhost:3333/hospedes \
  -d nome=Bia -d cidade=Lages -d senha=abc123 -d cargo=gerente
```

```json
{
  "tudo": { "nome": "Bia", "cidade": "Lages", "senha": "abc123", "cargo": "gerente" },
  "escolhidos": { "nome": "Bia", "cidade": "Lages" },
  "semSenha": { "nome": "Bia", "cidade": "Lages", "cargo": "gerente" }
}
```

O `curl` com `-d` manda um formulário por POST. Veja o `cargo=gerente`: ninguém pediu, mas ele veio. O `all()` e o `except()` deixam passar. O `only()`, não.

> [!nao] O erro que abre a porta
>
> Escrever `User.create(request.all())` deixa qualquer um virar gerente mandando um campo a mais. Esse ataque se chama **mass assignment**. Use a [validação](/conceitos/validacao-no-adonis), que só devolve os campos declarados.

## Que resposta a pessoa prefere

O navegador conta, nos cabeçalhos, os formatos e os idiomas que aceita:

```ts start/routes.ts
router.get('/ola', ({ request }) => {
  const idioma = request.language(['pt', 'en']) ?? 'pt'
  return { formato: request.accepts(['html', 'json']), idioma }
})
```

```bash
curl -H 'accept-language: en-US,en;q=0.9' http://localhost:3333/ola
```

```json
{ "formato": "json", "idioma": "en" }
```

O `curl` diz que aceita tudo. Mesmo assim o formato foi `json`, porque o kit de API tem um middleware que troca o cabeçalho `accept` de todo pedido. Assim, até os erros saem em JSON.

## O IP atrás de um proxy

Em produção, quase sempre há um [proxy](/conceitos/nginx-como-proxy-reverso) na frente. Para o Adonis, quem ligou foi o proxy. O IP real vem num cabeçalho, o `X-Forwarded-For`, que **qualquer um pode falsificar**.

A opção `trustProxy`, em `config/app.ts`, diz em quem acreditar. Aponte só o endereço do seu proxy, como `trustProxy: '10.0.0.0/8'`. Com `true`, você acredita em todo mundo, e um limite de tentativas por IP deixa de funcionar.

> [!sim] Número do pedido
>
> O `request.id()` devolve um código único. O kit já o envia no cabeçalho `x-request-id` e o coloca nos [logs](/conceitos/logs-no-adonis). Peça esse código a quem reclamar de um erro.

> [!atencao] Visita de mentira
>
> Navegadores buscam páginas **antes** do clique, para parecer rápidos. O `request.prefetch()` responde `true` nesses casos. Use antes de contar uma visualização ou marcar uma mensagem como lida.
