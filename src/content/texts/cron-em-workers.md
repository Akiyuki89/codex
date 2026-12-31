> [!definicao]
>
> Um **Cron Trigger** faz o Worker rodar **num horário**, sem ninguém chamar. Serve para limpar dados velhos, mandar o resumo do dia ou buscar uma cotação de hora em hora. Em vez de `fetch`, a função se chama **`scheduled`**.

> [!analogia] O regador automático
>
> O jardineiro programou: toda manhã, dez minutos de água. Ninguém abre a torneira. Se choveu à noite, um sensor avisa e ele **não rega duas vezes**. E, no horário de outro país, o relógio dele precisa ser acertado.

```animacao
regador-automatico-cloudflare
```

## Um Worker com dois horários

```js index.js
export default {
  async scheduled(controller, env, ctx) {
    const dia = new Date(controller.scheduledTime).toISOString().slice(0, 10);

    if (controller.cron === "0 9 * * *") {
      if (await env.CONTROLE.get("resumo:" + dia)) return console.log(dia, "resumo já foi, não repito");
      console.log(dia, "mandando o resumo do dia");
      await env.CONTROLE.put("resumo:" + dia, "ok", { expirationTtl: 172800 });
    }
    if (controller.cron === "*/15 * * * *") console.log(dia, "limpando carrinhos abandonados");
  },
};
```

```json wrangler.jsonc
{
  "name": "rotinas",
  "main": "index.js",
  "compatibility_date": "2026-12-01",
  "kv_namespaces": [{ "binding": "CONTROLE" }],
  "triggers": { "crons": ["0 9 * * *", "*/15 * * * *"] }
}
```

No computador, o horário **não dispara sozinho**. Você chama uma rota especial e escolhe qual horário simular:

```text disparando à mão, com data escolhida
2027-01-05 mandando o resumo do dia
2027-01-05 resumo já foi, não repito
2027-01-05 limpando carrinhos abandonados
```

O resumo foi disparado duas vezes para o mesmo dia, e a segunda **não repetiu**. O registro no KV fez o papel do sensor de chuva.

## Os cinco campos

```text a ordem
minuto   hora   dia do mês   mês   dia da semana
  0       9         *         *          *
```

| Escreva | Roda (UTC) |
| --- | --- |
| `*/15 * * * *` | A cada 15 minutos |
| `0 9 * * *` | Todo dia às 9h |
| `0 12 * * mon-fri` | De segunda a sexta, às 12h |
| `0 3 1 * *` | No dia 1 de cada mês, às 3h |
| `59 23 LW * *` | No último dia útil do mês, às 23h59 |

O básico está em [cron](/conceitos/cron). Há uma diferença: na Cloudflare, os dias da semana vão de **1 (domingo) a 7 (sábado)**. No Linux, domingo é 0. Escreva `mon`, `tue`, `sun` e a dúvida acaba.

## Acertar o fuso

O relógio é o **UTC**. Brasília está três horas atrás:

```js fuso.mjs
const utc = (h) => new Date(Date.UTC(2027, 0, 5, h, 0));
const local = (d, fuso) => d.toLocaleString("pt-BR", { timeZone: fuso, weekday: "short", hour: "2-digit", minute: "2-digit" });
for (const [cron, h] of [["0 9 * * *", 9], ["0 12 * * *", 12], ["0 1 * * *", 1]])
  console.log(cron.padEnd(11), "São Paulo:", local(utc(h), "America/Sao_Paulo"), "| Manaus:", local(utc(h), "America/Manaus"));
```

```text o mesmo cron em dois fusos
0 9 * * *   São Paulo: ter., 06:00 | Manaus: ter., 05:00
0 12 * * *  São Paulo: ter., 09:00 | Manaus: ter., 08:00
0 1 * * *   São Paulo: seg., 22:00 | Manaus: seg., 21:00
```

Na última linha, 1h da manhã em UTC ainda é **o dia anterior** no Brasil. Um "relatório do dia" feito nesse horário pega o dia errado, se você não tomar cuidado.

## Limites

Pela documentação de dezembro de 2026:

| | Free | Paid |
| --- | --- | --- |
| Horários por conta | 5 | 1.000 |
| Processamento por execução | 10 ms | 30 s, ou até 15 min se o intervalo é de 1 hora ou mais |
| Tempo total | 15 min | 15 min |

Uma mudança de horário leva até **15 minutos** para valer em toda a rede, e uma execução nesse intervalo pode ser perdida.

```ramos
Cron é o bastante?
Pense no tamanho da tarefa
Uma limpeza de poucos segundos -> sim
Mandar 5.000 e-mails -> o cron põe na fila, e a fila manda
Várias etapas, com espera entre elas -> Workflows
Precisa do segundo exato -> não conte com isso; ele roda perto do horário
```

> [!nao] Um Worker pode ter as duas funções
>
> O mesmo arquivo pode exportar `fetch` e `scheduled`. Uma ideia útil é uma página protegida que mostra quando a última tarefa rodou e se deu certo.

> [!atencao] A tarefa que parou em silêncio
>
> Um site fora do ar tem quem reclame. Uma cópia de segurança que não roda há três meses, não. Ao terminar, grave a hora do sucesso, e tenha um [aviso](/conceitos/avisos-da-cloudflare) para quando essa hora ficar velha.
