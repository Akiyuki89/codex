> [!definicao]
>
> O **Testcontainers** é uma biblioteca que liga um contêiner **dentro do teste**. Você testa contra um MongoDB **de verdade**, criado na hora e apagado depois.

> [!analogia] Simulador ou carro na pista fechada
>
> No simulador, o carro sempre freia. Na **pista fechada**, o freio é o real, e o asfalto está molhado. E não há pedestres: ninguém se machuca se der errado.

```animacao
carro-na-pista-fechada-mongodb
```

## Por que não um banco falso

Um objeto que imita o `find` devolve o que **você** mandou. Ele não sabe que o índice único recusa o repetido, que o `$inc` não aceita texto nem que o filtro está escrito errado. É justamente aí que os erros moram.

## O teste

```js pedidos.test.mjs
import { after, before, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { MongoDBContainer } from "@testcontainers/mongodb";
import { MongoClient } from "mongodb";

let caixa, cliente, contas;

before(async () => {
  caixa = await new MongoDBContainer("mongo:8").start();
  cliente = new MongoClient(caixa.getConnectionString(), { directConnection: true });
  contas = cliente.db("teste").collection("contas");
});

beforeEach(async () => {
  await contas.drop().catch(() => {});
  await contas.createIndex({ email: 1 }, { unique: true });
});

after(async () => {
  await cliente?.close();
  await caixa?.stop();
});

test("não aceita e-mail repetido", async () => {
  await contas.insertOne({ email: "a@x.com" });
  await assert.rejects(contas.insertOne({ email: "a@x.com" }), { code: 11000 });
});

test("dez saques ao mesmo tempo não deixam o saldo negativo", async () => {
  await contas.insertOne({ _id: 1, email: "b@x.com", saldo: 30 });
  const sacar = () => contas.updateOne({ _id: 1, saldo: { $gte: 10 } }, { $inc: { saldo: -10 } });
  const feitos = await Promise.all(Array.from({ length: 10 }, sacar));
  assert.equal(feitos.filter((r) => r.modifiedCount === 1).length, 3);
  assert.equal((await contas.findOne({ _id: 1 })).saldo, 0);
});
```

```bash
node --test pedidos.test.mjs
```

```text saída
✔ não aceita e-mail repetido
✔ dez saques ao mesmo tempo não deixam o saldo negativo
ℹ pass 2
ℹ fail 0
```

O segundo teste é impossível com um banco falso: ele prova que **o banco** protege o saldo.

O contêiner já vem como [replica set](/conceitos/montar-um-replica-set) de um servidor, então transações funcionam.

## Ficar rápido

| Ideia | Efeito |
| --- | --- |
| Um contêiner para **todos** os arquivos | Paga a partida uma vez |
| Um **nome de banco** por arquivo | Podem rodar ao mesmo tempo |
| Limpar as coleções, e não recriar tudo | Cada teste em milissegundos |

## Alternativas

```ramos
O que combina com você?
Docker disponível, inclusive no GitHub Actions -> Testcontainers
Sem Docker -> mongodb-memory-server, que baixa o programa e o liga
Só a regra, sem banco -> Repositório falso, com um Map
Um banco já ligado no computador -> Um banco com nome aleatório, apagado no fim
```

> [!nao] Apontar os testes para o banco de verdade
>
> Um `drop` no lugar errado, e acabou. No código de teste, **recuse** seguir se o endereço não for local.

> [!atencao] A mesma versão
>
> `mongo:8` pega a mais nova da linha 8. Se a produção está na 8.0, use `mongo:8.0`: há recursos que uma tem e a outra não.
