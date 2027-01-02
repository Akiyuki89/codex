> [!definicao]
>
> A API é **uma função** que recebe um evento e devolve uma resposta. O **API Gateway** atende a internet, confere o crachá e transforma cada pedido HTTP em um evento. A função só existe enquanto há pedido.

> [!analogia] O balcão do cartório
>
> O segurança da porta confere o documento e **cola uma etiqueta** na pessoa com o nome. O atendente não pergunta "quem é você?": lê a etiqueta. Se alguém disser "sou o Bento", mas a etiqueta diz Ana, vale a etiqueta.

```animacao
balcao-do-cartorio-aws
```

## As rotas

| Rota | Quem pode | O que faz |
|---|---|---|
| `GET /api/ofertas` | fornecedor | as **minhas** ofertas |
| `POST /api/ofertas` | fornecedor | cria uma oferta |
| `DELETE /api/ofertas/{dia}/{id}` | dono da oferta | cancela |
| `GET /api/dias/{dia}/ofertas` | compradores | todas do dia |

## A função

```ts api/handler.ts
export async function handler(evento: APIGatewayProxyEventV2WithJWTAuthorizer) {
  const inicio = Date.now();
  const { jwt } = evento.requestContext.authorizer;
  const fornecedor = String(jwt.claims.sub); // quem é a pessoa vem do token, nunca do corpo
  const comprador = String(jwt.claims["cognito:groups"] ?? "").replace(/[[\]]/g, "").split(" ").includes("compradores");
  let resposta: APIGatewayProxyStructuredResultV2;
  try {
    switch (evento.routeKey) {
      case "GET /api/ofertas":
        resposta = json(200, await ofertas.minhas(fornecedor, evento.queryStringParameters?.depois));
        break;
      case "POST /api/ofertas": {
        const { erros, dados } = lerOferta(evento.body);
        resposta = erros.length ? json(400, { erro: "campos inválidos", campos: erros }) : json(201, await ofertas.criar(fornecedor, dados));
        break;
      }
      case "DELETE /api/ofertas/{dia}/{id}":
        await ofertas.cancelar(fornecedor, evento.pathParameters!.dia!, evento.pathParameters!.id!);
        resposta = json(204);
        break;
      case "GET /api/dias/{dia}/ofertas":
        resposta = comprador ? json(200, await ofertas.doDia(evento.pathParameters!.dia!)) : json(403, { erro: "só para compradores" });
        break;
      default:
        resposta = json(404, { erro: "não existe" });
    }
  } catch (erro) {
    const e = erro as Error;
    if (e.name === "ConditionalCheckFailedException") resposta = json(404, { erro: "oferta não encontrada ou já cancelada" });
    else if (e instanceof SyntaxError) resposta = json(400, { erro: "corpo não é JSON" });
    else { console.error(JSON.stringify({ rota: evento.routeKey, erro: e.name, mensagem: e.message })); resposta = json(500, { erro: "erro interno" }); }
  }
  console.log(JSON.stringify({ rota: evento.routeKey, codigo: resposta.statusCode, ms: Date.now() - inicio, pedido: evento.requestContext.requestId }));
  return resposta;
}
```

Três escolhas merecem atenção.

**`fornecedor` sai do crachá.** O corpo pode dizer `"fornecedor": "bento"` à vontade: o código nem olha.

**O dono entra na chave da busca.** Para cancelar, a função procura "a oferta X **do fornecedor Y**". Se a Ana tentar cancelar a do Bento, o banco não acha nada, e a resposta é 404. Responder "existe, mas não é sua" já seria contar um segredo.

**O erro inesperado não vaza.** A pessoa recebe "erro interno", e o motivo completo vai para o log com o número do pedido.

## Validar antes de gravar

```ts api/handler.ts, a conferência
function lerOferta(texto: string | undefined) {
  const c = JSON.parse(texto ?? "{}");
  const erros: string[] = [];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(c.dia)) erros.push("dia");
  if (typeof c.produto !== "string" || !/^[\p{L} ]{2,40}$/u.test(c.produto)) erros.push("produto");
  if (!Number.isInteger(c.quilos) || c.quilos < 1 || c.quilos > 10_000) erros.push("quilos");
  if (!Number.isInteger(c.centavosPorQuilo) || c.centavosPorQuilo < 1) erros.push("centavosPorQuilo");
  return { erros, dados: { dia: c.dia, produto: c.produto, quilos: c.quilos, centavosPorQuilo: c.centavosPorQuilo } };
}
```

