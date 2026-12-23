## exchanges-e-filas
- Quem publica envia à exchange. As ligações (bindings) decidem quais filas recebem.
- Fila durável não basta: a mensagem também precisa ser persistente.
- Depois de confirmada, a mensagem sai da fila. Não há histórico para reler.

## confirmacao-de-mensagens
- O `ack` diz que terminou, e o `nack` informa a falha. Sem confirmação, a mensagem volta.
- A entrega é “ao menos uma vez”: o consumidor precisa tolerar repetição.
- Mensagem com defeito vai para a dead letter queue, e não de volta para a fila.
