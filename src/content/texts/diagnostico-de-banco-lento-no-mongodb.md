> [!definicao]
>
> **Diagnosticar** é chegar à causa por **eliminação**, com uma pergunta por vez, em vez de testar soluções ao acaso.

> [!analogia] Pronto-socorro
>
> O médico não começa pela ressonância. Mede a pressão, a febre, pergunta "**desde quando?**" e "**comeu algo diferente?**". Em dois minutos, já descartou quase tudo.

```animacao
pronto-socorro-mongodb
```

## Dez minutos

**O roteiro**

```fluxo
É o banco mesmo? -> O que roda agora? -> Falta máquina? -> O que mudou? -> Conserte e confira
```

**1. É o banco?** Meça na aplicação quanto do tempo é a consulta. Se o banco responde em 3 ms, o problema é outro.

**2. O que está rodando, e como está a máquina?** Um retrato só:

```js retrato.js
const s = db.serverStatus(), c = s.wiredTiger.cache, n = Number;
const fila = n(s.queues.execution.read.normalPriority.queueLength) + n(s.queues.execution.write.normalPriority.queueLength);
print("conexões:", s.connections.current, "| ativas:", s.connections.active, "| fila:", fila);
print("cache:", Math.round(100 * n(c["bytes currently in the cache"]) / n(c["maximum bytes configured"])) + "%",
      "| sujo:", Math.round(100 * n(c["tracked dirty bytes in the cache"]) / n(c["maximum bytes configured"])) + "%");
const ops = db.getSiblingDB("admin").aggregate([
  { $currentOp: { allUsers: true } },
  { $match: { active: true, ns: /^loja\./, "command.hello": { $exists: false } } },
  { $group: { _id: { app: "$appName", ns: "$ns", plano: "$planSummary" }, quantas: { $sum: 1 }, maisAntiga: { $max: "$microsecs_running" } } },
  { $sort: { quantas: -1 } }, { $limit: 3 },
]).toArray();
ops.forEach((o) => print(`${o.quantas}x ${o._id.app} em ${o._id.ns}: ${o._id.plano ?? "começando"}`));
```

Rodando em um banco com um problema plantado:

```js problema.mjs
import { MongoClient } from "mongodb";
const cliente = new MongoClient(process.env.MONGODB_URI, { appName: "api-loja", maxPoolSize: 50 });
const c = cliente.db().collection("pedidos");
for (let k = 0; k < 20; k++) await c.insertMany(Array.from({ length: 20000 }, (_, i) => ({ cpf: String(k * 20000 + i), obs: "x".repeat(100) })));
console.log("carga pronta");
const fim = Date.now() + 9000;
await Promise.all(Array.from({ length: 40 }, async () => { while (Date.now() < fim) await c.find({ cpf: String(Math.floor(Math.random() * 4e5)) }).toArray(); }));
await cliente.close();
```

```bash
mongosh --quiet --file retrato.js
```

```text saída
conexões: 47 | ativas: 43 | fila: 10
cache: 80% | sujo: 0%
39x api-loja em loja.pedidos: COLLSCAN
1x api-loja em loja.pedidos: começando
```

Dezenas de operações iguais, sem índice (`COLLSCAN`), da mesma aplicação. Diagnóstico feito.

**3. Falta máquina?** `top` para o processador, `iostat -x 1` para o disco, `df -h` para o espaço.

**4. O que mudou?** Versão nova da aplicação, campanha, relatório, índice apagado, coleção que cresceu. Nove em dez vezes, a resposta está aqui.

## Do sintoma à causa

```ramos
O que o retrato mostrou
Muitas iguais com COLLSCAN -> Índice que falta, ou que alguém apagou
Uma operação antiga e enorme -> Relatório. Encerre e mude de horário
Fila alta, e nada lento -> Muita gente gravando na mesma ficha
Cache cheio e muito disco -> O que se usa não cabe na memória
Conexões no limite -> Vazamento, ou cópias demais da aplicação
Tudo calmo no banco -> Rede, pool da aplicação ou outro serviço
```

## Alívio e conserto

Primeiro, **estanque**: encerre a operação, desligue a tela que a chama, bloqueie com [query settings](/conceitos/query-settings). Depois, com calma, crie o índice e publique.

> [!nao] Reiniciar
>
> Parece resolver. Na verdade, joga fora a memória aquecida e a lista de operações, que eram a **prova**. O banco volta frio, mais lento, e a causa continua lá.

> [!atencao] Escreva enquanto acontece
>
> "09h12: p95 em 4 s. 09h15: 34 consultas sem índice. 09h18: índice criado. 09h20: normal." No próximo problema, essa página vale mais do que qualquer artigo.