A função devolve **só os quatro campos conhecidos**. Um campo a mais no corpo não chega ao banco. Com muitas rotas, troque isto por uma biblioteca de esquemas, como o Zod.

O preço é um número **inteiro de centavos**. Com vírgula, 0,1 + 0,2 não dá 0,3, e um dia a conta não fecha.

## A ligação no CDK

```ts infra/pilha.ts, a função
// API
const funcao = new Function(this, "Ofertas", {
  runtime: Runtime.NODEJS_24_X,
  architecture: Architecture.ARM_64,
  handler: "handler.handler",
  code: Code.fromAsset("dist-api"),
  memorySize: 512,
  timeout: Duration.seconds(5),
  tracing: Tracing.ACTIVE,
  environment: { TABELA: tabela.tableName },
  logGroup: new LogGroup(this, "Registros", { retention: RetentionDays.ONE_MONTH }),
});

tabela.grant(funcao, "dynamodb:PutItem", "dynamodb:Query", "dynamodb:UpdateItem"); // sem Scan, sem DeleteItem
```

```ts infra/pilha.ts, as rotas
const api = new HttpApi(this, "Api", {
  defaultAuthorizer: new HttpJwtAuthorizer("Login", pessoas.userPoolProviderUrl, { jwtAudience: [aplicativo.userPoolClientId] }),
});
const ligacao = new HttpLambdaIntegration("LigarOfertas", funcao);
api.addRoutes({ path: "/api/ofertas", methods: [HttpMethod.GET, HttpMethod.POST], integration: ligacao });
api.addRoutes({ path: "/api/ofertas/{dia}/{id}", methods: [HttpMethod.DELETE], integration: ligacao });
api.addRoutes({ path: "/api/dias/{dia}/ofertas", methods: [HttpMethod.GET], integration: ligacao });
```

- **512 MB**: a Lambda dá processador na proporção da memória. Com 128 MB, a função demora mais e pode custar o mesmo.
- **5 segundos**: esta API responde em milissegundos. Se passar de 5, algo travou, e é melhor falhar logo.
- **ARM**: a mesma função, com o segundo de uso 20% mais barato.
- **Um mês de log**: sem dizer o prazo, a AWS guarda para sempre e cobra para sempre.

## Um pacote pequeno liga mais rápido

```text Tamanho do pacote
handler.mjs: 3.1 KB
```

O `esbuild` junta tudo em um arquivo. O SDK da AWS ficou **de fora**, porque já vem no ambiente da Lambda. Se a sua empresa exige versão travada, inclua o SDK no pacote: ele cresce, e a versão passa a ser sua responsabilidade.

O primeiro pedido depois de um tempo parado paga a **partida fria**. Para funções Node pequenas, costuma ser uma fração de segundo. Como medir e reduzir está em [partida fria](/conceitos/cold-start-da-lambda).

## Um endereço só

O CloudFront manda `/api/*` para o API Gateway sem guardar nada:

```ts infra/pilha.ts, o desvio da API
additionalBehaviors: {
  "/api/*": {
    origin: new HttpOrigin(`${api.apiId}.execute-api.${this.region}.amazonaws.com`),
    viewerProtocolPolicy: cf.ViewerProtocolPolicy.HTTPS_ONLY,
    allowedMethods: cf.AllowedMethods.ALLOW_ALL,
    cachePolicy: cf.CachePolicy.CACHING_DISABLED,
    originRequestPolicy: cf.OriginRequestPolicy.ALL_VIEWER_EXCEPT_HOST_HEADER,
  },
},
```

`ALL_VIEWER_EXCEPT_HOST_HEADER` repassa tudo **menos o nome do site**. O API Gateway usa esse nome para saber qual API é, e recusaria o da quitanda com um 403 difícil de entender.

A seguir, [os dados](/conceitos/spa-com-lambda-dados-no-dynamodb).

> [!atencao] Uma função para cada rota desde o primeiro dia
>
> Quatro rotas viram quatro funções, quatro publicações e quatro partidas frias. Separe quando houver motivo: uma rota que precisa de muito mais memória, de outra permissão ou de outra equipe. Antes disso, é trabalho sem retorno.
