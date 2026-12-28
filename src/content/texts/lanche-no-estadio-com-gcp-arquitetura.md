> [!definicao]
>
> **Arquitetura limpa** em um sistema de nuvem quer dizer que as regras do negócio não sabem **em que nuvem estão**. Firestore, Pub/Sub e Cloud Tasks ficam na borda, atrás de descrições chamadas portas. Trocar um deles é escrever um arquivo, e não reescrever o sistema.

> [!analogia] O jogo de tabuleiro sem peças
>
> A caixa do jogo se abriu na mudança, e os peões sumiram. A família joga do mesmo jeito, com um feijão, um botão e uma tampinha. O livrinho de regras diz “ande três casas”. Ele **nunca disse de que a peça é feita**. Por isso o jogo sobrevive à caixa.

```animacao
feijao-botao-tampinha-estadio
```

## O pedido e seus caminhos

```ts src/dominio/pedido.ts
export const CARDAPIO = { pipoca: 1500, cachorro: 1800, refrigerante: 1000, agua: 700 } as const;

export type Produto = keyof typeof CARDAPIO;
export type Item = { produto: Produto; quantidade: number };

// para onde cada situação pode ir; lista vazia é fim de linha
const CAMINHOS = {
  recebido: ["pago", "recusado", "em-duvida"],
  "em-duvida": ["pago", "cancelado"],
  pago: ["preparando", "cancelado"],
  preparando: ["pronto"],
  pronto: ["entregue"],
  entregue: [],
  recusado: [],
  cancelado: [],
} as const satisfies Record<string, readonly string[]>;

export type Situacao = keyof typeof CAMINHOS;

export type Pedido = {
  id: string;
  balcao: string;
  assento: string;
  itens: Item[];
  centavos: number;
  situacao: Situacao;
  versao: number;
};

export type Evento = Omit<Pedido, "id"> & { id: string; pedido: string; em: number };
export type Passo = { pedido: Pedido; evento: Evento };

export class PedidoInvalido extends Error {}
export class MudancaProibida extends Error {}

export const ehSituacao = (texto: unknown): texto is Situacao =>
  typeof texto === "string" && Object.hasOwn(CAMINHOS, texto);
export const acabou = (situacao: Situacao) => CAMINHOS[situacao].length === 0;

const anunciar = (pedido: Pedido, em: number): Passo => {
  const { id, ...resto } = pedido;
  return { pedido, evento: { ...resto, id: `${id}-${pedido.versao}`, pedido: id, em } };
};

export function abrir(id: string, balcao: string, assento: string, itens: Item[], em: number): Passo {
  if (itens.length === 0) throw new PedidoInvalido("o pedido está vazio");
  let centavos = 0;
  for (const { produto, quantidade } of itens) {
    if (!Object.hasOwn(CARDAPIO, produto)) throw new PedidoInvalido("produto fora do cardápio");
    if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > 10)
      throw new PedidoInvalido("quantidade de 1 a 10");
    centavos += CARDAPIO[produto] * quantidade;
  }
  return anunciar({ id, balcao, assento, itens, centavos, situacao: "recebido", versao: 1 }, em);
}

export function avancar(pedido: Pedido, para: Situacao, em: number): Passo {
  const permitidas: readonly string[] = CAMINHOS[pedido.situacao];
  if (!permitidas.includes(para)) throw new MudancaProibida(`de ${pedido.situacao} para ${para}`);
  return anunciar({ ...pedido, situacao: para, versao: pedido.versao + 1 }, em);
}
```

Comece pela tabela `CAMINHOS`. Ela é a regra do estádio inteira: de `recebido` só se vai para `pago`, `recusado` ou `em-duvida`. Ninguém consegue entregar o que não foi pago, porque **o caminho não existe**.

Repare em duas escolhas:

