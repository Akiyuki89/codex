> [!definicao]
>
> **Voltar atrás** (rollback) é publicar de novo uma versão **que já funcionava**. O código antigo está guardado; é só apontar para ele. Leva segundos. É o primeiro gesto quando um deploy dá errado, antes de procurar o erro.

> [!analogia] O estepe do carro
>
> Furou o pneu na estrada à noite. Você não conserta o furo ali. Põe o **estepe** e segue; o borracheiro vê amanhã, com luz. Mas o estepe só ajuda se estiver **cheio**. Quem nunca conferiu descobre no acostamento.

```animacao
estepe-do-carro-cloudflare
```

## O comando

Da documentação de dezembro de 2026:

```bash
npx wrangler deployments list           # o que esteve no ar, e quando
npx wrangler rollback                   # volta para a anterior
npx wrangler rollback ID_DA_VERSAO --message "frete dando erro 500"
```

No painel: o Worker, **Deployments**, os três pontos da versão boa e **Rollback**. A mudança leva alguns segundos para chegar à rede toda. Vale para as 100 versões mais recentes.

Se você estava numa [publicação gradual](/conceitos/versoes-e-publicacao-gradual-em-workers), a volta manda **100%** para a versão escolhida.

## O que não volta

O código volta. Os **dados** ficam como estão. Aqui mora o desastre clássico: a versão nova mudou o banco, você voltou o código, e o código velho não entende o banco novo. Reproduzi com o SQLite, o mesmo motor do D1:

```js volta.mjs
import { DatabaseSync } from "node:sqlite";

const v1 = (db) => db.prepare("SELECT nome FROM cliente WHERE id = 1").get().nome;
const v2 = (db) => db.prepare("SELECT nome_completo AS n FROM cliente WHERE id = 1").get().n;
const tenta = (f, db) => { try { return `ok (${f(db)})`; } catch (e) { return `QUEBROU: ${e.message}`; } };

function banco() {
  const db = new DatabaseSync(":memory:");
  db.exec("CREATE TABLE cliente (id INTEGER PRIMARY KEY, nome TEXT); INSERT INTO cliente VALUES (1, 'Ana Souza')");
  return db;
}

console.log("jeito apressado: renomear a coluna");
const a = banco();
a.exec("ALTER TABLE cliente RENAME COLUMN nome TO nome_completo");
console.log("  versão nova  ", tenta(v2, a));
console.log("  voltei: antiga", tenta(v1, a));

console.log("em etapas: acrescentar e copiar");
const b = banco();
b.exec("ALTER TABLE cliente ADD COLUMN nome_completo TEXT; UPDATE cliente SET nome_completo = nome");
console.log("  versão nova  ", tenta(v2, b));
console.log("  voltei: antiga", tenta(v1, b));
```

```text a volta com e sem preparo
jeito apressado: renomear a coluna
  versão nova   ok (Ana Souza)
  voltei: antiga QUEBROU: no such column: nome
em etapas: acrescentar e copiar
  versão nova   ok (Ana Souza)
  voltei: antiga ok (Ana Souza)
```

No primeiro caso, o rollback **piorou**: agora nenhuma versão funciona direito.

## A ordem que permite voltar

**Expandir, trocar, limpar**

```fluxo
Deploy 1: acrescente a coluna nova, sem tirar a antiga
Deploy 2: o código grava nas duas e lê a nova
Espere alguns dias, com tudo calmo
Deploy 3: o código esquece a antiga
Deploy 4: apague a coluna antiga
```

Entre uma etapa e outra, a versão anterior **continua funcionando**. É mais trabalho. É também o que deixa você dormir.

Se dados já foram estragados, o caminho é outro: a [volta no tempo do D1](/conceitos/time-travel-no-d1).

> [!nao] Casos em que a volta é recusada
>
> A Cloudflare não volta para uma versão se algo de que ela depende **não existe mais**: um bucket, um KV ou uma fila apagada. Também não volta por cima de uma mudança de classe de Durable Object. Apague recursos só depois de alguns dias.

## Voltar ou consertar para a frente?

```ramos
Apareceu um erro logo depois do deploy
O banco não mudou -> volte agora
O banco mudou em etapas -> volte agora
O banco mudou de vez -> conserte para a frente, rápido
O erro já existia antes -> voltar não resolve
```

Na dúvida sobre a última linha, compare o horário do primeiro erro com o do deploy. Os [logs](/conceitos/logs-de-workers) mostram.

## Quem ainda está com a página aberta

A pessoa abriu o site na versão nova, e você voltou. O navegador dela vai pedir arquivos que **a versão antiga não tem**. Uma recarga resolve. Páginas que ficam abertas por horas devem tratar esse erro e sugerir recarregar.

## Treine

Escolha uma terça à tarde. Publique uma mudança pequena, volte, publique de novo. Anote o comando e quem tem permissão. Na hora do aperto, ninguém lê manual.

> [!atencao] Volte primeiro
>
> O cliente quer o site de pé, e a causa pode esperar uma hora. Mantenha o estepe cheio: banco em etapas e volta treinada.
