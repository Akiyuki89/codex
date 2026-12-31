> [!definicao]
>
> O **pool** é o conjunto de conexões que a aplicação mantém abertas e **reaproveita**. O `maxPoolSize` diz até quantas ela pode abrir por servidor.

> [!analogia] Carrinhos do mercado
>
> Dez carrinhos atendem centenas de clientes por dia, porque **voltam** logo. Com três, forma-se fila na porta. Com quinhentos, ninguém anda nos **corredores**.

```animacao
carrinhos-do-mercado-mongodb
```

## Quantas bastam?

Mil consultas, chegando juntas, com pools diferentes:

```js pool.mjs
import { MongoClient } from "mongodb";

const base = new MongoClient(process.env.MONGODB_URI);
const semente = base.db().collection("p");
await semente.insertMany(Array.from({ length: 5000 }, (_, i) => ({ _id: i, total: i })));
await base.close();

for (const maxPoolSize of [1, 5, 20, 100]) {
  const cliente = new MongoClient(process.env.MONGODB_URI, { maxPoolSize, minPoolSize: maxPoolSize });
  const p = cliente.db().collection("p");
  await Promise.all(Array.from({ length: 300 }, (_, i) => p.findOne({ _id: i }))); // aquece
  const t = performance.now();
  for (let r = 0; r < 5; r++) await Promise.all(Array.from({ length: 1000 }, (_, i) => p.findOne({ _id: i })));
  console.log(`pool de ${String(maxPoolSize).padStart(3)}:`, Math.round(5000 / ((performance.now() - t) / 1000) / 1000), "mil consultas por segundo");
  await cliente.close();
}
```

```bash
node pool.mjs
```

```text saída
pool de   1: 4 mil consultas por segundo
pool de   5: 11 mil consultas por segundo
pool de  20: 12 mil consultas por segundo
pool de 100: 9 mil consultas por segundo
```

De 1 para 5, ajuda. Depois disso, quase nada, ou até piora: quem limita passa a ser o processador, e não as conexões.

## A conta

**Quantas conexões chegam ao banco**

```fluxo
Cópias da aplicação × maxPoolSize -> + 2 ou 3 de vigilância por cópia -> × as aplicações diferentes -> Abaixo do limite do servidor
```

Vinte contêineres com o padrão de 100 podem abrir **2.000**. Um plano grátis do Atlas aceita 500. Cada conexão gasta até cerca de 1 MB de memória do servidor.

Para achar o valor de cada cópia:

> consultas por segundo × tempo de cada uma, em segundos = conexões ocupadas ao mesmo tempo

400 consultas por segundo, de 5 ms cada, ocupam **2**. Com folga para picos, 10 é bastante.

## Os ajustes

```js trecho
new MongoClient(uri, {
  maxPoolSize: 20,
  minPoolSize: 2,           // não começa do zero depois de uma pausa
  maxIdleTimeMS: 60_000,    // devolve as paradas
  waitQueueTimeoutMS: 2000, // não espera por uma vaga para sempre
});
```

```ramos
O que está acontecendo?
Erro "timed out while checking out a connection" -> O pool encheu. Veja antes se há consulta lenta
Conexões sobem sem parar -> Um MongoClient novo a cada pedido. Crie um só
Pico de conexões ao publicar versão -> Cópias velhas e novas juntas. Conte com o dobro
Serverless -> maxPoolSize baixo e o cliente fora da função
```

> [!nao] Aumentar o pool quando está lento
>
> Se cada consulta leva 2 segundos, mais conexões mandam mais trabalho a um banco que já não dá conta. Primeiro o índice, depois o pool.

> [!atencao] Veja quantas são
>
> `db.serverStatus().connections` mostra `current` e `available`. Ponha `current` no painel: uma subida em escada, que nunca desce, é vazamento.
