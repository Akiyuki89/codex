> [!definicao]
>
> Uma **migração** é um arquivo com uma mudança no banco. Uma ferramenta roda os que faltam, **em ordem**, e anota no próprio banco quais já foram.

> [!analogia] Caderneta de vacinação
>
> Cada vacina tem uma data e um carimbo. Mudou de cidade? O posto olha a **caderneta** e dá só as que faltam. Sem ela, ou você toma em dobro, ou fica sem nenhuma.

```animacao
caderneta-de-vacinacao-mongodb
```

O MongoDB aceita qualquer formato, mas **índices, validações e conversões** ainda precisam acontecer igual no seu computador, no teste e na produção.

## Com o migrate-mongo

```js migrate-mongo-config.js
export default {
  mongodb: { url: process.env.MONGODB_URI, databaseName: process.env.BANCO },
  migrationsDir: "migrations",
  changelogCollectionName: "changelog",
  lockCollectionName: "changelog_lock",
  lockTtl: 0,
  migrationFileExtension: ".js",
  useFileHash: false,
  moduleSystem: "esm",
};
```

```js migrations/20260810120000-indice-de-pedidos.js
export const up = (db) => db.collection("pedidos").createIndex({ cliente: 1, criadoEm: -1 });
export const down = (db) => db.collection("pedidos").dropIndex("cliente_1_criadoEm_-1");
```

```js migrations/20260812090000-preco-em-centavos.js
export const up = async (db) => {
  const produtos = db.collection("produtos");
  await produtos.updateMany({ precoCentavos: { $exists: false } }, [
    { $set: { precoCentavos: { $toInt: { $round: [{ $multiply: ["$preco", 100] }, 0] } } } },
  ]);
};
export const down = (db) => db.collection("produtos").updateMany({}, { $unset: { precoCentavos: "" } });
```

```bash
npx migrate-mongo status
npx migrate-mongo up
npx migrate-mongo up
```

```text saída
┌─────────────────────────────────────┬────────────┬─────────────────┐
│ Filename                            │ Applied At │ Migration block │
├─────────────────────────────────────┼────────────┼─────────────────┤
│ 20260810120000-indice-de-pedidos.js │ PENDING    │                 │
├─────────────────────────────────────┼────────────┼─────────────────┤
│ 20260812090000-preco-em-centavos.js │ PENDING    │                 │
└─────────────────────────────────────┴────────────┴─────────────────┘
MIGRATED UP: 20260810120000-indice-de-pedidos.js
MIGRATED UP: 20260812090000-preco-em-centavos.js
(de novo)
nada a fazer
```

Na segunda vez, não havia nada para rodar.

```js mongosh
db.produtos.find()
db.changelog.find({}, { _id: 0, fileName: 1 })
```

O resultado:

```text resposta
[
  { _id: 1, preco: 30.5, precoCentavos: 3050 },
  { _id: 2, preco: 12, precoCentavos: 1200 }
]
[
  { fileName: '20260810120000-indice-de-pedidos.js' },
  { fileName: '20260812090000-preco-em-centavos.js' }
]
```

A coleção `changelog` é a caderneta.

## Regras de quem já sofreu

1. **Nunca edite** um arquivo que já rodou em produção. Faça outro.
2. **Pode rodar duas vezes?** O filtro `$exists: false`, acima, pula as fichas prontas. Se a migração cair no meio, é só repetir.
3. **Lotes, para coleções grandes.** Veja [migrar sem parar](/conceitos/migrar-formato-sem-parar).
4. **Compatível com o código velho.** Durante a publicação, as duas versões rodam juntas.

## Quando rodar

```ramos
Em que momento?
Índice ou campo novo, que o código velho ignora -> Antes de publicar
Remover um campo -> Depois, quando ninguém mais lê
Coleção de 100 milhões -> Fora da publicação, com acompanhamento
```

Rode em **um passo separado** da publicação, e não na partida do servidor. Dez cópias subindo juntas tentariam migrar dez vezes.

> [!nao] Contar com o `down`
>
> Voltar um índice é fácil. Voltar um campo **apagado** é impossível. Antes de uma migração que destrói, tire uma [cópia](/conceitos/mongodump-e-mongorestore).

> [!atencao] Outras linguagens
>
> Java tem o Mongock e o Flamingock; Laravel usa as próprias migrations; em Python há o Beanie. A ideia é a mesma: arquivos em ordem e uma lista do que já foi.
