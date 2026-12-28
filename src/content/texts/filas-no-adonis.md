> [!definicao]
>
> Uma **fila** guarda trabalhos para fazer depois. Cada trabalho é um **job**. Quem executa é o **worker**, um processo separado do servidor web. O pacote oficial é o `@adonisjs/queue`.

> [!analogia] A farmácia de manipulação
>
> Você entrega a receita e recebe um **protocolo**: “fica pronto às cinco”. Não espera no balcão. Lá atrás, outra pessoa prepara, uma receita por vez. Se um frasco quebra, ela faz **de novo**, e você nem fica sabendo.

```animacao
farmacia-de-manipulacao-adonisjs
```

## Quando usar

E-mail, relatório, miniatura de foto, conversa com outro sistema. A pergunta é: a pessoa precisa **ver o resultado** agora? Se não, fila.

```bash
node ace add @adonisjs/queue
```

Ele pergunta onde guardar os jobs: no Redis ou no banco que você já tem. Começar pelo **banco** é honesto: um serviço a menos para cuidar.

> [!nao] Pacote novo
>
> O `@adonisjs/queue` é oficial, mas está na versão 0.8, marcado como **experimental**. Uma atualização pode mudar nomes e tabelas. Fixe a versão e leia as notas antes de atualizar.

## O trabalho

```bash
node ace make:job avisar_limpeza
```

```text Saída
DONE:    create app/jobs/avisar_limpeza.ts
```

```ts app/jobs/avisar_limpeza.ts
import { Job, fixedBackoff } from '@adonisjs/queue'
import type { JobOptions } from '@adonisjs/queue/types'
import logger from '@adonisjs/core/services/logger'

interface Dados {
  quarto: string
  semSinal?: boolean
}

export default class AvisarLimpeza extends Job<Dados> {
  static options: JobOptions = {
    maxRetries: 2,
    retry: { backoff: fixedBackoff('1s') },
  }

  async execute() {
    logger.info(`tentativa ${this.context.attempt}: ${this.payload.quarto}`)
    if (this.payload.semSinal) throw new Error('rádio sem sinal')
  }

  async failed() {
    logger.error(`desisti: ${this.payload.quarto}`)
  }
}
```

O `payload` vira texto para ser guardado. Mande **ids e valores curtos**, e não o model inteiro: na hora de fazer, busque o dado fresco no banco.

## Anotar e fazer

```ts start/routes.ts
import AvisarLimpeza from '#jobs/avisar_limpeza'

router.post('/saida', async ({ response }) => {
  await AvisarLimpeza.dispatch({ quarto: 'Jatobá' })
  await AvisarLimpeza.dispatch({ quarto: 'Ipê', semSinal: true })
  return response.accepted({ ok: true })
})
```

```bash
curl -X POST http://localhost:3333/saida -w '%{http_code}'
```

```text Resposta na hora
{"ok":true}202
```

Em **outro terminal**, ligue o worker:

```bash
node ace queue:work
```

```text Saída
[ info ] Starting worker for queues: default
[22:30:12.763] INFO (429837): tentativa 1: Jatobá
[22:30:12.769] INFO (429837): tentativa 1: Ipê
[22:30:14.778] INFO (429837): tentativa 2: Ipê
[22:30:16.782] INFO (429837): tentativa 3: Ipê
[22:30:16.783] ERROR (429837): desisti: Ipê
```

O Jatobá saiu na primeira. O Ipê teve três chances, com uma pausa entre elas, e então chamou o `failed`.

> [!nao] Esqueceu o await
>
> Sem `await` no `dispatch`, **nada** é guardado, e não aparece erro. O TypeScript não reclama. É o defeito mais comum aqui.

## Ajustes no envio

| Escreva | Efeito |
| --- | --- |
| `.in('24h')` | Só depois desse tempo |
| `.toQueue('emails')` | Outra fila, com o seu próprio worker |
| `.priority(1)` | Passa na frente: 1 é a mais urgente |
| `.dedup({ id })` | Ignora se já houver um igual esperando |

## Pode rodar duas vezes

O worker fez o trabalho e caiu **antes** de anotar que fez. Ao voltar, faz de novo. Toda fila tem esse risco. Por isso, confira no início: “a cobrança desta reserva já existe?”. Se sim, saia sem fazer nada.

> [!sim] O worker é um serviço
>
> Em produção ele roda ao lado do servidor web, com quem o reinicie se cair. Um site no ar sem o worker aceita os jobs e nunca faz nenhum.

> [!atencao] E o BullMQ?
>
> Se você já usa Redis e quer algo maduro, o **BullMQ** funciona no Adonis sem nenhum pacote especial. A ponte da comunidade, `@rlanz/bull-queue`, é de 2024, então confira se ela atende à versão 7 antes de adotar.
