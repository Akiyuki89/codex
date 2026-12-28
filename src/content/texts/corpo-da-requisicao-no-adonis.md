> [!definicao]
>
> O **corpo** é a parte do pedido que carrega dados: o JSON de um aplicativo, os campos de um formulário, uma foto. O **body parser** é o leitor que transforma aqueles bytes em um objeto pronto para usar.

> [!analogia] A separação do lixo reciclável
>
> O caminhão traz tudo em sacos com etiqueta: papel, plástico, vidro. A etiqueta decide a esteira. Saco sem etiqueta conhecida não entra em esteira nenhuma, e saco maior que a boca da máquina é recusado. A etiqueta do pedido se chama `content-type`.

```animacao
sacos-da-reciclagem-adonisjs
```

## Os três formatos

| `content-type` | Quem manda | O que chega |
| --- | --- | --- |
| `application/json` | Aplicativos e JavaScript | Textos, números, listas |
| `application/x-www-form-urlencoded` | Formulário comum | Só texto |
| `multipart/form-data` | Formulário com arquivo | Texto e arquivos |

O leitor já vem ligado em `start/kernel.ts`. Vamos espiar o que ele entrega:

```ts start/routes.ts
router.post('/espiar', ({ request }) => ({
  leitor: request.bodyType,
  corpo: request.body(),
}))
```

```bash
curl http://localhost:3333/espiar \
  -H 'content-type: application/json' \
  -d '{"nome":"  Ana  ","pessoas":2,"obs":""}'

curl http://localhost:3333/espiar -d 'nome=  Ana  &pessoas=2&obs='
```

```text Saída
{"leitor":"json","corpo":{"nome":"Ana","pessoas":2,"obs":null}}
{"leitor":"urlencoded","corpo":{"nome":"Ana","pessoas":"2","obs":null}}
```

Duas diferenças e duas ajudas:

- No JSON, `pessoas` é o número 2. No formulário, é o texto `"2"`. Quem converte é a [validação](/conceitos/validacao-no-adonis).
- Os espaços em volta de `Ana` sumiram.
- O campo vazio virou `null`, que é o que o banco espera de “não preenchido”.

## Quando o corpo é recusado

Um JSON cortado no meio, e depois um grande demais:

```bash
curl -o /dev/null -w '%{http_code}\n' http://localhost:3333/espiar \
  -H 'content-type: application/json' -d '{"nome":'

node -e "console.log(JSON.stringify({ a: 'x'.repeat(1_100_000) }))" > grande.json
curl -o /dev/null -w '%{http_code}\n' http://localhost:3333/espiar \
  -H 'content-type: application/json' --data-binary @grande.json
```

```text Saída
400
413
```

400 é “não entendi”. 413 é “grande demais”. O limite padrão é 1 MB para JSON e formulário, e o kit define 20 MB para envio com arquivos. A sua rota nem chega a rodar.

## Mudar os limites

```ts config/bodyparser.ts
json: {
  convertEmptyStringsToNull: true,
  limit: '200kb',
  types: ['application/json'],
},
```

Um limite menor protege a memória. Se uma rota só precisa de textos curtos, 1 MB já é muito.

## Erro comum: o corpo que chega vazio

```bash
curl http://localhost:3333/espiar -H 'content-type: text/csv' -d 'Ana,2'
curl http://localhost:3333/espiar -X POST -H 'content-type: application/xml' -d '<a/>'
```

```text Saída
{"leitor":"raw","corpo":{}}
{"leitor":"unknown","corpo":{}}
```

Nenhum erro, e nenhum dado. A etiqueta não combinou com um leitor de objetos. O caso mais comum é esquecer o `content-type: application/json` no `fetch`.

O que é `text/…` cai no leitor `raw`, e o texto original fica em `request.raw()` para você interpretar. Para outros formatos, amplie a lista na configuração, com `raw: { types: ['text/*', 'application/xml'] }`.

> [!sim] Assinatura de pagamento
>
> Um serviço que avisa “pagou” assina o texto **original** do corpo. Confira a assinatura com `request.raw()`, e não com o objeto já lido: um espaço a menos muda tudo.

> [!atencao] GET não tem corpo
>
> O leitor só abre o corpo de POST, PUT, PATCH, DELETE e QUERY. Mandar JSON num GET não funciona, e alguns proxies descartam. Filtro longo? Use o método `QUERY`, que nasceu para isso.
