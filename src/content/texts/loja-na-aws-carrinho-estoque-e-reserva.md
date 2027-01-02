> [!definicao]
>
> O **carrinho** guarda o que a pessoa quer. A **reserva** tira do estoque o que ela está prestes a pagar, com prazo para devolver. Misturar os dois trava a loja com carrinhos abandonados.

> [!analogia] A mão na cesta e a etiqueta
>
> Olhar a cesta e dizer "acho que vou levar" não a tira da prateleira. No balcão, o atendente cola uma etiqueta: "reservada para a Bia até 14h15". Passou do horário e ela não pagou? A etiqueta sai e a cesta volta. **Uma** cesta volta, mesmo que dois atendentes vejam o relógio.

```animacao
etiqueta-de-reserva-aws
```

## O carrinho

```js api/carrinho.js
// um item por produto: duas abas mexendo em produtos diferentes não se atropelam
export async function somar(carrinho, produto, quantidade) {
  try {
    const { Attributes } = await banco.send(new UpdateCommand({
      TableName, Key: { carrinho, produto },
      UpdateExpression: "ADD quantidade :q SET vence = :v",
      ConditionExpression: "attribute_not_exists(quantidade) OR quantidade <= :max",
      ExpressionAttributeValues: { ":q": quantidade, ":v": em30Dias(), ":max": 20 - quantidade },
      ReturnValues: "ALL_NEW",
    }));
    return Attributes.quantidade;
  } catch (e) {
    if (e.name === "ConditionalCheckFailedException") return null; // passaria de 20
    throw e;
  }
}

export const tirar = (carrinho, produto) => banco.send(new DeleteCommand({ TableName, Key: { carrinho, produto } }));

export async function ver(carrinho) {
  const agora = Math.floor(Date.now() / 1000);
  const { Items } = await banco.send(new QueryCommand({
    TableName, KeyConditionExpression: "carrinho = :c", FilterExpression: "vence > :agora", // o TTL pode levar dias para apagar
    ExpressionAttributeValues: { ":c": carrinho, ":agora": agora },
  }));
  return Items.map(({ produto, quantidade }) => ({ produto, quantidade }));
}
```

```text saída
soma 2 mangas  → 2
soma mais 3    → 5
soma mais 18   → null (passaria de 20)
no carrinho    → [{"produto":7,"quantidade":5},{"produto":9,"quantidade":1}]
tirou o 9      → [{"produto":7,"quantidade":5}]
```

Cada produto é um item próprio, somado com `ADD`. Se o carrinho fosse um texto único, a aba do celular leria, a do computador leria, e a última a gravar apagaria a outra.

O **TTL** apaga carrinhos parados há 30 dias sem nenhum robô de limpeza. A AWS pode levar alguns dias para apagar de fato, e por isso a leitura também confere o prazo.

O carrinho guarda produto e quantidade, **nunca o preço**. O preço é lido na hora de fechar. Se mudou, a loja avisa.

## A reserva

```sql sql/001-loja.sql, estoque e pedido
CREATE TABLE estoque (
  produto bigint PRIMARY KEY REFERENCES produtos,
  livre int NOT NULL CHECK (livre >= 0) -- o banco nunca deixa vender o que não há
);

CREATE TABLE pedidos (
  id uuid PRIMARY KEY,
  cliente text NOT NULL,
  estado text NOT NULL DEFAULT 'reservado' CHECK (estado IN ('reservado', 'pago', 'cancelado')),
  total_centavos int NOT NULL,
  vence_em timestamptz NOT NULL,
  cobranca text
);
CREATE INDEX pedidos_a_vencer ON pedidos (vence_em) WHERE estado = 'reservado';

CREATE TABLE itens (
  pedido uuid REFERENCES pedidos,
  produto bigint REFERENCES produtos,
  quantidade int NOT NULL CHECK (quantidade > 0),
  preco_centavos int NOT NULL,
  PRIMARY KEY (pedido, produto)
);
```

