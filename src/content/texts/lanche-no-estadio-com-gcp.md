> [!definicao]
>
> Um sistema de **pedidos em tempo real** recebe o pedido, cobra e mostra tudo na tela de quem prepara, em cerca de um segundo. O difícil não é um pedido. É **todo mundo pedir ao mesmo tempo**, com a empresa de cobrança lenta e mensagens que chegam repetidas ou fora de ordem.

> [!analogia] O ambulante que fazia tudo sozinho
>
> No jogo do bairro, seu Dirceu anota, cobra, dá o troco, faz o cachorro-quente e só então olha para o próximo. Com dez pessoas funciona. No estádio cheio, a fila dá a volta. A solução não é um Dirceu mais rápido. É **alguém que só anota**, com letra legível, e passa o papel adiante.

```animacao
ambulante-sozinho-estadio
```

## O que o estádio precisa

O estádio é inventado. O pedido do cliente é este: 45 mil lugares, uma dúzia de balcões grandes, e o torcedor pede **do assento**. No balcão, um tablet mostra os pedidos entrando. Quando o lanche fica pronto, um corredor leva.

Quarenta mil pedidos em quinze minutos dão perto de **45 por segundo**. No resto da semana, zero. Comprar servidores para esse quarto de hora seria pagar o estádio cheio todos os dias. É o tipo de movimento para o qual a nuvem foi feita.

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Todos no mesmo minuto | O pedido espera, e o torcedor desiste | A API só anota e responde. O resto acontece depois |
| A cobrança é de outra empresa | Ela aceita 30 por segundo e às vezes cai | Uma fila cobra no ritmo certo e tenta de novo |
| O aviso que se perde | O pedido existe, e o balcão não sabe | Pedido e aviso são gravados no mesmo gesto |
| Mensagem repetida ou atrasada | Um lanche entregue volta para a tela | Cada mudança tem um número, e o velho é ignorado |
| Todos no mesmo documento | O painel vira um gargalo | Um painel por balcão, gravado em lotes |

## O caminho de um pedido

**Do assento ao balcão**

```fluxo
Celular -> API no Cloud Run -> Firestore -> Eventarc -> Trabalhador no Cloud Run -> Pub/Sub -> Painel do balcão
```

```ramos
O Pub/Sub espalha a notícia
Painel -> Junta as novidades de cada balcão e grava no Firestore, que avisa os tablets
Cobrança -> Põe uma tarefa no Cloud Tasks, que chama a empresa de cobrança no ritmo dela
```

São três programas, feitos com a mesma imagem: a **API** fala com o público, o **trabalhador** reage a avisos, e o **painel** cuida das telas.

## As pastas

```arvore
estadio/
├── src/
│   ├── dominio/  # o pedido e o painel, sem nada de nuvem
│   ├── aplicacao/  # receber, cobrar, mostrar
│   ├── infra/  # Firestore, Pub/Sub, Cloud Tasks
│   ├── http/
│   └── main.ts
├── local/  # a nuvem de mentira
├── medir/
├── testes/
└── infra/  # Terraform
```

```json package.json
{
  "name": "lanche-no-estadio",
  "private": true,
  "type": "module",
  "engines": { "node": ">=24" },
  "scripts": {
    "nuvem": "node --env-file=local/local.env local/nuvem.ts",
    "api": "PAPEL=api PORT=29090 node --env-file=local/local.env src/main.ts",
    "trabalhador": "PAPEL=trabalhador PORT=29091 node --env-file=local/local.env src/main.ts",
    "painel": "PAPEL=painel node --env-file=local/local.env src/main.ts",
    "conferir": "tsc",
    "test": "node --env-file=local/local.env --test --test-concurrency=1 testes/*.test.ts",
    "intervalo": "node --env-file=local/local.env medir/intervalo.ts"
  },
  "dependencies": {
    "@google-cloud/firestore": "9.4.1",
    "@google-cloud/pubsub": "6.5.2",
    "@google-cloud/tasks": "7.4.1",
    "google-auth-library": "11.4.1"
  },
  "devDependencies": {
    "@types/node": "26.6.12",
    "typescript": "7.1.2"
  }
}
```

## O que é de verdade e o que é de mentira

