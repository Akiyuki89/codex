> [!definicao]
>
> **Métrica** é um número medido de tempos em tempos. No MongoDB, quase todas vêm do comando **`serverStatus`**.

> [!analogia] Exame de sangue
>
> O laboratório mede centenas de coisas. O médico olha **meia dúzia** primeiro, e só vai às outras se algo está fora. E o exame de hoje vale pouco sem o do ano passado para **comparar**.

```animacao
consulta-de-rotina-mongodb
```

## Os dez

| O que | Onde está | Preocupa quando |
| --- | --- | --- |
| Tempo médio por operação | `opLatencies` | Sobe em relação à semana passada |
| Operações por segundo | `opcounters` | Muda sem motivo |
| Conexões abertas | `connections.current` | Cresce em escada |
| Fila | `queues.execution` | Acima de zero por mais de um minuto |
| Cache ocupado | `wiredTiger.cache` | Mais de 80%, com muita leitura de disco |
| Cache sujo | idem | Mais de 5% |
| Fichas olhadas por ficha devolvida | `metrics.queryExecutor` | Passa de 100 |
| Atraso das réplicas | `rs.status()` | Mais de 10 s |
| Janela do oplog | `rs.printReplicationInfo()` | Menos de 24 h |
| Disco livre | O sistema | Menos de 30% |

## Ler alguns, na mão

```js metricas.js
const foto = () => {
  const s = db.serverStatus();
  return { q: s.metrics.queryExecutor, d: s.metrics.document, l: s.opLatencies.reads, c: s.wiredTiger.cache, con: s.connections };
};
const a = foto();
for (let i = 0; i < 40; i++) db.pedidos.find({ cliente: i }).toArray();
const b = foto();
const dif = (f) => Number(f(b)) - Number(f(a));

print("tempo médio de leitura:", (dif((x) => x.l.latency) / dif((x) => x.l.ops) / 1000).toFixed(1), "ms");
print("olhadas por devolvida:", Math.round(dif((x) => x.q.scannedObjects) / dif((x) => x.d.returned)));
print("cache ocupado:", Math.round(100 * Number(b.c["bytes currently in the cache"]) / Number(b.c["maximum bytes configured"])) + "%");
print("conexões:", b.con.current);
```

```bash
mongosh loja --quiet --file metricas.js
```

```text saída
tempo médio de leitura: 5.4 ms
olhadas por devolvida: 500
cache ocupado: 4%
conexões: 4
```

Para devolver uma ficha, ele olhou quinhentas: falta um índice em `cliente`. Com ele:

```bash
mongosh loja --quiet --eval 'db.pedidos.createIndex({ cliente: 1 })'
mongosh loja --quiet --file metricas.js
```

```text saída
cliente_1
tempo médio de leitura: 0.2 ms
olhadas por devolvida: 1
cache ocupado: 4%
conexões: 4
```

## Números que só crescem

`opcounters.query: 8412377` não diz nada sozinho: é o total **desde que o servidor subiu**. Leia duas vezes e divida pelo tempo. O Prometheus faz isso com `rate()`.

```ramos
Por onde começo a olhar?
As pessoas reclamam -> Tempo médio e fila
Só um serviço reclama -> Conexões e pool dele
Lento desde ontem -> Compare cada número com o mesmo horário da semana passada
Ninguém reclama -> Disco livre, atraso e janela do oplog
```

> [!nao] Painel com cem gráficos
>
> Na hora do problema, ninguém acha nada. Um painel com os dez da tabela, na ordem, e os outros em uma página à parte.

> [!atencao] Meça do lado de cá também
>
> O banco pode responder em 2 ms, e a pessoa esperar 3 s. Meça o tempo **na aplicação**, incluindo a espera por uma conexão. A diferença entre os dois é uma pista.
