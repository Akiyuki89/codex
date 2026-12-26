> [!definicao]
>
> Uma mutation é **idempotente** quando executá-la duas vezes tem o **mesmo efeito** de executá-la uma vez.

> [!analogia] O botão do elevador
>
> Apertar cinco vezes não chama cinco elevadores. Já o caixa que passa o cartão cinco vezes cobra **cinco vezes**, a não ser que confira o número da compra.

## O problema

```fluxo
Cliente envia -> Servidor cobra -> A resposta se perde -> Cliente tenta de novo -> Cobra outra vez
```

O cliente fez certo em tentar de novo. Quem precisa se proteger é o servidor.

## A chave

```graphql
input FinalizarCompraInput {
  carrinhoId: ID!
  chaveDeIdempotencia: ID!
}
```

O cliente cria a chave **uma vez por intenção** (ao abrir a tela de pagamento, por exemplo) e repete a **mesma** nas novas tentativas:

```ts
const chaveDeIdempotencia = crypto.randomUUID();
```

No servidor, a chave e o pedido entram na **mesma transação**:

```sql
CREATE TABLE compras (
  id         uuid PRIMARY KEY,
  usuario_id uuid NOT NULL,
  chave      uuid NOT NULL,
  total      integer NOT NULL,
  UNIQUE (usuario_id, chave)
);

INSERT INTO compras (id, usuario_id, chave, total)
VALUES ($1, $2, $3, $4)
ON CONFLICT (usuario_id, chave) DO NOTHING
RETURNING id;
```

Se não voltou linha, a compra já existia: busque e devolva **ela**.

> [!nao] Consultar antes de gravar
>
> "Existe? Não. Então grava." Duas tentativas ao mesmo tempo passam **juntas** pela pergunta. A restrição `UNIQUE` não deixa.

> [!atencao] clientMutationId não é isso
>
> Esse campo das versões antigas do Relay só servia para o cliente **casar** pedido e resposta. Não impede repetição.

A ideia completa, com cobrança externa e filas, está em [Idempotência de ponta a ponta](/conceitos/idempotencia-end-to-end).
