> [!definicao]
>
> Um **orquestrador durável** é um programa que pode **esperar por dias** e sobreviver a reinícios. Ele anota cada passo em um diário fora do servidor. Se a máquina sumir, outra lê o diário e continua do passo seguinte.

> [!analogia] A troca de plantão
>
> A enfermeira da noite não conta com a memória. Ela escreve na prancheta: “remédio às 22h, dado; próximo às 6h”. Às 6h, **outra** enfermeira pega a prancheta e continua, sem dar o remédio das 22h de novo. As pessoas se trocam, e o cuidado não para, porque ele está na prancheta.

```animacao
prancheta-do-plantao-salas-azure
```

## Primeiro a reserva, depois o maestro

```ts src/aplicacao/reservas.ts
import {
  conferirSeEhDono,
  conferirSePodeDecidir,
  reservar as montar,
  type Pessoa,
  type Regras,
  type Reserva,
} from "../dominio/reserva.ts";
import { NaoEncontrada, SalaOcupada, type Agenda, type Maestro, type Relogio } from "./portas.ts";

export type Pecas = { agenda: Agenda; maestro: Maestro; regras: Regras; agora: Relogio };
type Pedido = { sala: string; inicio: Date; fim: Date; titulo: string };

const mesmoHorario = (a: Reserva, b: Reserva) =>
  a.sala === b.sala && +a.inicio === +b.inicio && +a.fim === +b.fim;

async function achar(agenda: Agenda, id: string) {
  const reserva = await agenda.ler(id);
  if (!reserva) throw new NaoEncontrada("reserva não encontrada");
  return reserva;
}

export async function reservar({ agenda, maestro, regras, agora }: Pecas, quem: Pessoa, pedido: Pedido) {
  const sala = await agenda.sala(pedido.sala);
  if (!sala) throw new NaoEncontrada("sala não encontrada");

  const reserva = montar({ ...pedido, id: crypto.randomUUID(), sala }, quem, agora(), regras);
  const ocupante = await agenda.guardar(reserva);
  if (ocupante) {
    // o pedido foi repetido: a sala está ocupada por quem está pedindo
    if (ocupante.dono === quem.id && mesmoHorario(ocupante, reserva)) return ocupante;
    throw new SalaOcupada("a sala já está reservada neste horário");
  }
  await entregarAoMaestro(agenda, maestro, reserva, agora()).catch(() => {}); // o vigia tenta de novo
  return reserva;
}

async function entregarAoMaestro(agenda: Agenda, maestro: Maestro, reserva: Reserva, criadaEm: Date) {
  await maestro.comecar(reserva, criadaEm);
  await agenda.maestroAssumiu(reserva.id);
}

/** Procura reservas gravadas que ficaram sem maestro, porque algo caiu no meio. */
export async function vigiar({ agenda, maestro }: Pecas, maisVelhasQueMs = 60_000) {
  const esquecidas = await agenda.semMaestro(maisVelhasQueMs);
  for (const { reserva, criadaEm } of esquecidas) await entregarAoMaestro(agenda, maestro, reserva, criadaEm);
  return esquecidas.length;
}

/** O banco decide. O aviso ao maestro só o acorda: se ele se perder, o relógio acorda depois. */
export async function decidir({ agenda, maestro }: Pecas, quem: Pessoa, id: string, aprovada: boolean) {
  conferirSePodeDecidir(await achar(agenda, id), quem);
  const mudou = await agenda.mudar(id, ["pendente"], aprovada ? "confirmada" : "negada");
  if (mudou) await maestro.acordar(id).catch(() => {});
  return achar(agenda, id);
}

export async function cancelar({ agenda, maestro }: Pecas, quem: Pessoa, id: string) {
  conferirSeEhDono(await achar(agenda, id), quem);
  if (await agenda.mudar(id, ["pendente", "confirmada"], "cancelada")) await maestro.acordar(id).catch(() => {});
  return achar(agenda, id);
}

export async function chegar({ agenda, agora, regras }: Pecas, quem: Pessoa, id: string) {
  const reserva = await achar(agenda, id);
  conferirSeEhDono(reserva, quem);
  const cedo = +agora() < +reserva.inicio - regras.toleranciaMs;
  if (!cedo) await agenda.marcarChegada(id, agora());
  return achar(agenda, id);
}
```

Siga a função `reservar`. Ela monta a reserva pela regra, grava no banco e só então chama o maestro. A resposta para a pessoa depende **apenas do banco**. Se o maestro não atender, a reserva vale mesmo assim.

