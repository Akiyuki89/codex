> [!definicao]
>
> Uma **tarefa** é um trabalho do servidor que não depende de visita: apagar reservas vencidas, mandar um lembrete, atualizar uma cotação. Ela roda **em um horário** ou quando você manda.

> [!analogia] A ronda da noite
>
> Às três da manhã ninguém está na recepção, e mesmo assim alguém passa, apaga as luzes e recolhe as toalhas. O horário está em um quadro na parede. **Nenhum hóspede precisou pedir.**

```animacao
ronda-da-noite-nuxtjs
```

## Ligar e agendar

```ts nuxt.config.ts
export default defineNuxtConfig({
  nitro: {
    experimental: { tasks: true },
    scheduledTasks: {
      '0 3 * * *': ['reservas:limpar'], // todo dia, às 3h
    },
  },
})
```

O horário usa os cinco campos do [cron](/conceitos/cron): minuto, hora, dia, mês e dia da semana.

## Escrever a tarefa

```ts server/tasks/reservas/limpar.ts
import { defineTask, useStorage } from 'nitropack/runtime'

export default defineTask({
  meta: { description: 'Apaga reservas que não foram pagas em 24 horas' },
  async run({ payload }) {
    const gaveta = useStorage('data')
    const limite = Date.now() - 24 * 60 * 60 * 1000
    let apagadas = 0

    for (const chave of await gaveta.getKeys('reserva')) {
      const r = await gaveta.getItem<{ criada: number, paga: boolean }>(chave)
      if (!r || r.paga || r.criada > limite) continue
      if (!payload.ensaio) await gaveta.removeItem(chave)
      apagadas++
    }
    return { result: { apagadas, ensaio: Boolean(payload.ensaio) } }
  },
})
```

O nome vem do caminho, com dois-pontos no lugar da barra: `reservas/limpar.ts` é `reservas:limpar`.

> [!sim] Um modo ensaio
>
> Com `ensaio`, a tarefa conta e não apaga. Vale ter um em tudo que remove dados.

## Rodar sem esperar as três da manhã

Em desenvolvimento, com `nuxt dev`, há um endereço para cada tarefa:

```bash
curl -s http://localhost:3000/_nitro/tasks/reservas:limpar?ensaio=1
```

Em produção esse endereço não existe. Para ter um botão no painel, crie uma rota:

```ts server/api/admin/limpar.post.ts
import { runTask } from 'nitropack/runtime'
import { createError, defineHandler, getRequestHeader } from 'nuxt/server'

export default defineHandler(async (event) => {
  // troque por uma conferência de sessão
  if (getRequestHeader(event, 'x-chave') !== 'teste') throw createError({ status: 401, statusText: 'Unauthorized' })
  return runTask('reservas:limpar', { payload: { ensaio: true } })
})
```

```bash
curl -s -w '\n' -X POST http://localhost:3000/api/admin/limpar -H 'x-chave: teste'
```

```text Resposta
{"result":{"apagadas":0,"ensaio":true}}
```

## Onde o horário funciona

| Publicação | O agendamento |
|---|---|
| Servidor Node, Bun ou Deno | Roda dentro do próprio processo |
| Cloudflare | Precisa também registrar o horário no Wrangler |
| Outras funções na nuvem | Use o agendador da plataforma, chamando uma rota protegida |

## Cuidados

> [!nao] Duas máquinas, duas rondas
>
> Cada servidor tem o seu relógio. Com três cópias no ar, a tarefa roda três vezes. Deixe o agendamento em uma só ou faça a tarefa ser **segura de repetir**.

> [!nao] O processo pode cair
>
> Se o servidor estiver reiniciando às três, a ronda daquele dia não acontece, e ninguém avisa. Registre o resultado de cada execução.

> [!nao] Fuso horário
>
> O horário é o do servidor, que costuma ser UTC. Três da manhã em UTC é meia-noite em Brasília.

> [!atencao] Trabalho pesado
>
> Enviar dez mil e-mails dentro do servidor do site o deixa lento para quem navega. Aí o caminho é uma fila, com um processo separado.
