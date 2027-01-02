> [!definicao]
>
> No banco relacional, você guarda os dados e **depois** pensa nas perguntas. No **DynamoDB** é o contrário: as perguntas vêm primeiro, e a tabela é montada para responder cada uma com uma leitura direta.

> [!analogia] As caixas etiquetadas
>
> O Rui guarda as ofertas em caixas. Uma caixa por **fornecedor**, com os papéis em ordem de data. Para saber as ofertas da Ana, ele abre uma caixa só. Mas às cinco da manhã a pergunta é outra: "o que temos para **hoje**?". Ele não abre as 200 caixas: mantém uma segunda fileira, com uma caixa por **dia**.

```animacao
caixas-etiquetadas-aws
```

## As perguntas

| Quem | Pergunta | Como responder |
|---|---|---|
| Fornecedor | minhas ofertas, da mais nova para a mais antiga | tabela: `pk` = eu |
| Comprador | ofertas do dia, por produto e preço | índice: `gsi1pk` = o dia |
| Fornecedor | cancelar **esta** oferta | tabela: chave completa |

Se surgir "quanto a Ana vendeu no ano, por produto", esta tabela não responde bem. Isso é relatório, e o caminho é exportar para o S3 e usar o [Athena](/conceitos/particoes-parquet-e-custo-no-athena).

## O item

```json uma oferta guardada
{
  "pk": "FORN#ana",
  "sk": "OFERTA#2027-01-05#8c1f…",
  "gsi1pk": "DIA#2027-01-05",
  "gsi1sk": "manga#00000390",
  "produto": "manga",
  "quilos": 80,
  "centavosPorQuilo": 390,
  "estado": "aberta"
}
```

Leia a chave como um endereço. `pk` é a caixa. `sk` é a posição dentro dela: como começa pela data, os papéis já ficam em ordem.

O preço no `gsi1sk` leva **zeros à esquerda** porque a ordem é de texto. Sem eles, `1050` viria antes de `390`, já que o `1` vem antes do `3`.

## As três operações

```ts api/ofertas.ts
export async function criar(fornecedor: string, dados: Pick<Oferta, "dia" | "produto" | "quilos" | "centavosPorQuilo">): Promise<Oferta> {
  const oferta: Oferta = { id: randomUUID(), estado: "aberta", ...dados };
  await banco.send(new PutCommand({
    TableName: tabela,
    Item: {
      pk: `FORN#${fornecedor}`, sk: `OFERTA#${dados.dia}#${oferta.id}`,
      gsi1pk: `DIA#${dados.dia}`, gsi1sk: `${dados.produto}#${String(dados.centavosPorQuilo).padStart(8, "0")}`,
      fornecedor, ...oferta,
    },
    ConditionExpression: "attribute_not_exists(pk)",
  }));
  return oferta;
}

const limpar = (itens: Record<string, unknown>[] = []) => itens.map(({ pk, sk, gsi1pk, gsi1sk, ...resto }) => resto);

// as minhas ofertas, da mais nova para a mais antiga, em páginas
export async function minhas(fornecedor: string, depoisDe?: string) {
  const r = await banco.send(new QueryCommand({
    TableName: tabela,
    KeyConditionExpression: "pk = :f AND begins_with(sk, :o)",
    ExpressionAttributeValues: { ":f": `FORN#${fornecedor}`, ":o": "OFERTA#" },
    ScanIndexForward: false, Limit: 20,
    ExclusiveStartKey: depoisDe ? { pk: `FORN#${fornecedor}`, sk: depoisDe } : undefined,
  }));
  return { ofertas: limpar(r.Items), proxima: r.LastEvaluatedKey?.sk as string | undefined };
}

// as ofertas de um dia, de todos os fornecedores, da mais barata para a mais cara em cada produto
export async function doDia(dia: string) {
  const r = await banco.send(new QueryCommand({
    TableName: tabela, IndexName: "gsi1",
    KeyConditionExpression: "gsi1pk = :d", ExpressionAttributeValues: { ":d": `DIA#${dia}` },
  }));
  return limpar(r.Items);
}

export async function cancelar(fornecedor: string, dia: string, id: string) {
  await banco.send(new UpdateCommand({
    TableName: tabela,
    Key: { pk: `FORN#${fornecedor}`, sk: `OFERTA#${dia}#${id}` },
    UpdateExpression: "SET estado = :c REMOVE gsi1pk, gsi1sk",
    ConditionExpression: "estado = :a",
    ExpressionAttributeValues: { ":c": "cancelada", ":a": "aberta" },
  }));
}
```

O resultado de verdade, com três ofertas e um cancelamento:

```text Ofertas do dia, antes e depois
antes:
abacaxi     520  caio
manga       390  ana
manga      1050  bento

depois de a Ana cancelar:
abacaxi     520  caio
manga      1050  bento

na lista da Ana: manga (cancelada)
cancelar de novo: ConditionalCheckFailedException
```

O cancelamento usa um truque bonito: ele **remove** `gsi1pk` e `gsi1sk`. Item sem a chave do índice não aparece no índice. A oferta some da tela do Rui e continua na história da Ana.

A condição `estado = :a` impede cancelar duas vezes, sem ler antes.

## Páginas

Cada consulta devolve até 20 itens e a chave de onde parou. O front manda essa chave de volta em `?depois=`:

```text saída
45 ofertas em páginas de 20, 20, 5
```

Não existe "ir para a página 7" nem contagem total barata. O desenho da tela precisa combinar com isso: um botão "ver mais" serve, uma barra com números não.

## A tabela no CDK

```ts infra/pilha.ts, a tabela
// dados
const tabela = new dynamodb.TableV2(this, "Tabela", {
  partitionKey: { name: "pk", type: dynamodb.AttributeType.STRING },
  sortKey: { name: "sk", type: dynamodb.AttributeType.STRING },
  billing: dynamodb.Billing.onDemand(),
  pointInTimeRecoverySpecification: { pointInTimeRecoveryEnabled: true },
  deletionProtection: true,
  removalPolicy: RemovalPolicy.RETAIN,
  globalSecondaryIndexes: [{
    indexName: "gsi1",
    partitionKey: { name: "gsi1pk", type: dynamodb.AttributeType.STRING },
    sortKey: { name: "gsi1sk", type: dynamodb.AttributeType.STRING },
  }],
});
```

- **`onDemand`**: paga por leitura e escrita, sem prever nada.
- **Recuperação por horário**: volta a tabela a qualquer segundo dos últimos 35 dias, em uma tabela **nova**.
- **Proteção e `RETAIN`**: apagar a pilha não apaga os dados.

## Cuidado com o dia quente

Todas as ofertas de um dia caem na mesma partição do índice. Uma partição aguenta 1.000 escritas de 1 KB por segundo. Com 200 fornecedores, sobra muito. Com 200 mil, o índice precisaria ser [espalhado](/conceitos/particao-quente-e-como-espalhar-no-dynamodb).

A seguir, [login e permissões](/conceitos/spa-com-lambda-login-permissoes-e-cors).

> [!atencao] Varrer a tabela e filtrar depois
>
> `Scan` com filtro parece funcionar com 50 itens. Ele lê a **tabela inteira**, cobra por tudo o que leu e só então joga fora o que não serve. Com um milhão de itens, a tela demora e a conta assusta. Neste projeto, a função nem tem permissão de `Scan`: se alguém escrever, falha no teste.