Mas aí nasce um perigo: a reserva existe e **ninguém cuida dela**. Sem convite e sem liberação. São dois sistemas, e não há como gravar nos dois de uma vez.

A saída é a coluna `processo_em`. Ela começa vazia e é preenchida quando o maestro assume. A função `vigiar` roda todo minuto e procura reservas com mais de um minuto e a coluna ainda vazia. Achou, chama o maestro de novo. É uma versão enxuta do [padrão outbox](/conceitos/outbox-e-inbox): a própria reserva é o recado pendente.

## Um maestro por reserva

```ts src/infra/maestro-durable.ts
import type { DurableClient } from "durable-functions";
import type { Maestro } from "../aplicacao/portas.ts";
import { esperaAte, venceEm, type Regras } from "../dominio/reserva.ts";

export type Partitura = { id: string; venceEm: string; esperaAte: string };

export const maestroDoDurable = (cliente: DurableClient, regras: Regras): Maestro => ({
  async comecar(reserva, criadaEm) {
    const atual = await cliente.getStatus(reserva.id).catch(() => undefined);
    if (atual?.runtimeStatus !== undefined) return; // já existe um maestro com este número

    const input: Partitura = {
      id: reserva.id,
      venceEm: venceEm(reserva, criadaEm, regras).toISOString(),
      esperaAte: esperaAte(reserva, regras).toISOString(),
    };
    await cliente.startNew("vida-da-reserva", { instanceId: reserva.id, input });
  },

  async acordar(id) {
    await cliente.raiseEvent(id, "mudou", null);
  },
});
```

O maestro recebe o **número da reserva como nome**. Antes de começar um, o programa pergunta se já existe. Assim, a chamada normal e a do vigia não criam dois.

E se as duas perguntarem no mesmo instante? Não contamos com a sorte. Todos os passos do maestro **aguentam repetição**: liberar uma sala já liberada não muda nada, e convidar de novo não cria outro convite.

## A partitura

```ts src/functions/vida.ts
import { app } from "@azure/functions";
import * as df from "durable-functions";
import type { OrchestrationContext, Task } from "durable-functions";
import type { Situacao } from "../dominio/reserva.ts";
import { maestroDoDurable, type Partitura } from "../infra/maestro-durable.ts";
import { vigiar } from "../aplicacao/reservas.ts";
import { agenda, calendario, pecasCom, regras } from "../montagem.ts";

const CINCO_DIAS = 5 * 24 * 60 * 60 * 1000; // o relógio do Durable em JavaScript vai até seis dias
const tentar = new df.RetryOptions(5_000, 5);
tentar.backoffCoefficient = 2;

/** Dorme até a hora marcada, ou até a reserva deixar a situação em que estava. */
function* dormirAte(ctx: OrchestrationContext, id: string, quando: string, enquanto: Situacao): Generator<Task, void, any> {
  let mudou = ctx.df.waitForExternalEvent("mudou");
  while (ctx.df.currentUtcDateTime < new Date(quando)) {
    const parcela = Math.min(+new Date(quando), +ctx.df.currentUtcDateTime + CINCO_DIAS);
    const relogio = ctx.df.createTimer(new Date(parcela));
    const primeiro = yield ctx.df.Task.any([mudou, relogio]);
    if (primeiro !== mudou) continue;

    relogio.cancel();
    // o aviso pode ser velho, de uma mudança que já lemos: quem diz a verdade é o banco
    if ((yield ctx.df.callActivity("situacao", id)) !== enquanto) return;
    mudou = ctx.df.waitForExternalEvent("mudou");
  }
}

df.app.orchestration("vida-da-reserva", function* (ctx) {
  const { id, venceEm, esperaAte } = ctx.df.getInput() as Partitura;

  let situacao: Situacao = yield ctx.df.callActivity("situacao", id);
  if (situacao === "pendente") {
    yield* dormirAte(ctx, id, venceEm, "pendente");
    situacao = yield ctx.df.callActivity("vencer-prazo", id);
  }
  if (situacao !== "confirmada") return situacao;

  let evento: string | undefined;
  while (!evento) {
    const resposta = yield ctx.df.callActivityWithRetry("convidar", tentar, id);
    if (resposta.esperarMs)
      yield ctx.df.createTimer(new Date(+ctx.df.currentUtcDateTime + resposta.esperarMs));
    evento = resposta.evento;
  }

  yield* dormirAte(ctx, id, esperaAte, "confirmada");
  situacao = yield ctx.df.callActivity("liberar-se-ninguem-veio", id);
  if (situacao !== "confirmada") yield ctx.df.callActivityWithRetry("desconvidar", tentar, { id, evento });
  return situacao;
});

const reler = async (id: string) => {
  const reserva = await agenda.ler(id);
  if (!reserva) throw new Error(`reserva ${id} sumiu`);
  return reserva;
};
const situacaoDe = async (id: string) => (await reler(id)).situacao;

// cada atividade pode rodar mais de uma vez: todas aguentam repetição
df.app.activity("situacao", { handler: situacaoDe });
df.app.activity("vencer-prazo", {
  handler: async (id: string) => {
    await agenda.mudar(id, ["pendente"], "negada");
    return situacaoDe(id);
  },
});
df.app.activity("liberar-se-ninguem-veio", {
  handler: async (id: string) => {
    await agenda.liberarSeNinguemVeio(id);
    return situacaoDe(id);
  },
});
df.app.activity("convidar", { handler: async (id: string) => calendario.convidar(await reler(id)) });
df.app.activity("desconvidar", {
  handler: async ({ id, evento }: { id: string; evento: string }) =>
    calendario.desconvidar((await reler(id)).dono, evento),
});

app.timer("vigia", {
  schedule: "0 * * * * *", // todo minuto
  extraInputs: [df.input.durableClient()],
  handler: async (_, ctx) => {
    const quantas = await vigiar(pecasCom(maestroDoDurable(df.getClient(ctx), regras)));
    if (quantas > 0) ctx.warn(`${quantas} reservas estavam sem maestro`);
  },
});
```

