> [!definicao]
>
> O **painel** é um documento por balcão com os pedidos em andamento. Ele é montado a partir dos eventos, e nunca o contrário: se sumir, dá para refazer. O trabalho dele é chegar ao **mesmo resultado** com as mensagens em qualquer ordem e com qualquer repetição.

> [!analogia] O placar gritado da arquibancada
>
> O rádio pifou, e a família na cozinha segue o jogo pelos gritos dos vizinhos. “Três a um!” Logo depois, um vizinho atrasado grita “dois a um!”. Ninguém se confunde. Gol não volta atrás, então **o número menor é notícia velha**. E se dois gritam “três a um”, continua três a um.

```animacao
placar-gritado-estadio
```

## Só anda para a frente

```ts src/dominio/painel.ts
import { acabou, type Evento, type Item, type Situacao } from "./pedido.ts";

export type Linha = { assento: string; itens: Item[]; situacao: Situacao; versao: number };
export type Painel = {
  ativos: Record<string, Linha>;
  encerrados: Record<string, number>; // pedido -> quando acabou
};

export const PAINEL_VAZIO: Painel = { ativos: {}, encerrados: {} };
export const UMA_HORA = 60 * 60 * 1000;

/** Aplica um lote. Devolve undefined quando nada mudou, para não gravar à toa. */
export function aplicar(painel: Painel, eventos: Evento[], agora: number): Painel | undefined {
  const ativos = { ...painel.ativos };
  const encerrados = { ...painel.encerrados };
  let mudou = false;

  for (const e of eventos) {
    if (e.pedido in encerrados) continue; // atrasado: este pedido já acabou
    if (agora - e.em > UMA_HORA) continue; // velho demais para um painel ao vivo
    if ((ativos[e.pedido]?.versao ?? 0) >= e.versao) continue; // repetido ou fora de ordem

    mudou = true;
    if (acabou(e.situacao)) {
      delete ativos[e.pedido];
      encerrados[e.pedido] = agora;
    } else {
      ativos[e.pedido] = { assento: e.assento, itens: e.itens, situacao: e.situacao, versao: e.versao };
    }
  }
  if (!mudou) return undefined;

  // depois de uma hora, o próprio evento atrasado já seria recusado
  for (const [id, quando] of Object.entries(encerrados)) if (agora - quando > UMA_HORA) delete encerrados[id];
  return { ativos, encerrados };
}
```

São três recusas, uma por linha:

1. O pedido já acabou? Ignora.
2. A notícia tem mais de uma hora? Ignora. É um painel ao vivo.
3. O painel já tem esta versão, ou uma maior? Ignora.

A função não grava nada e não olha o relógio sozinha. Recebe um painel e devolve outro. Quando nada mudou, devolve `undefined`, e a gravação nem acontece.

## O pedido fantasma

A lista `encerrados` parece sobra. Pedido entregue sai do painel, e pronto. Apagamos a linha que a consulta, para ver o que acontecia, e o teste abaixo reprovou na hora. Um aviso atrasado de “pronto” chega **depois** da entrega, o painel procura o pedido, não acha e conclui que é novo. O lanche já comido volta para a tela.

A marca em `encerrados` resolve, e cria outra pergunta: ela cresce para sempre? Não. Depois de uma hora ela é apagada, porque qualquer aviso daquele pedido já seria recusado pela segunda regra. As duas regras se cobrem.

O teste embaralha os eventos de três pedidos, em dobro, **mil vezes**, e confere que o painel final é sempre o mesmo:

