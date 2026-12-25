> [!definicao]
>
> Um **painel** mostra no navegador os jobs de cada fila, com dados, erros e tentativas. O mais usado é o **Bull Board**, que atende Bull e BullMQ.

> [!analogia] A janela da cozinha
>
> Você vê quantas comandas esperam e qual prato queimou. Mas a janela tem alavancas, e uma delas joga **todas as comandas no lixo**.

## Montar

```bash
npm install @bull-board/express @bull-board/api
```

```ts
import { createBullBoard } from "@bull-board/api";
import { BullMQAdapter } from "@bull-board/api/bullMQAdapter";
import { ExpressAdapter } from "@bull-board/express";

const painel = new ExpressAdapter();
painel.setBasePath("/admin/filas");

createBullBoard({
  queues: [new BullMQAdapter(emails, { readOnlyMode: true })],
  serverAdapter: painel,
});

app.use("/admin/filas", exigirAdmin, painel.getRouter());
```

Para uma fila do Bull, troque o adaptador por `BullAdapter`. Com `readOnlyMode`, o painel só mostra.

## Ações perigosas

| Ação | O que faz | Cuidado |
| --- | --- | --- |
| Retry | Executa de novo | Repete o e-mail, a cobrança... |
| Clean | Apaga jobs de um estado | Some com o histórico das falhas |
| Drain | Esvazia quem está esperando | O trabalho pendente se perde |
| Obliterate | Destrói a fila toda | **Não tem volta** |

> [!nao] Painel sem senha
>
> Quem abrir vê os dados dos clientes e pode apagar a fila. Coloque atrás do login de administrador, de preferência fora da internet.