- **O preço vem do cardápio.** O celular manda produto e quantidade. Se mandasse o valor, alguém pagaria um centavo.
- **Toda mudança soma 1 na `versao`** e produz um evento com o número dela. O evento do pedido `x` na versão 3 se chama sempre `x-3`. Guarde isso: é com esse número que o painel vai reconhecer mensagens repetidas e atrasadas.

## As portas

```ts src/aplicacao/portas.ts
import type { Painel } from "../dominio/painel.ts";
import type { Evento, Passo, Pedido } from "../dominio/pedido.ts";

export interface Pedidos {
  /** Grava o pedido e o evento juntos, ou nenhum dos dois. */
  criar(passo: Passo): Promise<"criado" | "ja-existia">;
  ler(id: string): Promise<Pedido | undefined>;
  /** Lê, decide e grava sem que outro mude o pedido no meio. */
  mudar(id: string, decidir: (atual: Pedido) => Passo | undefined): Promise<Pedido>;
  lerEvento(id: string): Promise<Evento | undefined>;
}

export interface Paineis {
  mudar(balcao: string, decidir: (atual: Painel) => Painel | undefined): Promise<void>;
}

/** Conta a novidade para quem quiser ouvir. */
export interface Mural {
  publicar(evento: Evento): Promise<void>;
}

/** Guarda o trabalho para ser feito no ritmo certo. */
export interface Fila {
  cobrarDepois(pedido: string): Promise<void>;
}

export interface Cobrador {
  /** Lança erro quando não dá para saber o que aconteceu. */
  cobrar(chave: string, centavos: number): Promise<"aprovada" | "recusada">;
}

export type Relogio = () => number;
export class NaoEncontrado extends Error {}
```

O comentário de cada porta diz o que ela **promete**, e não como faz. `criar` promete gravar o pedido e o evento juntos. `cobrar` promete lançar um erro quando não dá para saber o que aconteceu. Quem escreve um adaptador novo tem de cumprir as mesmas promessas. É o que faz o banco em memória dos testes valer pelo Firestore.

## Quem monta

```ts src/main.ts
import { Firestore } from "@google-cloud/firestore";
import { PubSub } from "@google-cloud/pubsub";
import { PainelEmLotes } from "./aplicacao/painel-em-lotes.ts";
import { rotasDaApi } from "./http/api.ts";
import { criarServidor, type Rotas } from "./http/servidor.ts";
import { rotasDoTrabalhador } from "./http/trabalhador.ts";
import { clienteDeTarefas } from "./infra/cliente-de-tarefas.ts";
import { cobradorHttp } from "./infra/cobrador-http.ts";
import { paineisNoFirestore, pedidosNoFirestore } from "./infra/firestore.ts";
import { muralNoPubSub, ouvir } from "./infra/pubsub.ts";
import { filaNoCloudTasks } from "./infra/tarefas.ts";

const exigir = (nome: string) => {
  const valor = process.env[nome];
  if (!valor) throw new Error(`falta a variável ${nome}`);
  return valor;
};

const projectId = exigir("PROJETO");
const banco = new Firestore({ projectId });
const pedidos = pedidosNoFirestore(banco);

function atender(rotas: Rotas) {
  const servidor = criarServidor(rotas);
  servidor.listen(Number(process.env.PORT ?? 8080), () => console.log("no ar"));
  // o Cloud Run avisa e espera dez segundos antes de desligar a cópia
  process.once("SIGTERM", () => servidor.close(() => process.exit(0)));
}

// a mesma imagem serve aos três
const papeis: Record<string, () => void> = {
  api: () => atender(rotasDaApi(pedidos, Date.now)),

  trabalhador() {
    const topico = new PubSub({ projectId }).topic("pedidos", {
      batching: { maxMessages: 100, maxMilliseconds: 10 },
    });
    const fila = filaNoCloudTasks(clienteDeTarefas(process.env.TAREFAS_LOCAL), {
      fila: exigir("FILA"),
      url: exigir("URL_DO_TRABALHADOR"),
      conta: exigir("CONTA_DOS_EVENTOS"),
    });
    atender(
      rotasDoTrabalhador({
        pedidos,
        mural: muralNoPubSub(topico),
        fila,
        cobrador: cobradorHttp(exigir("URL_DA_COBRANCA")),
        agora: Date.now,
        tentativas: Number(process.env.TENTATIVAS ?? 8),
      }),
    );
  },

  painel() {
    const painel = new PainelEmLotes(paineisNoFirestore(banco), Date.now, {
      janelaMs: Number(process.env.JANELA_MS ?? 500),
      maximo: Number(process.env.LOTE_MAXIMO ?? 500),
    });
    const assinatura = new PubSub({ projectId }).subscription("painel", { flowControl: { maxMessages: 2000 } });
    ouvir(assinatura, (evento) => painel.mostrar(evento));
    console.log("no ar");
    process.once("SIGTERM", async () => {
      await assinatura.close();
      console.log(JSON.stringify({ severity: "INFO", message: "painel encerrado", ...painel.conta }));
      process.exit(0);
    });
  },
};

const papel = papeis[exigir("PAPEL")];
if (!papel) throw new Error("PAPEL precisa ser api, trabalhador ou painel");
papel();
```

