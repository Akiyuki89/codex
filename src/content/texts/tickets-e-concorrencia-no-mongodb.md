> [!definicao]
>
> Um **ticket** é a autorização para uma operação trabalhar no motor de armazenamento. Há um tanto para ler e outro para gravar. Acabaram? A próxima **espera**.

> [!analogia] Caixas do banco
>
> Há oito guichês. Chegam cem pessoas. Pôr cem cadeiras de atendente **atrás do mesmo cofre** não ajuda: elas se atropelam. A fila anda quando **cada atendimento é curto**.

```animacao
guiches-do-banco-mongodb
```

## Ver a fila

```js mongosh
const q = db.serverStatus().queues.execution;
["read", "write"].map((t) => {
  const n = q[t].normalPriority;
  return { tipo: t, tickets: n.totalTickets, livres: n.available, naFila: Number(n.queueLength) };
})
```

O resultado:

```text resposta
[
  { tipo: 'read', tickets: 16, livres: 16, naFila: 0 },
  { tipo: 'write', tickets: 16, livres: 16, naFila: 0 }
]
```

O número de tickets muda sozinho: o MongoDB experimenta mais e menos e fica com o que atende mais gente. O teto é 128. Um número **baixo**, com fila zero, é saudável.

## Provocar uma fila

Trinta pessoas pedindo, ao mesmo tempo, uma busca sem índice. Depois, a mesma coisa com índice:

```js fila.mjs
import { MongoClient } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URI, { maxPoolSize: 40 });
const pedidos = cliente.db().collection("pedidos");
await pedidos.insertMany(Array.from({ length: 80000 }, (_, i) => ({ cliente: i % 8000, total: i })));

async function rodada(nome) {
  const inicio = performance.now();
  let feitas = 0;
  await Promise.all(Array.from({ length: 30 }, async (_, p) => {
    for (let i = 0; i < 10; i++) { await pedidos.find({ cliente: p * 100 + i }).toArray(); feitas++; }
  }));
  const ms = performance.now() - inicio;
  console.log(nome.padEnd(11), `${feitas} buscas,`, `${(ms / 10).toFixed(0)} ms cada uma, com 30 pessoas ao mesmo tempo`);
}

await rodada("sem índice");
await pedidos.createIndex({ cliente: 1 });
await rodada("com índice");
await cliente.close();
```

```bash
node fila.mjs
```

```text saída
sem índice  300 buscas, 208 ms cada uma, com 30 pessoas ao mesmo tempo
com índice  300 buscas, 5 ms cada uma, com 30 pessoas ao mesmo tempo
```

Ninguém aumentou o número de guichês. O atendimento ficou **curto**, e a fila sumiu.

```ramos
Fila crescendo
Uma operação lenta no currentOp -> Crie o índice, ou encerre a operação
Muitas gravações na mesma ficha -> Mude o modelo: a disputa é por ela
Disco no limite -> Disco mais rápido, ou caber na memória
Tudo rápido, e gente demais -> Mais máquina, ou cache na frente
```

> [!nao] Aumentar os tickets à mão
>
> O parâmetro existe (`storageEngineConcurrentReadTransactions`), e quase sempre piora: mais gente disputando o mesmo disco. A documentação sugere deixar o ajuste automático.

> [!atencao] O que pôr no painel
>
> `queueLength` de leitura e de gravação. Zero o dia todo é o esperado. Acima de zero por um minuto seguido, algo ficou lento. Veja [Alertas](/conceitos/alertas-do-mongodb).
