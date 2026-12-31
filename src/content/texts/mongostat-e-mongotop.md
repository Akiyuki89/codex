> [!definicao]
>
> O **mongostat** imprime, a cada segundo, uma linha com o resumo do servidor. O **mongotop** mostra em quais **coleções** o tempo está indo.

> [!analogia] Painel do carro
>
> O velocímetro e o conta-giros mostram **agora**. Uma olhada, e você sabe se está tudo bem. Mas não contam quanto você correu ontem: para isso, existe o **diário de bordo**.

```animacao
painel-do-carro-mongodb
```

## mongostat

Com um programa gravando ao fundo:

```js carga.mjs
import { MongoClient } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URI);
const db = cliente.db();
const fim = Date.now() + 9000;
while (Date.now() < fim) {
  await Promise.all(Array.from({ length: 20 }, (_, i) => db.collection("cliques").insertOne({ i, em: new Date() })));
  await db.collection("pedidos").find({ cliente: 1 }).toArray();
}
await cliente.close();
```

```bash
node carga.mjs &
sleep 2
mongostat --rowcount 4 -o="insert,query,getmore,dirty,used,qrw,conn"
```

```text saída
insert query getmore dirty  used qrw conn
  5675   283       0  3.7% 27.8% 0|0   25
  5827   292       0  3.6% 28.2% 0|0   25
  5017   249       0  3.6% 28.7% 0|0   25
  4929   246       0  2.8% 28.8% 16|0   25
```

| Coluna | O que é | Preocupa quando |
| --- | --- | --- |
| `insert`, `query`... | Operações por segundo | Muda muito do habitual |
| `dirty` | Memória mudada, ainda fora dos arquivos | Passa de 5%, e piora em 20% |
| `used` | Quanto do cache está ocupado | Passa de 80% por muito tempo |
| `qrw` | Fila de leitura e gravação | Diferente de zero |
| `conn` | Conexões abertas | Cresce sem parar |

Um `*` na frente do número indica operações que vieram da **replicação**.

## mongotop

```bash
mongotop --rowcount 1 3
```

```text saída
ns         total    read     write
cliques    3263ms   0ms      3263ms
pedidos    60ms     60ms     0ms
```

O `3` é o intervalo, em segundos. Se uma coleção de que ninguém falou está no topo, é por ela que você começa.

```ramos
Está lento agora. Qual comando?
Quero saber se o banco está sobrecarregado -> mongostat
Quero saber em qual coleção -> mongotop
Quero saber qual consulta -> currentOp
Quero saber de ontem -> Métricas guardadas, no Prometheus ou no Atlas
```

> [!nao] Permissão
>
> Em um banco com senha, os dois precisam de um usuário com o papel `clusterMonitor`. Não use o administrador só para olhar números.

> [!atencao] Conheça o normal
>
> Rode o `mongostat` em um dia **tranquilo** e guarde dez linhas. No dia do problema, sem saber o normal, todo número parece assustador.
