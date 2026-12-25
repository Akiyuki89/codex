> [!definicao]
>
> O RabbitMQ entrega **na ordem em que chegou**, mas não garante que será **processado** nessa ordem.

> [!analogia] Senhas do banco
>
> A senha 41 é chamada antes da 42. Mas a 41 foi ao caixa lento, e a 42 terminou primeiro. A fila respeitou a ordem. O **atendimento**, não.

## O que tira da ordem

- Dois ou mais consumidores na mesma fila.
- `prefetch` maior que 1 com código assíncrono.
- Uma falha que devolve a mensagem.

## Preciso mesmo de ordem?

Quase nunca no geral. Precisa **por assunto**: `criado`, `pago` e `enviado` do **mesmo pedido**.

| Saída | Como | Custo |
| --- | --- | --- |
| Um só trabalhando | `x-single-active-consumer` e `prefetch(1)` | Lento, mas simples |
| Dividir por chave | Várias filas; o mesmo pedido cai sempre na mesma | Mais peças |
| Conferir a versão | Cada evento traz `versao`; ignore a mais antiga | **Costuma bastar** |

```ts
await canal.assertQueue("extrato", {
  durable: true,
  arguments: { "x-queue-type": "quorum", "x-single-active-consumer": true },
});
```

Com dois consumidores ligados e dez mensagens, um recebeu as dez. O outro só entra se o primeiro sair.

Conferir a versão, no banco:

```sql
UPDATE pedidos SET status = $1, versao = $2
WHERE id = $3 AND versao < $2;
```

> [!sim] Desenhe sem depender da ordem
>
> Um evento com o estado completo, em vez de "some 1", torna a ordem quase irrelevante.