Este projeto **não foi colocado no Google Cloud**. Ele rodou inteiro em um computador, com as bibliotecas oficiais do Google. Você precisa saber o que está por trás de cada peça:

| Peça | No seu computador |
| --- | --- |
| Firestore e Pub/Sub | Os **emuladores oficiais** do Google |
| Eventarc e Cloud Tasks | Não têm emulador oficial. Escrevemos uma imitação |
| Empresa de cobrança | Imitação: demora 120 milésimos e aceita 30 por segundo |
| Cloud Run | Programas comuns do Node.js |
| Terraform | Conferido e testado com um provedor simulado, sem criar nada |

A imitação é este arquivo. Ela é **maldosa de propósito**: embaralha os avisos e repete 5% deles, porque a documentação do Google diz que isso pode acontecer.

```ts local/nuvem.ts
// O que não tem emulador oficial: o gatilho do Eventarc, a fila do Cloud Tasks e a empresa de cobrança.
import { createServer } from "node:http";
import { setTimeout as pausa } from "node:timers/promises";
import { Firestore } from "@google-cloud/firestore";
import { PubSub } from "@google-cloud/pubsub";

const projectId = process.env.PROJETO!;
const trabalhador = process.env.URL_DO_TRABALHADOR!;
const POR_SEGUNDO = 30; // o que a empresa de cobrança aceita
const TENTATIVAS = 8;

async function chamar(caminho: string, cabecalhos: Record<string, string>, corpo?: string) {
  try {
    const r = await fetch(trabalhador + caminho, { method: "POST", headers: cabecalhos, body: corpo });
    return r.ok;
  } catch {
    return false; // o trabalhador caiu
  }
}

// ---- Pub/Sub: aqui o emulador é o oficial, e só criamos o tópico e as assinaturas
const pubsub = new PubSub({ projectId });
const topico = pubsub.topic("pedidos");
for (const nome of ["painel", "cobranca"]) await pubsub.subscription(nome).delete().catch(() => {});
await topico.create().catch(() => {});
const comum = { ackDeadlineSeconds: 30, retryPolicy: { minimumBackoff: { seconds: 1 }, maximumBackoff: { seconds: 10 } } };
await topico.createSubscription("painel", comum);
await topico.createSubscription("cobranca", {
  ...comum,
  pushEndpoint: `${trabalhador}/cobranca`,
  filter: 'attributes.situacao = "recebido"',
});

// ---- Eventarc: avisa que nasceu um documento. Embaralha e repete 5%, como a documentação avisa que pode acontecer
async function avisar(id: string) {
  await pausa(Math.random() * 200);
  for (let espera = 500; !(await chamar("/gatilho", { "ce-subject": `documents/eventos/${id}` })); espera *= 2)
    await pausa(Math.min(espera, 10_000));
}
new Firestore({ projectId }).collection("eventos").onSnapshot((foto) => {
  for (const { type, doc } of foto.docChanges()) {
    if (type !== "added") continue;
    const vezes = Math.random() < 0.05 ? [avisar(doc.id), avisar(doc.id)] : [avisar(doc.id)];
    void Promise.all(vezes).then(() => doc.ref.delete()); // faz o papel do TTL, e mantém a escuta leve
  }
});

// ---- Cloud Tasks: ritmo fixo, nome único e espera crescente
type Tarefa = { nome: string; corpo: string; feitas: number };
const fila: Tarefa[] = [];
const nomes = new Set<string>();

async function executar(tarefa: Tarefa) {
  const cabecalhos = { "content-type": "application/json", "x-cloudtasks-taskretrycount": String(tarefa.feitas) };
  if (await chamar("/tarefas", cabecalhos, tarefa.corpo)) return;
  if (++tarefa.feitas >= TENTATIVAS) return;
  await pausa(Math.min(1000 * 2 ** tarefa.feitas, 60_000));
  fila.push(tarefa);
}
setInterval(() => {
  const proxima = fila.shift();
  if (proxima) void executar(proxima);
}, 1000 / POR_SEGUNDO);

// ---- A empresa de cobrança: 120 ms por cobrança, 30 por segundo, e às vezes fora do ar
let modo = "no-ar";
let neste = 0;
setInterval(() => (neste = 0), 1000);
const cobradas = new Map<string, number>();
const conta = { cobrancas: 0, repetidas: 0, negadasPorRitmo: 0 };

async function cobrar(chave: string): Promise<number> {
  if (modo === "fora") return 503;
  if (++neste > POR_SEGUNDO * 1.2) return conta.negadasPorRitmo++, 429;
  await pausa(120);
  const antes = cobradas.get(chave);
  if (antes) return conta.repetidas++, antes; // mesma chave, mesma resposta, sem cobrar de novo
  conta.cobrancas++;
  cobradas.set(chave, 201);
  if (modo === "cobra-e-cai") return 503; // cobrou, e a resposta se perdeu
  return 201;
}

createServer(async (req, res) => {
  const pedacos: Buffer[] = [];
  for await (const p of req) pedacos.push(p);
  const texto = Buffer.concat(pedacos).toString();
  const responder = (status: number, corpo: unknown = {}) =>
    res.writeHead(status, { "content-type": "application/json" }).end(JSON.stringify(corpo));

  if (req.url === "/cobrancas") return responder(await cobrar(String(req.headers["idempotency-key"])));
  if (req.url === "/controle" && req.method === "GET") return responder(200, { ...conta, naFila: fila.length });
  if (req.url === "/controle") return responder(200, { modo: (modo = JSON.parse(texto).modo) });

  // POST /v2/projects/…/queues/cobrancas/tasks
  const { task } = JSON.parse(texto);
  if (nomes.has(task.name)) return responder(409, { error: { code: 409, status: "ALREADY_EXISTS", message: "já existe" } });
  nomes.add(task.name);
  fila.push({ nome: task.name, corpo: Buffer.from(task.httpRequest.body, "base64").toString(), feitas: 0 });
  responder(200, { name: task.name });
}).listen(29092, "127.0.0.1", () => console.log("nuvem de mentira no ar"));
```