É o único arquivo que conhece todo mundo. A variável `PAPEL` decide o que o programa vai ser. Uma imagem só significa **uma versão só**: nunca haverá uma API nova conversando com um painel velho por esquecimento.

Os clientes do Firestore e do Pub/Sub são criados uma vez, na subida. Cada um abre conexões, e criar um por pedido seria a forma mais rápida de deixar tudo lento.

```json tsconfig.json
{
  "compilerOptions": {
    "target": "esnext",
    "module": "nodenext",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noEmit": true,
    "skipLibCheck": true,
    "allowImportingTsExtensions": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true,
    "types": ["node"]
  },
  "include": ["src", "local", "medir", "testes"]
}
```

O Node.js executa TypeScript apagando os tipos, **sem conferi-los**. O `npm run conferir` chama o compilador, que não encontrou erros na versão 7.1.

## A regra que se defende sozinha

```ts testes/arquitetura.test.ts
import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { test } from "node:test";

const importados = (arquivo: string) =>
  [...readFileSync(arquivo, "utf8").matchAll(/from "([^"]+)"/g)].map((achado) => achado[1]!);

test("o domínio não importa nada de fora dele", () => {
  for (const arquivo of globSync("src/dominio/*.ts"))
    for (const nome of importados(arquivo)) assert.match(nome, /^\.\/[\w-]+\.ts$/, `${arquivo} importa ${nome}`);
});

test("a aplicação não conhece o Google Cloud, nem HTTP", () => {
  for (const arquivo of globSync("src/aplicacao/*.ts"))
    for (const nome of importados(arquivo))
      assert.match(nome, /^(\.\/|\.\.\/dominio\/|node:timers)/, `${arquivo} importa ${nome}`);
});
```

A pasta `aplicacao` só pode importar ela mesma, o domínio e um temporizador do Node.js. No dia em que alguém escrever `import { Firestore }` ali, com pressa, o teste reprova e **diz o nome do arquivo**.

> [!nao] Não esconda o que a nuvem tem de especial.
>
> A tentação é criar uma porta genérica, como `salvar(qualquerCoisa)`, para “poder trocar de nuvem um dia”. Ela perde o que o Firestore faz bem, que é gravar dois documentos juntos, e não protege de nada. As portas daqui falam a língua do **estádio**: criar pedido, mudar painel, cobrar depois.

> [!atencao] O preço da separação
>
> Os adaptadores somam cinco arquivos pequenos. Em troca, os doze testes de regra rodam em menos de um segundo, sem emulador. A separação **não** torna a mudança de nuvem gratuita: o jeito de cobrar, de dar permissões e de vigiar muda inteiro. Ela protege as regras, e só.