```py funcoes/loja.py, reservar
def reservar(pedido, cliente, itens, minutos=15):
    with transacao() as sql:
        if achado := sql("SELECT total_centavos FROM pedidos WHERE id = :p", p=pedido):
            return {"total_centavos": achado[0][0]}  # a mesma ordem de novo: nada a fazer
        total, linhas = 0, []
        # sempre na mesma ordem: dois carrinhos com os mesmos produtos não se travam
        for item in sorted(itens, key=lambda i: i["produto"]):
            baixou = sql("UPDATE estoque SET livre = livre - :q WHERE produto = :p AND livre >= :q RETURNING livre",
                         p=item["produto"], q=item["quantidade"])
            if not baixou:
                raise SemEstoque(f"produto {item['produto']}")
            preco = sql("SELECT preco_centavos FROM produtos WHERE id = :p AND ativo", p=item["produto"])[0][0]
            total += preco * item["quantidade"]
            linhas.append((item["produto"], item["quantidade"], preco))
        sql("INSERT INTO pedidos (id, cliente, total_centavos, vence_em) VALUES (:p, :c, :t, now() + :m * interval '1 minute')",
            p=pedido, c=cliente, t=total, m=minutos)
        for produto, quantidade, preco in linhas:
            sql("INSERT INTO itens VALUES (:p, :i, :q, :v)", p=pedido, i=produto, q=quantidade, v=preco)
        return {"total_centavos": total}
```

Cinco proteções, na ordem em que aparecem:

1. **O número do pedido já existe?** Devolve o que foi feito antes. O fluxo pode repetir este passo sem medo.
2. **`sorted`**: dois carrinhos com manga e uva pegam sempre a manga primeiro. Em ordens opostas, um esperaria o outro para sempre, e o banco mataria um dos dois.
3. **`AND livre >= :q`**: conferir e baixar em um gesto só.
4. **Falta de um item desfaz os outros**: a transação volta inteira.
5. **O preço vai para o item do pedido**: amanhã ele muda na vitrine, e este pedido não.

Testada com 80 pedidos ao mesmo tempo, cada um com uma cesta de Natal (25 no estoque) e uma cesta pequena (100):

```text saída
reservas feitas:             25
recusadas, sem estoque:      55
cestas de Natal que sobraram: 0
cestas pequenas que sobraram: 75
```

As pequenas que sobraram provam a proteção 4: as 55 vendas recusadas **devolveram** a pequena que já tinham baixado.

## Devolver uma vez só

```py funcoes/loja.py, liberar
def liberar(pedido):
    with transacao() as sql:
        # só quem muda o estado devolve: liberar duas vezes não devolve duas
        if sql("UPDATE pedidos SET estado = 'cancelado' WHERE id = :p AND estado = 'reservado' RETURNING id", p=pedido):
            sql("""UPDATE estoque e SET livre = livre + i.quantidade FROM itens i
                   WHERE i.pedido = :p AND e.produto = i.produto""", p=pedido)
            return {"devolvido": True}
    return {"devolvido": False}
```

Quem consegue mudar o estado de `reservado` para `cancelado` devolve. O segundo encontra o pedido já cancelado e não faz nada:

```text Liberar o mesmo pedido duas vezes
primeira: devolveu
segunda:  nada a fazer
cestas de Natal: 1
```

A mesma ideia protege contra a corrida mais perigosa: o pagamento chegando **no mesmo segundo** em que o prazo vence. Os dois disputam a mudança de estado, e só um ganha.

## Quem devolve se o fluxo falhar

O fluxo sempre termina em confirmar ou liberar. Mesmo assim, uma conferência por dia procura pedidos `reservado` com `vence_em` no passado. O índice `pedidos_a_vencer` existe para ela. Se achar algum, há um defeito para investigar.

A seguir, [pedido e pagamento](/conceitos/loja-na-aws-pedido-e-pagamento-com-step-functions).

> [!atencao] Reservar ao colocar no carrinho
>
> Parece justo com o cliente. Em um dia de promoção, um robô enche mil carrinhos e a loja aparece **esgotada** com o depósito cheio. Reserve só no fechamento, por pouco tempo, e com limite por pessoa.
