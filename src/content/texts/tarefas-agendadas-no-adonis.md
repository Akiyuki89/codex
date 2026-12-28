> [!definicao]
>
> Uma **tarefa agendada** roda sozinha em um horário: todo dia às onze, a cada cinco minutos. No Adonis, ela é um [job](/conceitos/filas-no-adonis) com um relógio.

> [!analogia] O regador automático
>
> Você programa uma vez: todo dia, às seis da manhã. Pode viajar. Mas o regador precisa estar **na tomada**. E, se ele se guiar pelo relógio de outro país, vai molhar a visita ao meio-dia.

```animacao
regador-automatico-adonisjs
```

## A tarefa

Todo dia, às onze, a pousada cancela as reservas que ninguém confirmou:

```ts app/jobs/cancelar_pendentes.ts
import { Job } from '@adonisjs/queue'
import Reserva from '#models/reserva'
import { DateTime } from 'luxon'
import logger from '@adonisjs/core/services/logger'

export default class CancelarPendentes extends Job<{ dias: number }> {
  async execute() {
    const limite = DateTime.now().minus({ days: this.payload.dias })

    const [total] = await Reserva.query()
      .where('situacao', 'pendente')
      .where('createdAt', '<', limite.toSQL())
      .update({ situacao: 'cancelada' })

    logger.info(`${total ?? 0} reservas pendentes canceladas`)
  }
}
```

A consulta só pega o que ainda está pendente. Rodar duas vezes não faz mal, e isso é o mais importante em uma tarefa dessas.

## O horário

O arquivo `start/scheduler.ts` nasce com o pacote de filas e é lido quando o servidor web liga:

```ts start/scheduler.ts
import CancelarPendentes from '#jobs/cancelar_pendentes'

await CancelarPendentes.schedule({ dias: 2 })
  .id('cancelar-pendentes')
  .cron('0 11 * * *')
  .timezone('America/Sao_Paulo')
  .run()
```

Os cinco campos do **cron** são: minuto, hora, dia do mês, mês e dia da semana.

| Quando | Escreva |
| --- | --- |
| Todo dia às 11h | `.cron('0 11 * * *')` |
| Segunda, às 9h | `.cron('0 9 * * 1')` |
| Dia primeiro, à meia-noite | `.cron('0 0 1 * *')` |
| A cada cinco minutos | `.every('5m')` |

```bash
node ace queue:scheduler:list
```

```text Saída
┌──────────────────────┬─────────────────────┬──────────────┬──────────┬─────────────┬────────────────────────────┬────────────┐
│  ID                  │  Job                │  Schedule    │  Status  │  Run Count  │  Next Run                  │  Last Run  │
├──────────────────────┼─────────────────────┼──────────────┼──────────┼─────────────┼────────────────────────────┼────────────┤
│  cancelar-pendentes  │  CancelarPendentes  │  0 11 * * *  │  active  │  0          │  2026-12-28T14:00:00.000Z  │  Never     │
└──────────────────────┴─────────────────────┴──────────────┴──────────┴─────────────┴────────────────────────────┴────────────┘
```

Às 11h de São Paulo são 14h no horário universal, e é assim que ele guarda. O horário mora no banco, junto da fila. Ligar o servidor de novo não duplica, por causa do `id`.

> [!nao] Tirar do arquivo não apaga
>
> Se você remover uma tarefa do `scheduler.ts`, ela **continua** guardada e disparando. Apague com `node ace queue:scheduler:remove cancelar-pendentes`.

## Quem dispara

O worker. É o mesmo `node ace queue:work` da fila. Na hora marcada, ele cria um job comum, com as mesmas tentativas e os mesmos logs.

Trocando o horário por `.every('1s')`, só para ver:

```text Saída
[22:27:39.770] INFO (428387): 0 reservas pendentes canceladas
[22:27:41.778] INFO (428387): 0 reservas pendentes canceladas
```

E com dois workers, a tarefa roda em dobro? Não: cada disparo é reservado por um deles, no banco.

## Outros caminhos

| Caminho | Bom quando |
| --- | --- |
| `@adonisjs/queue` | Você já tem fila, ou vai ter |
| `adonisjs-scheduler`, da comunidade | Você quer agendar **comandos Ace**, sem fila |
| Cron do sistema ou da hospedagem | Poucas tarefas, e a hospedagem já oferece |

No terceiro, o relógio de fora chama um [comando seu](/conceitos/comandos-ace-proprios): `node ace reservas:limpar`. Em servidores que dormem, como os sem servidor fixo, é o único que funciona.

> [!nao] setInterval no servidor
>
> Com dois processos, roda duas vezes. Com um deploy, a contagem recomeça. Com um erro, para em silêncio. Use qualquer uma das opções da tabela.

> [!sim] Anote o começo e o fim
>
> Uma tarefa que ninguém vê falhar pode ficar meses parada. Registre quantas linhas ela mexeu e crie um alarme para o dia em que ela **não** rodar.

> [!atencao] Fuja da meia-noite
>
> Todo mundo agenda para as zero horas, e o banco sente. Escolha um horário torto, como 3h17. E evite o intervalo em que o horário de verão pula ou repete, nos países que ainda o usam.