```ts testes/dominio.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { aplicar, PAINEL_VAZIO, UMA_HORA, type Painel } from "../src/dominio/painel.ts";
import { abrir, avancar, MudancaProibida, PedidoInvalido, type Evento, type Situacao } from "../src/dominio/pedido.ts";

const AGORA = 1_800_000_000_000;

/** Todos os eventos da vida de um pedido, na ordem certa. */
function vida(id: string, ...caminho: Situacao[]): Evento[] {
  let passo = abrir(id, "b1", "N-1-1", [{ produto: "agua", quantidade: 1 }], AGORA);
  return [passo.evento, ...caminho.map((para) => (passo = avancar(passo.pedido, para, AGORA)).evento)];
}
const embaralhar = <T>(lista: T[]) => lista.map((v) => [Math.random(), v] as const).sort((a, b) => a[0] - b[0]).map(([, v]) => v);

test("o preço vem do cardápio, e não do celular", () => {
  const { pedido } = abrir("x", "b1", "N-1-1", [{ produto: "pipoca", quantidade: 2 }, { produto: "agua", quantidade: 1 }], AGORA);
  assert.equal(pedido.centavos, 3700);
  assert.throws(() => abrir("x", "b1", "N-1-1", [{ produto: "toString" as "agua", quantidade: 1 }], AGORA), PedidoInvalido);
  assert.throws(() => abrir("x", "b1", "N-1-1", [{ produto: "agua", quantidade: -3 }], AGORA), PedidoInvalido);
});

test("não se entrega o que não foi pago", () => {
  const { pedido } = abrir("x", "b1", "N-1-1", [{ produto: "agua", quantidade: 1 }], AGORA);
  assert.throws(() => avancar(pedido, "entregue", AGORA), MudancaProibida);
});

test("mil ordens diferentes, com repetidos, chegam ao mesmo painel", () => {
  const eventos = [
    ...vida("a", "pago", "preparando"),
    ...vida("b", "pago", "preparando", "pronto", "entregue"),
    ...vida("c", "recusado"),
  ];
  for (let i = 0; i < 1000; i++) {
    let painel: Painel = PAINEL_VAZIO;
    const chegada = embaralhar([...eventos, ...eventos]);
    while (chegada.length > 0) painel = aplicar(painel, chegada.splice(0, 1 + (i % 4)), AGORA) ?? painel;
    assert.deepEqual(Object.keys(painel.ativos), ["a"]);
    assert.equal(painel.ativos.a!.situacao, "preparando");
  }
});

test("pedido entregue não volta como fantasma, nem depois de uma hora", () => {
  const [recebido, , , pronto, entregue] = vida("b", "pago", "preparando", "pronto", "entregue");
  const depois = aplicar(PAINEL_VAZIO, [recebido!, entregue!], AGORA)!;
  assert.equal(aplicar(depois, [pronto!], AGORA + 1000), undefined);

  const maisTarde = AGORA + UMA_HORA + 1;
  const limpo = aplicar(depois, [{ ...vida("d")[0]!, em: maisTarde }], maisTarde)!;
  assert.deepEqual(limpo.encerrados, {}); // a lista de encerrados não cresce para sempre
  assert.equal(aplicar(limpo, [pronto!], maisTarde), undefined);
});
```

## Um ônibus, e não cem táxis

Um balcão cheio recebe oito ou dez novidades por segundo. Gravar uma a uma no mesmo documento é pedir disputa. A documentação do Firestore não promete um número: diz que, a partir de certo ritmo, aparecem espera e erros.

```ts src/aplicacao/painel-em-lotes.ts
import { setTimeout as pausa } from "node:timers/promises";
import { aplicar } from "../dominio/painel.ts";
import type { Evento } from "../dominio/pedido.ts";
import type { Paineis, Relogio } from "./portas.ts";

type Espera = { evento: Evento; pronto: () => void; falhou: (erro: unknown) => void };
type Opcoes = { janelaMs: number; maximo: number };

/**
 * Junta os eventos do mesmo balcão que chegam quase juntos e grava uma vez só.
 * Cada chamada só termina quando o lote dela foi gravado de verdade.
 */
export class PainelEmLotes {
  readonly conta = { eventos: 0, gravacoes: 0 };
  readonly #paineis: Paineis;
  readonly #agora: Relogio;
  readonly #opcoes: Opcoes;
  readonly #esperando = new Map<string, Espera[]>();

  constructor(paineis: Paineis, agora: Relogio, opcoes: Opcoes) {
    this.#paineis = paineis;
    this.#agora = agora;
    this.#opcoes = opcoes;
  }

  mostrar(evento: Evento): Promise<void> {
    this.conta.eventos++;
    return new Promise((pronto, falhou) => {
      const fila = this.#esperando.get(evento.balcao);
      if (fila) return void fila.push({ evento, pronto, falhou });
      this.#esperando.set(evento.balcao, [{ evento, pronto, falhou }]);
      void this.#esvaziar(evento.balcao);
    });
  }

  async #esvaziar(balcao: string) {
    const fila = this.#esperando.get(balcao)!;
    while (fila.length > 0) {
      await pausa(this.#opcoes.janelaMs);
      const lote = fila.splice(0, this.#opcoes.maximo);
      const eventos = lote.map((espera) => espera.evento);
      try {
        await this.#paineis.mudar(balcao, (painel) => aplicar(painel, eventos, this.#agora()));
        this.conta.gravacoes++;
        for (const espera of lote) espera.pronto();
      } catch (erro) {
        for (const espera of lote) espera.falhou(erro);
      }
    }
    this.#esperando.delete(balcao);
  }
}
```

