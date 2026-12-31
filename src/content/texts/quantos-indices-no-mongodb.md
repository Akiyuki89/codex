> [!definicao]
>
> Índice **demais** deixa a escrita lenta e enche a memória. Índice **de menos** deixa a leitura lenta. O certo depende do que o seu sistema mais faz.

> [!analogia] Cópias do mesmo aviso
>
> Um aviso em um mural: um minuto. O mesmo aviso em **doze murais**: doze minutos, toda vez que algo muda. Os murais do corredor vazio não ajudam ninguém.

```animacao
doze-murais-mongodb
```

## Medir o custo

Gravar as mesmas fichas, sem índices e com oito:

```js custo.mjs
import { MongoClient } from "mongodb";

const cliente = new MongoClient(process.env.MONGODB_URI);
const db = cliente.db();
const fichas = () => Array.from({ length: 40_000 }, (_, i) => ({
  a: Math.random(), b: Math.random(), c: Math.random(), d: Math.random(),
  e: Math.random(), f: Math.random(), g: Math.random(), h: Math.random(), i,
}));

async function gravar(nome, indices) {
  const colecao = db.collection(nome);
  for (const campo of indices) await colecao.createIndex({ [campo]: 1 });
  const inicio = performance.now();
  await colecao.insertMany(fichas());
  return performance.now() - inicio;
}

await gravar("aquecer", []);
const sem = await gravar("sem", []);
const com = await gravar("com", [..."abcdefgh"]);
console.log(com > sem * 1.5 ? "com oito índices, bem mais lento" : `parecido: ${sem} ${com}`);
await cliente.close();
```

```bash
node custo.mjs
```

```text saída
com oito índices, bem mais lento
```

## E a memória

```js mongosh
const s = db.com.stats()
s.totalIndexSize > s.storageSize ? "os índices ocupam mais que as fichas" : "os índices ocupam menos que as fichas"
Object.keys(s.indexSizes).length
```

O resultado:

```text resposta
os índices ocupam mais que as fichas
9
```

O banco é rápido enquanto os índices usados ficam na memória. Passou disso, cada busca vai ao disco. Veja [working set](/conceitos/working-set).

## Um guia

| Coleção | Costuma funcionar |
| --- | --- |
| Muito lida, pouco gravada (catálogo) | 5 a 10 |
| Equilibrada (pedidos) | 3 a 6 |
| Muito gravada (eventos, medições) | 1 a 3 |

São pontos de partida, e não regras. O que decide é a medida.

## Fazer caber em menos

**Juntar índices**

```fluxo
Liste as consultas mais usadas
Agrupe as que começam pelo mesmo campo
Escreva um composto para cada grupo, pela regra ESR
Confira cada consulta com o explain
Esconda os que ficaram sobrando
```

Exemplo: `{ cliente: 1 }`, `{ cliente: 1, estado: 1 }` e `{ cliente: 1, estado: 1, criadoEm: -1 }`. Só o último basta.

> [!nao] Um índice para cada campo
>
> "Assim qualquer busca fica rápida." Não fica: a consulta usa um só, e a escrita paga por todos.

> [!atencao] Todo índice novo com um dono
>
> Anote qual **tela** ele atende. Quando a tela sair do ar, alguém saberá que o índice pode sair junto.