```text local/local.env
PROJETO=estadio-local
FIRESTORE_EMULATOR_HOST=127.0.0.1:29080
PUBSUB_EMULATOR_HOST=127.0.0.1:29085
URL_DO_TRABALHADOR=http://127.0.0.1:29091
TAREFAS_LOCAL=http://127.0.0.1:29092
URL_DA_COBRANCA=http://127.0.0.1:29092
FILA=projects/estadio-local/locations/southamerica-east1/queues/cobrancas
CONTA_DOS_EVENTOS=eventos@estadio-local.iam.gserviceaccount.com
```

## Ligar tudo

Com a [CLI do Google](/conceitos/gcloud-cli) e o Java instalados, cada linha vai em um terminal:

```bash
gcloud emulators firestore start --host-port=127.0.0.1:29080
gcloud emulators pubsub start --host-port=127.0.0.1:29085
npm run nuvem
npm run trabalhador
npm run painel
npm run api
```

Nós ligamos os mesmos emuladores direto pelos arquivos Java, sem a `gcloud`. Depois, faça um pedido:

```bash
curl -X PUT 127.0.0.1:29090/pedidos/$(node -p 'crypto.randomUUID()') \
  -H 'content-type: application/json' \
  -d '{"balcao":"b7","assento":"N-12-4","itens":[{"produto":"pipoca","quantidade":2}]}'
```

A resposta chega com `"situacao":"recebido"`. Um ou dois segundos depois, um `GET` no mesmo endereço mostra `"situacao":"pago"`. Nesse meio-tempo, o pedido passou por todas as peças do desenho.

> [!nao] Não comece pela lista de serviços.
>
> O erro comum é escolher Pub/Sub, Cloud Tasks e Firestore porque parecem modernos e depois procurar onde encaixar. Comece pela tabela de perigos. Cada serviço aqui responde a **uma linha** dela. Se a linha não existe no seu caso, o serviço também não precisa existir.

> [!atencao] Tamanho certo
>
> Uma lanchonete com cem pedidos por dia ficaria pior com este projeto. Um programa e um banco resolvem, com muito menos para vigiar. O que justifica seis peças é a combinação de **pico violento** com **terceiro lento**. Sem uma das duas, corte pela metade.
