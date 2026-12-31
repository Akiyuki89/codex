> [!definicao]
>
> Um **teste de carga** simula muita gente usando o sistema ao mesmo tempo, para achar **a partir de quando** ele fica lento.

> [!analogia] Ponte antes da inauguração
>
> Enchem a ponte de **caminhões parados** e medem quanto ela cede. Um carro só não prova nada. E ninguém espera o primeiro feriado para descobrir.

```animacao
ponte-com-caminhoes-mongodb
```

## Um medidor de trinta linhas

```js carga.mjs
import { MongoClient } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URI, { maxPoolSize: 100 });
const pedidos = cliente.db().collection("pedidos");
const TOTAL = 60000, CLIENTES = 6000;
await pedidos.insertMany(Array.from({ length: TOTAL }, (_, i) => ({ _id: i, cliente: i % CLIENTES, em: new Date(1.7e12 + i * 1000), total: i % 300 })));
await pedidos.createIndex({ cliente: 1, em: -1 });
const sorteio = (n) => Math.floor(Math.random() * n);

// oito em cada dez olham os seus pedidos; dois compram
async function umaPessoa() {
  if (Math.random() < 0.8) await pedidos.find({ cliente: sorteio(CLIENTES) }).sort({ em: -1 }).limit(10).toArray();
  else await pedidos.insertOne({ cliente: sorteio(CLIENTES), em: new Date(), total: 10 });
}

for (const pessoas of [5, 20, 80, 320]) {
  const tempos = [];
  const fim = performance.now() + 3000;
  await Promise.all(Array.from({ length: pessoas }, async () => {
    while (performance.now() < fim) {
      const t = performance.now(); await umaPessoa(); tempos.push(performance.now() - t);
    }
  }));
  tempos.sort((a, b) => a - b);
  const p = (x) => tempos[Math.floor(tempos.length * x)].toFixed(1).padStart(5);
  console.log(`${String(pessoas).padStart(3)} ao mesmo tempo: ${String(Math.round(tempos.length / 3)).padStart(5)} por segundo | metade em ${p(0.5)} ms | p95 ${p(0.95)} ms`);
}
await cliente.close();
```

```bash
node carga.mjs
```

```text saída
  5 ao mesmo tempo:  6966 por segundo | metade em   0.5 ms | p95   2.0 ms
 20 ao mesmo tempo: 11184 por segundo | metade em   1.4 ms | p95   3.5 ms
 80 ao mesmo tempo: 10154 por segundo | metade em   7.0 ms | p95  12.9 ms
320 ao mesmo tempo:  9224 por segundo | metade em  34.0 ms | p95  44.7 ms
```

Leia de cima para baixo. O número por segundo **para de crescer** em algum ponto. Dali em diante, mais gente só aumenta a **espera**. Esse é o limite, nesta máquina, com estes dados.

**p95** é o tempo em que 95% das respostas couberam. Uma média bonita esconde os 5% que esperaram muito.

## Para valer

| Faça | Por quê |
| --- | --- |
| Banco à parte, do mesmo tamanho | Nunca teste em produção sem combinar |
| Volume real de fichas | Com mil fichas, até sem índice é rápido |
| Teste a **API**, com k6 ou outra ferramenta de carga | O gargalo pode estar no seu código |
| Pelo menos 15 minutos | Pega checkpoints e memória cheia |
| Máquina geradora separada | Senão ela disputa o processador com o banco, como aqui |

## Antes e depois

O teste vale mais como **comparação**. Rode, mude **uma** coisa, rode de novo.

```ramos
O limite chegou cedo. O que olhar?
Processador do banco em 100% -> Falta índice, ou agregação pesada
Disco ocupado -> Não cabe na memória
Banco tranquilo, e a API lenta -> O gargalo é a API ou o pool
Tudo tranquilo -> O gerador de carga é que não dá conta
```

> [!nao] Buscar sempre o mesmo cliente
>
> A ficha fica na memória, e o resultado é lindo e falso. Sorteie entre **muitos**, como na vida real.

> [!atencao] Quanto de folga
>
> Se o pico do ano é de 300 por segundo, o sistema deve aguentar **600** com o p95 dentro do prometido. A folga cobre a campanha que ninguém avisou e o servidor que caiu.
