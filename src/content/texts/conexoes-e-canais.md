> [!definicao]
>
> A **conexão** é uma ligação TCP com o broker. O **canal** (channel) é uma conversa independente **dentro** dela.

> [!analogia] O prédio e os ramais
>
> A empresa tem **uma linha** telefônica, com vários **ramais**. Não faz sentido puxar um cabo da rua para cada conversa.
>
> Se um ramal cai, os outros seguem. Se a linha cai, caem todos.

## Quantos usar

```ramos
1 conexão por processo
Canal para publicar
Canal do consumer de estoque
Canal do consumer de e-mails
```

| Faça | Evite |
| --- | --- |
| Uma conexão que dura a vida do processo | Abrir e fechar a cada mensagem |
| Um canal para publicar, outro por consumer | Um canal para tudo |
| Reusar canais | Um canal novo por requisição |

Separar importa porque **um erro fecha o canal**. Publicar em uma exchange que não existe, por exemplo, devolve `404 NOT_FOUND` e derruba tudo o que está naquele canal.

## Reconectar sozinho

O amqplib reconecta quando recebe a opção `recovery`. A função `setup` roda de novo a cada conexão, para recriar os canais e consumers:

```ts
const conexao = await amqp.connect("amqp://localhost", {
  recovery: {
    async setup(modelo) {
      const canal = await modelo.createChannel();
      await canal.assertQueue("recibos", { durable: true, arguments: { "x-queue-type": "quorum" } });
      await canal.prefetch(10);
      await canal.consume("recibos", processar);
    },
  },
});
conexao.on("error", (erro) => console.error("RabbitMQ", erro.message));
```

Derrubamos a conexão pelo painel, e o consumer voltou a receber sem reiniciar o processo.

> [!atencao] O que estava no ar
>
> Na queda, tudo o que não foi confirmado **volta para a fila**. E o que você publicou sem [confirmação](/conceitos/publisher-confirms) pode ter se perdido.
