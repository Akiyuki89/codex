> [!definicao]
>
> Um **cache** é uma memória rápida, como o [Redis](/conceitos/cache-de-queries-com-redis), com **respostas prontas**. A aplicação olha nele antes. Só vai ao MongoDB se não achar.

> [!analogia] Preço na lousa
>
> "Quanto é o pão de queijo?" O caixa poderia abrir o sistema a cada pergunta. Em vez disso, escreve **na lousa**. Só precisa lembrar de **apagar** quando o preço muda.

```animacao
preco-na-lousa-mongodb
```

## Rodando

```js cache.mjs
import { MongoClient } from "mongodb";
import { createClient } from "redis";

const mongo = new MongoClient(process.env.MONGODB_URI);
const redis = await createClient({ url: process.env.REDIS_URL }).connect();
const vendas = mongo.db().collection("vendas");
await vendas.insertMany(Array.from({ length: 80000 }, (_, i) => ({ produto: "p" + (i % 300), qtd: i % 7 })));

let idasAoBanco = 0;
const calcular = () => {
  idasAoBanco++;
  return vendas.aggregate([{ $group: { _id: "$produto", total: { $sum: "$qtd" } } }, { $sort: { total: -1, _id: 1 } }, { $limit: 3 }]).toArray();
};

const andamento = new Map();
async function comCache(chave, segundos, buscar) {
  const pronto = await redis.get(chave);
  if (pronto) return JSON.parse(pronto);
  if (!andamento.has(chave)) {
    andamento.set(chave, (async () => {
      const valor = await buscar();
      await redis.set(chave, JSON.stringify(valor), { EX: segundos });
      return valor;
    })().finally(() => andamento.delete(chave)));
  }
  return andamento.get(chave); // os outros esperam a mesma busca
}

const medir = async (nome, f) => { const t = performance.now(); await f(); console.log(nome.padEnd(24), (performance.now() - t).toFixed(1), "ms"); };
await medir("primeira vez", () => comCache("mais-vendidos", 60, calcular));
await medir("segunda vez", () => comCache("mais-vendidos", 60, calcular));
await redis.del("mais-vendidos");
idasAoBanco = 0;
await Promise.all(Array.from({ length: 200 }, () => comCache("mais-vendidos", 60, calcular)));
console.log("idas ao banco, com 200 pedidos juntos:", idasAoBanco);
await mongo.close(); await redis.close();
```

```bash
npm install mongodb redis
node cache.mjs
```

```text saída
primeira vez             21.5 ms
segunda vez              0.4 ms
idas ao banco, com 200 pedidos juntos: 1
```

Duzentos pedidos chegaram juntos com o cache vazio, e só **um** foi ao banco. Sem o `andamento`, seriam duzentos. Esse tropeço se chama *cache stampede*.

## Quando jogar fora

| Jeito | Bom para |
| --- | --- |
| Prazo curto (30 a 60 s) | Quase tudo. Comece por aqui |
| Apagar ao gravar | Preço, estoque, perfil |
| [Change stream](/conceitos/change-streams) que apaga | Quando **outros** programas também gravam |

Apagar e deixar a próxima leitura refazer é mais seguro do que tentar **atualizar** o cache.

```ramos
Preciso de cache?
A consulta não tem índice -> Não. Crie o índice
Busca por _id, já em 1 ms -> Quase nunca vale
Conta pesada, igual para todos -> Sim
Diferente para cada pessoa -> Pouco. Cada resposta é usada uma vez só
O MongoDB já tem tudo na memória -> Meça antes. Talvez não ganhe nada
```

> [!nao] O cache que esconde o problema
>
> Funciona meses. Um dia o Redis reinicia, **tudo** vai ao banco de uma vez, e ele cai. O banco precisa aguentar, mesmo devagar, sem o cache. Teste desligando.

> [!atencao] Nunca guarde a resposta de um para outro
>
> A chave deve ter tudo o que muda a resposta: loja, idioma, permissão. `pedidos` como chave mostra os pedidos da Ana para o Beto. É um dos vazamentos mais comuns.