A primeira novidade abre a porta do ônibus e espera meio segundo. Quem chega nesse tempo embarca. Uma gravação leva todo mundo.

O detalhe que faz isso ser seguro está na promessa: `mostrar` **só termina quando o lote foi gravado**. Se a gravação falhar, todos os passageiros recebem o erro, e todas as mensagens voltam para a fila.

## Puxar ou ser empurrado

```ts src/infra/pubsub.ts
import type { Subscription, Topic } from "@google-cloud/pubsub";
import type { Mural } from "../aplicacao/portas.ts";
import { ehSituacao, type Evento } from "../dominio/pedido.ts";

export const muralNoPubSub = (topico: Topic): Mural => ({
  async publicar(evento) {
    // o atributo deixa cada assinatura filtrar sem abrir a mensagem
    await topico.publishMessage({ json: evento, attributes: { situacao: evento.situacao } });
  },
});

/** Mensagem que nunca vai dar certo é anotada e aceita: devolver só a faria voltar. */
export function abrirMensagem(dados: Buffer): Evento | undefined {
  try {
    const evento = JSON.parse(dados.toString());
    if (typeof evento.balcao === "string" && evento.versao > 0 && ehSituacao(evento.situacao)) return evento;
  } catch {
    // cai no aviso abaixo
  }
  console.error(JSON.stringify({ severity: "ERROR", message: "mensagem ilegível", dados: String(dados).slice(0, 200) }));
  return undefined;
}

/** Puxa mensagens sem parar e só confirma depois do trabalho feito. */
export function ouvir(assinatura: Subscription, tratar: (evento: Evento) => Promise<void>) {
  assinatura.on("message", async (mensagem) => {
    const evento = abrirMensagem(mensagem.data);
    try {
      if (evento) await tratar(evento);
      mensagem.ack();
    } catch {
      mensagem.nack();
    }
  });
  assinatura.on("error", (erro) => {
    console.error(JSON.stringify({ severity: "CRITICAL", message: erro.message }));
    process.exit(1); // o Cloud Run liga outra cópia
  });
}
```

O Pub/Sub entrega de dois jeitos: empurra cada mensagem para um endereço, ou deixa o programa puxar. Começamos **empurrando**, e o painel ficou lento. O motivo ensina: cada chamada ficava aberta meio segundo, esperando o lote, e o emulador mantém umas 20 abertas por vez. Vinte por meio segundo são 40 por segundo, e chegavam o dobro disso.

Puxando, um programa segura até duas mil mensagens ao mesmo tempo, e o lote enche. No Google Cloud, a quantidade de chamadas abertas cresce aos poucos, sem ser fixa em 20. Ainda assim, juntar mensagens combina com puxar. O lugar para um programa que puxa sem parar é o **worker pool** do Cloud Run, que não tem endereço e fica ligado.

A cobrança continua sendo empurrada: ela não junta nada, e assim o trabalhador pode dormir fora dos jogos.

> [!nao] Confirmar antes de gravar perde pedido.
>
> Trocar `mensagem.ack()` de lugar, para antes do `await`, deixa tudo mais rápido no teste. Na primeira queda, meio segundo de novidades some, e o Pub/Sub não vai reenviar, porque você disse que já tinha cuidado delas.

> [!atencao] Meio segundo é uma escolha
>
> O lote atrasa a tela em até meio segundo. Para quem prepara pipoca, não muda nada. Para um freio de carro, seria inaceitável. Diminua a janela, e as gravações aumentam. E use **uma cópia só** do painel enquanto ela der conta: duas cópias formam lotes separados e voltam a disputar os mesmos documentos.
