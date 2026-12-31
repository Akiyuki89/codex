> [!definicao]
>
> **Cron** é o nome clássico para tarefa com horário marcado. Na Vercel, ele é um pedido automático a uma rota da sua API.

> [!analogia] O despertador e a porta trancada
>
> O **despertador** toca e alguém entra para regar as plantas. Se a porta ficar aberta, qualquer um entra a qualquer hora. Quem rega precisa de uma **senha**.

```animacao
despertador-e-senha-vercel
```

## Passo a passo

1. Escreva a função:

```js api/limpeza.js
export function GET(request) {
  const segredo = process.env.CRON_SECRET;
  const recebido = request.headers.get("authorization");

  if (!segredo || recebido !== `Bearer ${segredo}`) {
    return new Response("Não autorizado", { status: 401 });
  }

  console.log("Limpando recados antigos");
  return Response.json({ ok: true });
}
```

2. Marque o horário:

```json vercel.json
{
  "crons": [{ "path": "/api/limpeza", "schedule": "0 6 * * *" }]
}
```

3. Crie a variável `CRON_SECRET` com um texto aleatório de 16 letras ou mais. A Vercel envia esse valor sozinha em cada chamada.
4. Publique **em produção**. Cron não roda em preview.

## Ler o horário

`0 6 * * *` são cinco campos: minuto, hora, dia do mês, mês, dia da semana.

| Expressão | Quando (UTC) | Em Brasília |
| --- | --- | --- |
| `0 6 * * *` | Todo dia, 6h | 3h |
| `30 12 * * *` | Todo dia, 12h30 | 9h30 |
| `0 11 * * 1` | Segunda, 11h | Segunda, 8h |

## Os limites

| Plano | Frequência | Precisão |
| --- | --- | --- |
| Hobby | Uma vez por dia | Em qualquer minuto daquela hora |
| Pro | Uma vez por minuto | No minuto |

No Hobby, um horário como `0 * * * *` **derruba o deploy**, com um aviso de que a conta só aceita tarefa diária.

## O futuro: Schedules

A documentação já chama os Cron Jobs de recurso legado. O sucessor é o **Schedules**, em beta em dezembro de 2026, com fuso horário e horários criados pelo próprio programa. Para uma limpeza diária, o cron ainda serve.

> [!sim] Faça a tarefa poder rodar duas vezes
>
> "Apague os vencidos" pode repetir sem dano. "Cobre o cliente" não: guarde o que já foi cobrado.

> [!nao] Usar cron para trabalho longo
>
> O limite de tempo da função continua valendo. Divida em pedaços.

> [!atencao] Cron que falha é silencioso
>
> Ninguém recebe e-mail. Grave a data da última execução boa no banco e mostre em algum lugar que você olhe.
