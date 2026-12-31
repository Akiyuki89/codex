> [!definicao]
>
> Um **alarme** faz o Durable Object **acordar sozinho** numa hora marcada, sem ninguém chamar. Você diz a hora com `setAlarm`, e a Cloudflare executa o método `alarm()`. Cada objeto tem o seu relógio: mil carrinhos, mil prazos diferentes.

> [!analogia] O timer da cozinha
>
> O cozinheiro põe o bolo e gira o timer: 40 minutos. Não fica olhando o forno. O timer é **um só**: se gira de novo, o tempo anterior some. Com três panelas, ele anota os horários num papel e marca sempre **o que vence primeiro**.

```animacao
timer-da-cozinha-cloudflare
```

## Uma reserva que vence

```js index.js
import { DurableObject } from "cloudflare:workers";
const PRAZO = 2000;                                           // 2 segundos, para dar tempo de ver

export class Lugar extends DurableObject {
  async reservar(quem) {
    const dono = await this.ctx.storage.get("dono");
    if (dono) return `ocupado por ${dono}`;
    await this.ctx.storage.put("dono", quem);
    await this.ctx.storage.setAlarm(Date.now() + PRAZO);
    return `reservado para ${quem}`;
  }
  async pagar() {
    await this.ctx.storage.deleteAlarm();                     // pagou: não vence mais
    await this.ctx.storage.put("pago", true);
    return "pago";
  }
  async alarm(info) {
    if (await this.ctx.storage.get("pago")) return;           // confere de novo, por garantia
    console.log("venceu a reserva de", await this.ctx.storage.get("dono"));
    await this.ctx.storage.delete("dono");
  }
}

export default {
  async fetch(request, env) {
    const [, lugar, acao, quem] = new URL(request.url).pathname.split("/");
    const objeto = env.LUGARES.getByName(lugar);
    return new Response((acao === "pagar" ? await objeto.pagar() : await objeto.reservar(quem)) + "\n");
  },
};
```

```text A1 fica sem pagamento, e B7 é pago
reservado para ana
ocupado por ana
reservado para caio
pago
... 3 segundos depois
reservado para bia
ocupado por caio
venceu a reserva de ana
```

Ninguém ficou perguntando "já venceu?". O objeto do lugar A1 dormiu, acordou na hora e se limpou.

## Alarme ou Cron?

| | [Cron](/conceitos/cron-em-workers) | Alarme |
| --- | --- | --- |
| Quem marca | Você, na configuração | O código, na hora |
| Quantos | Poucos por conta | Um por objeto, sem limite de objetos |
| Bom para | "Todo dia às 3h, para todos" | "Daqui a 15 minutos, para esta pessoa" |
| Precisão | Minutos | Mais fina, sem garantia ao milissegundo |

## Se o alarme falhar

Se o método `alarm()` lança um erro, a Cloudflare **tenta de novo**. Em dezembro de 2026, começa com 2 segundos de espera, vai dobrando, e faz até 6 novas tentativas. O parâmetro `info` traz `isRetry` e `retryCount`.

A garantia é de **pelo menos uma vez**. Escreva o método de forma que rodar duas vezes não estrague nada. No exemplo, apagar um dono que já saiu não muda nada.

Para algo que não pode se perder, trate o erro e marque outro alarme:

```js trecho
async alarm(info) {
  try {
    await this.enviarLembrete();
  } catch (e) {
    if (info.retryCount >= 5) await this.ctx.storage.setAlarm(Date.now() + 60 * 60 * 1000);   // daqui a 1 hora
    else throw e;                                                                              // deixa a plataforma tentar
  }
}
```

## Vários prazos num objeto só

Guarde a lista e marque o primeiro:

```js trecho com SQLite
async agendar(quando, tarefa) {
  this.ctx.storage.sql.exec("INSERT INTO agenda (quando, tarefa) VALUES (?, ?)", quando, tarefa);
  const [{ proximo }] = this.ctx.storage.sql.exec("SELECT MIN(quando) AS proximo FROM agenda").toArray();
  await this.ctx.storage.setAlarm(proximo);
}
```

No `alarm()`, faça o que venceu, apague essas linhas e marque o próximo mínimo.

```ramos
Preciso esperar. Uso o quê?
Pense em quem espera e quantos passos vêm depois
Um prazo que muda o estado de uma coisa -> alarme
Vários passos, com esperas no meio -> Workflow
Repetir igual para todos -> Cron
Adiar uma tarefa por minutos -> fila com atraso
```

> [!nao] setAlarm no constructor apaga o que havia
>
> O `constructor` roda **antes** do `alarm()` quando o objeto acorda. Se ele marcar um alarme sempre, empurra o anterior para frente, e o seu bolo nunca apita. Antes, pergunte: `if ((await ctx.storage.getAlarm()) === null)`.

> [!atencao] Prefira o prazo guardado ao alarme sozinho
>
> Grave também `vence_em` junto do dono. Na leitura, confira a data. Assim, se o alarme atrasar alguns segundos, uma reserva vencida **já é tratada como vencida**.
