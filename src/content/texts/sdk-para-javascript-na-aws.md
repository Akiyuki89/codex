> [!definicao]
>
> Um **SDK** é uma biblioteca que transforma uma função do seu programa em um pedido para a AWS. O **SDK para JavaScript** faz isso no Node.js e no navegador: assina o pedido, tenta de novo quando a rede falha e devolve um objeto comum.

> [!analogia] O intérprete da feira
>
> A Jandira foi comprar de um produtor japonês. Ela fala português, ele responde em japonês, e no meio há um **intérprete**. Ele traduz, sabe a hora de repetir mais alto e conhece a etiqueta: assinatura, carimbo, reverência. A Jandira cuida do que quer comprar.

```animacao
interprete-da-feira-aws
```

## Sem ele

Por baixo, a AWS é HTTP. Dá para chamar com `fetch`, mas cada pedido precisa de uma [assinatura](/conceitos/assinatura-sigv4-passo-a-passo) calculada com a credencial, a data e o corpo. O SDK faz essa conta a cada chamada.

## Instalar só o necessário

```bash trecho
npm install @aws-sdk/client-s3 @aws-sdk/client-dynamodb @aws-sdk/lib-dynamodb
```

Cada serviço tem o seu pacote. Uma função que só fala com o S3 carrega só o S3, e por isso sobe mais depressa. Use o **Node.js 22** ou mais novo: o suporte do SDK ao Node 20 termina em janeiro de 2027.

## O formato de toda chamada

**As três peças**

```fluxo
Cliente | new S3Client({}): conexão, região e credencial
Comando | new PutObjectCommand({…}): o que você quer
send | assina, envia, tenta de novo e devolve a resposta
```

```js recibo.js
import { S3Client, PutObjectCommand, GetObjectCommand, NoSuchKey } from "@aws-sdk/client-s3";

const s3 = new S3Client({});              // um só, fora das funções
const Bucket = "quitanda-recibos";

export async function guardar(pedido, texto) {
  await s3.send(new PutObjectCommand({
    Bucket, Key: `${pedido}.txt`, Body: texto, ContentType: "text/plain; charset=utf-8",
  }));
}

export async function ler(pedido) {
  try {
    const r = await s3.send(new GetObjectCommand({ Bucket, Key: `${pedido}.txt` }));
    return await r.Body.transformToString();
  } catch (e) {
    if (e instanceof NoSuchKey) return null;   // não existe: caso normal
    throw e;                                   // o resto é problema de verdade
  }
}
```

```js usar.js
import { guardar, ler } from "./recibo.js";

await guardar("812", "2 kg de manga, R$ 18,00");
console.log(await ler("812"));
console.log(await ler("999"));
```

O resultado:

```text saída de node usar.js
2 kg de manga, R$ 18,00
null
```

(Rodando contra um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack). O mesmo código, sem mudar nada, fala com a AWS.)

Não há região nem chave no código. As duas vêm de fora, pela [ordem de busca](/conceitos/credenciais-a-ordem-de-busca-na-aws).

O corpo do S3 chega como uma **corrente** de dados, e não como texto. `transformToString()` junta tudo na memória. Para arquivo grande, ligue a corrente direto em um arquivo ou na resposta.

## DynamoDB sem as letras

O DynamoDB guarda o tipo junto do valor: `{ "total": { "N": "79.9" } }`. O pacote `lib-dynamodb` faz a conversão:

```js pedidos.js
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand, GetCommand } from "@aws-sdk/lib-dynamodb";

const banco = DynamoDBDocumentClient.from(new DynamoDBClient({}), {
  marshallOptions: { removeUndefinedValues: true },
});

const novo = { id: "812", cliente: "Bia", total: 79.9, observacao: undefined };
const gravar = () => banco.send(new PutCommand({
  TableName: "Pedidos", Item: novo, ConditionExpression: "attribute_not_exists(id)",
}));

await gravar();
const { Item } = await banco.send(new GetCommand({ TableName: "Pedidos", Key: { id: "812" } }));
console.log(Item);

try { await gravar(); }
catch (e) { console.log(e.name, e.$metadata.httpStatusCode, "tentativas:", e.$metadata.attempts); }
```

O resultado:

```text saída de node pedidos.js
{ id: '812', cliente: 'Bia', total: 79.9 }
ConditionalCheckFailedException 400 tentativas: 1
```

Sem `removeUndefinedValues`, o campo vazio faria a gravação falhar. O segundo `gravar()` mostra o que há em todo erro: **`e.name`** diz o tipo e **`e.$metadata`** traz o código HTTP, o número de tentativas e o `requestId` que o suporte pede.

## Da versão 2 para a 3

| Versão 2 (encerrada em 8 de setembro de 2025) | Versão 3 |
|---|---|
| `require("aws-sdk")`, tudo junto | um pacote por serviço |
| `s3.getObject(p).promise()` | `s3.send(new GetObjectCommand(p))` |
| `e.code` | `e.name` |
| `r.Body.toString()` | `await r.Body.transformToString()` |
| `DocumentClient` | `DynamoDBDocumentClient` |

Erro comum na troca: `if (e.code === "NoSuchKey")` continua no código, nunca é verdadeiro, e o caso normal vira falha.

## No navegador e na Lambda

Na Lambda, o SDK 3 já vem no ambiente do Node. Mesmo assim, empacote o seu com o `esbuild`: a versão fica fixa e a função sobe mais depressa. No navegador, **nunca** ponha credencial. Peça ao seu servidor um [endereço assinado](/conceitos/links-temporarios-presigned-urls-no-s3) e mande o arquivo com `fetch`.

## Quando não usar

Para criar infraestrutura, use [CDK](/conceitos/aws-cdk) ou Terraform. Para uma tarefa de uma linha, a CLI resolve. O SDK é para o que o **programa** faz enquanto roda. Ele não custa nada; os pedidos custam o preço de cada serviço.

> [!atencao] Cliente novo a cada pedido
>
> `new S3Client({})` dentro da função da rota abre conexão, procura credencial e joga tudo fora no fim. Com mil pessoas, a conta vira lentidão e erro de conexão esgotada. Crie fora, uma vez, e reutilize.