A função com `function*` é o maestro. Cada `yield` quer dizer: **anote no diário e espere**. Leia como uma lista:

1. Está pendente? Durma até a aprovação ou até o prazo.
2. Venceu sem resposta? Vira negada.
3. Confirmada? Convide. Se o calendário pedir para esperar, durma o tempo pedido e tente de novo.
4. Durma até quinze minutos depois do início.
5. Ninguém chegou? Libere a sala e retire o convite.

Enquanto ele dorme, **nenhum servidor fica ligado por causa dele**. A hora de acordar está anotada no armazenamento.

Quando acorda, o maestro roda a função **desde o começo**, relendo o diário. Os passos já feitos devolvem o resultado anotado, sem rodar outra vez. Vem daí a regra de ouro: dentro dele, nada de `new Date()`, sorteio ou consulta direta ao banco. O resultado mudaria a cada releitura. Use `currentUtcDateTime` e deixe o resto para as *atividades*, que são as funções de baixo.

Os timers do Durable em JavaScript vão até **seis dias**. Uma reserva pode estar a noventa. Por isso `dormirAte` dorme em parcelas de cinco.

## O aviso atrasado

Repare no comentário dentro de `dormirAte`. A nossa primeira versão confiava no aviso “mudou”: chegou, acorda e segue. Relendo o código, achamos o buraco. Se a gerente aprova **no mesmo instante** em que o prazo vence, o maestro segue pelo relógio, e o aviso fica guardado. Mais adiante, ele acorda o maestro na espera errada, e a sala seria liberada antes de a reunião começar.

Hoje, ao acordar, ele **pergunta ao banco** se algo mudou mesmo. Se não mudou, volta a dormir. Um teste manda um aviso à toa e confere que a sala continua reservada. Com o código antigo, esse teste reprova: a sala aparece como `liberada`.

> [!nao] Não use `setTimeout` para esperar uma pessoa.
>
> Ele funciona no teste de dez segundos. Em um dia, o servidor já foi trocado, e a espera **sumiu junto**, sem erro nenhum. Também não deixe um programa perguntando ao banco a cada segundo por reserva. Espera longa pede um lugar que anote a hora de acordar.

> [!atencao] Mudar o maestro com reservas dormindo
>
> Se você acrescentar um passo no meio da função, os maestros antigos vão reler o diário velho com o **código novo**, e os dois não vão bater. A Microsoft documenta esse erro e oferece o versionamento de orquestrações. O `defaultVersion` do `host.json` marca cada maestro com a versão em que nasceu. Ao mudar a sequência, suba o número e mantenha o caminho antigo enquanto houver reservas dele. Nós marcamos a versão, e não ensaiamos essa troca.
