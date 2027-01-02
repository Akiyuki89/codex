> [!definicao]
>
> O **AppSync** é um servidor de [GraphQL](/conceitos/o-que-e-graphql) cuidado pela AWS. Você escreve o **schema**, que descreve os dados, e liga cada campo a uma fonte: uma tabela do DynamoDB, uma [Lambda](/conceitos/gatilhos-da-lambda), um banco Aurora, uma API da internet. Ele recebe as consultas, busca nas fontes e monta a resposta.

> [!analogia] O bufê por quilo
>
> No prato feito, vem tudo, queira ou não: arroz, feijão, bife e um ovo que fica no prato. No **bufê**, cada um passa com a bandeja e pega **só o que vai comer**, de várias travessas, em uma volta só. Quem repõe as travessas não precisa saber quem come o quê. E, se sai uma fornada nova, a atendente **avisa as mesas** que pediram para ser avisadas.

```animacao
bufe-por-quilo-aws
```

## As peças

```graphql schema.graphql
type Produto {
  id: ID!
  nome: String!
  preco: Float!
}

type Pedido {
  id: ID!
  cliente: String!
  situacao: String!
  produtos: [Produto!]!
}

type Query {
  pedido(id: ID!): Pedido
}

type Mutation {
  mudarSituacao(id: ID!, situacao: String!): Pedido
}

type Subscription {
  aoMudarSituacao(id: ID!): Pedido
    @aws_subscribe(mutations: ["mudarSituacao"])
}
```

**Uma consulta por dentro**

```fluxo
Cliente pede pedido(id 812) com nome dos produtos | uma chamada HTTPS
Autorização | token do Cognito, OIDC, IAM, chave ou Lambda
Resolvedor de pedido | lê a tabela de pedidos
Resolvedor de produtos | só roda se o campo foi pedido
Resposta | com a mesma forma da pergunta
```

Aquela linha `@aws_subscribe` faz toda a parte ao vivo. Quando alguém chama a mutação, quem assinou aquele pedido recebe o resultado, por uma conexão aberta que o AppSync mantém.

## Um resolvedor

É um arquivo com duas funções: `request` diz o que buscar, e `response` trata o que voltou.

```js pedido.js
import { util } from "@aws-appsync/utils";

export function request(ctx) {
  return {
    operation: "GetItem",
    key: util.dynamodb.toMapValues({ id: ctx.args.id }),
  };
}

export function response(ctx) {
  if (ctx.error) util.error(ctx.error.message, ctx.error.type);
  const pedido = ctx.result;
  if (!pedido) return null;
  if (pedido.dono !== ctx.identity.sub) util.unauthorized();
  return pedido;
}
```

A penúltima linha responde à pergunta que o token sozinho não responde: **este pedido é desta pessoa?**

Para ver o resolvedor trabalhar sem uma conta, trocamos a biblioteca da AWS por uma imitação de dez linhas:

```text saída
request  -> {"operation":"GetItem","key":{"id":{"S":"812"}}}
Ana      -> {"id":"812","dono":"ana","situacao":"separando"}
Bruno    -> Unauthorized
```

Essa linguagem parece JavaScript, e é um **pedaço** dele, chamado `APPSYNC_JS`. Não há `async`, `try`, `throw` nem acesso à rede. Não é a Lambda: não tem partida a frio, e não se paga pela execução. Regra que não couber nela vai para uma Lambda, ligada como outra fonte qualquer.

O registro da API, em um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack):

```bash criar.sh
aws appsync create-graphql-api --name quitanda \
  --authentication-type AMAZON_COGNITO_USER_POOLS \
  --user-pool-config userPoolId=sa-east-1_Ab12Cd34E,awsRegion=sa-east-1,defaultAction=ALLOW \
  --query 'graphqlApi.[name,authenticationType]' --output text
```

```text saída
quitanda	AMAZON_COGNITO_USER_POOLS
```

## O problema das N consultas

Vinte pedidos na tela, cada um com os seus produtos: uma leitura para a lista e **vinte** para os produtos. É o [N+1](/conceitos/o-que-o-graphql-nao-resolve). No AppSync, há dois remédios: `BatchGetItem` no DynamoDB, e o modo em lote da Lambda, em que até 2.000 itens chegam juntos em uma chamada só.

## Limites e preço

| | |
| --- | --- |
| Tempo máximo de uma consulta | 30 segundos |
| Funções em sequência em um resolvedor | 10 |
| Resolvedores em um pedido | 10.000 |
| Resposta de assinatura | Entregue a quem está ligado. Quem estava fora **perdeu** |

Na lista oficial de São Paulo, em 1º de janeiro de 2027: US$ 4,00 por milhão de consultas e mutações, US$ 2,00 por milhão de avisos ao vivo entregues e US$ 0,08 por milhão de minutos de conexão. O cache, opcional, parte de US$ 0,044 por hora. Três milhões de consultas e um milhão de avisos dão cerca de US$ 14, fora o banco.

O custo que assusta é a assinatura larga. Uma mudança que avisa **dez mil** telas conta dez mil avisos.

## AppSync Events

É outro produto, com o mesmo nome. Não há GraphQL nem schema: há **canais**, como `/entregas/812`, e quem assina recebe o que se publica. É a troca direta para quem quer tempo real sem [cuidar de conexões](/conceitos/rest-api-http-api-e-websocket-api-no-api-gateway). Custa US$ 1,00 por milhão de operações e US$ 0,08 por milhão de minutos de conexão.

```ramos
O que eu preciso?
Telas diferentes pedindo pedaços diferentes dos mesmos dados -> AppSync com GraphQL
Só avisar telas abertas -> AppSync Events
API comum, com parceiros de fora -> API Gateway
GraphQL com plugins, federação ou regras muito próprias -> Um servidor seu em contêiner
```

## Antes de abrir ao público

- A **chave de API** do AppSync é para testes. Vence em até 365 dias e vai dentro do aplicativo, à vista de qualquer um.
- Limite a **profundidade** e a quantidade de resolvedores por consulta, e desligue a introspecção em produção. Sem isso, uma consulta encadeada custa caro com um pedido só.
- A autorização é por **campo**. Um tipo novo herda a regra padrão da API. Confira-a, como no [GraphQL em geral](/conceitos/autorizacao-no-graphql).

> [!nao] Erro vem com código 200
>
> No GraphQL, a resposta traz `data` e `errors` lado a lado, e o HTTP diz 200. Alarme que só olha 5XX fica cego. Acompanhe também os erros que o AppSync publica nas métricas e nos registros.

> [!atencao] GraphQL não é o próximo nível do REST
>
> É outra troca. Com uma tela só e dados estáveis, o REST é menor, guarda em cache sem esforço, e todo mundo conhece. A conversa completa está em [GraphQL ou REST](/conceitos/graphql-ou-rest).
