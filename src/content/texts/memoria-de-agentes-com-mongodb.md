> [!definicao]
>
> Um **agente** é um modelo de linguagem que executa tarefas em vários passos. Ele **não lembra de nada** entre uma chamada e outra. A memória é o que o seu programa guarda no banco e devolve a ele.

> [!analogia] Médico com prontuário
>
> O médico atende trinta pessoas por dia. Ele não decora ninguém: abre o **prontuário**. Lá está a conversa de hoje, a alergia que vale para sempre e em que fase do tratamento você está. São três anotações diferentes.

```animacao
prontuario-do-medico-mongodb
```

## Três memórias

| Memória | Exemplo | Como guardar |
| --- | --- | --- |
| Curta | As últimas mensagens | Uma ficha por mensagem, com validade |
| Longa | "A Ana é vegetariana" | Uma ficha por fato, com vetor |
| Estado | "Passo 3 de 5: esperando aprovação" | Uma ficha por tarefa |

## A conversa

```js mongosh
db.mensagens.createIndex({ conversa: 1, em: -1 })
db.mensagens.createIndex({ em: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 30 })
```

O resultado:

```text resposta
conversa_1_em_-1
em_1
```

Mande ao modelo só as **últimas** mensagens. O histórico inteiro é caro e atrapalha.

## Os fatos

```js memoria.mjs
import { MongoClient } from "mongodb";
import { vetorizar } from "./vetores.mjs";

const cliente = new MongoClient(process.env.MONGODB_URI);
const fatos = cliente.db().collection("fatos");

export async function lembrar(pessoa, chave, texto) {
  const [vetor] = await vetorizar([texto]);
  await fatos.updateOne({ pessoa, chave }, { $set: { texto, vetor, em: new Date() } }, { upsert: true });
}

export async function recordar(pessoa, assunto, limit = 1) {
  const [queryVector] = await vetorizar([assunto]);
  return (await fatos.aggregate([
    { $vectorSearch: { index: "vetores", path: "vetor", queryVector, numCandidates: 50, limit, filter: { pessoa } } },
  ]).toArray()).map((f) => f.texto);
}

await fatos.createIndex({ pessoa: 1, chave: 1 }, { unique: true });
await lembrar("ana", "comida", "Ana come carne e adora churrasco");
await lembrar("ana", "comida", "Ana virou vegetariana");
await lembrar("ana", "cidade", "Ana mora em Recife");
await lembrar("beto", "comida", "Beto tem alergia a camarão");

await fatos.createSearchIndex({ name: "vetores", type: "vectorSearch", definition: { fields: [
  { type: "vector", path: "vetor", numDimensions: 384, similarity: "cosine" }, { type: "filter", path: "pessoa" },
] } });
while (!(await fatos.listSearchIndexes("vetores").toArray())[0].queryable) await new Promise((r) => setTimeout(r, 500));

console.log(await recordar("ana", "sugestão de restaurante para o jantar"));
console.log(await recordar("beto", "sugestão de restaurante para o jantar"));
await cliente.close();
```

```bash
node memoria.mjs
```

```text saída
[ 'Ana virou vegetariana' ]
[ 'Beto tem alergia a camarão' ]
```

Repare na Ana: o fato novo **substituiu** o antigo, porque os dois têm a mesma `chave`. Sem isso, o agente leria "adora churrasco" e "virou vegetariana", e escolheria um no sorteio.

## O estado da tarefa

```js mongosh
db.tarefas.insertOne({ _id: "reembolso-81", passo: 3, de: 5, espera: "aprovação", versao: 7 })
db.tarefas.updateOne({ _id: "reembolso-81", versao: 7 }, { $set: { passo: 4, espera: null }, $inc: { versao: 1 } }).modifiedCount
```

O resultado:

```text resposta
{ acknowledged: true, insertedId: 'reembolso-81' }
1
```

Se o servidor cair, o agente volta ao passo 4, e não ao 1. A `versao` impede que duas cópias avancem a mesma tarefa: é o [controle otimista](/conceitos/controle-otimista-no-mongodb).

Ferramentas como o LangGraph já trazem uma peça que grava esse estado no MongoDB.

```ramos
Vale guardar para sempre?
Preferência que a pessoa disse -> Sim, com jeito de editar
O que ela pediu ontem -> Por alguns dias
Senha, cartão, documento -> Nunca
Um palpite do modelo sobre ela -> Só depois de confirmar com ela
```

> [!nao] Sem filtro por pessoa
>
> Sem o `filter`, o agente conta para o Beto o que a Ana disse. Ponha a pessoa no filtro **e** em um teste automático.

> [!atencao] "O que você sabe sobre mim?"
>
> Mostre os fatos em uma tela, com um botão de apagar. É direito da pessoa pela [LGPD](/conceitos/lgpd-no-mongodb), e ela mesma corrige os erros do agente.
