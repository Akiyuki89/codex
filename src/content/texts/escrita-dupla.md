> [!definicao]
>
> **Escrita dupla** é gravar cada mudança no banco antigo **e** no novo enquanto a migração acontece. Feita com duas gravações soltas, ela perde dados. Feita com um dono e um recado, funciona.

> [!analogia] Duas agendas
>
> Você troca a agenda de papel pela do celular e, por um mês, anota nas **duas**. Na correria, anota só em uma. No dia da consulta, elas discordam: qual está certa? Resolva antes: "**vale a de papel**, e toda noite copio para o celular".

```animacao
duas-agendas-arq
```

## O jeito óbvio e os dois buracos

```js obvio.mjs
const antigo = new Map(), novo = new Map();

// buraco 1: o segundo falha
function grava(id, v, novoCai) { antigo.set(id, v); if (novoCai) throw new Error("novo fora do ar"); novo.set(id, v); }
grava("p1", "aberto");
try { grava("p2", "aberto", true); } catch (e) { console.log("p2:", e.message); }
console.log("p2 -> antigo:", antigo.get("p2"), "| novo:", novo.get("p2"));

// buraco 2: duas mudanças ao mesmo tempo, e nenhuma falha
const passos = [
  () => antigo.set("p1", "pago"),       // pessoa A, no antigo
  () => antigo.set("p1", "cancelado"),  // pessoa B, no antigo
  () => novo.set("p1", "cancelado"),    // B chega antes no novo
  () => novo.set("p1", "pago"),         // e A chega depois
];
passos.forEach((f) => f());
console.log("p1 -> antigo:", antigo.get("p1"), "| novo:", novo.get("p1"));
```

O resultado:

```text saída
p2: novo fora do ar
p2 -> antigo: aberto | novo: undefined
p1 -> antigo: cancelado | novo: pago
```

O segundo buraco é o traiçoeiro. **Nenhum erro** aconteceu, e os bancos discordam para sempre. Tratar o erro da segunda gravação não resolve isso.

## Um dono e um recado

```js dono.mjs
import { DatabaseSync } from "node:sqlite";
const antigo = new DatabaseSync(":memory:"), novo = new DatabaseSync(":memory:");
antigo.exec("CREATE TABLE pedido (id TEXT PRIMARY KEY, situacao TEXT, versao INTEGER); CREATE TABLE saida (n INTEGER PRIMARY KEY, id TEXT, situacao TEXT, versao INTEGER)");
novo.exec("CREATE TABLE pedido (id TEXT PRIMARY KEY, situacao TEXT, versao INTEGER)");

function muda(id, situacao) {                                   // só o dono é gravado aqui
  antigo.exec("BEGIN");
  antigo.prepare("INSERT INTO pedido VALUES (?, ?, 1) ON CONFLICT(id) DO UPDATE SET situacao = excluded.situacao, versao = versao + 1").run(id, situacao);
  antigo.prepare("INSERT INTO saida (id, situacao, versao) SELECT id, situacao, versao FROM pedido WHERE id = ?").run(id);
  antigo.exec("COMMIT");
}
const aplica = (r) => novo.prepare(`INSERT INTO pedido VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE
  SET situacao = excluded.situacao, versao = excluded.versao WHERE excluded.versao > pedido.versao`).run(r.id, r.situacao, r.versao).changes;

muda("p1", "aberto"); muda("p1", "pago"); muda("p1", "cancelado"); muda("p2", "aberto");
const recados = antigo.prepare("SELECT * FROM saida ORDER BY n").all();
for (const r of [recados[2], recados[0], recados[1], recados[1], recados[3]])     // fora de ordem, e com um repetido
  console.log(`recado ${r.id} v${r.versao} ${r.situacao.padEnd(10)} ${aplica(r) ? "aplicado" : "velho, ignorado"}`);
console.log("antigo:", antigo.prepare("SELECT id, situacao FROM pedido").all().map((l) => l.id + " " + l.situacao).join(", "));
console.log("novo:  ", novo.prepare("SELECT id, situacao FROM pedido").all().map((l) => l.id + " " + l.situacao).join(", "));
```

O resultado:

```text saída
recado p1 v3 cancelado  aplicado
recado p1 v1 aberto     velho, ignorado
recado p1 v2 pago       velho, ignorado
recado p1 v2 pago       velho, ignorado
recado p2 v1 aberto     aplicado
antigo: p1 cancelado, p2 aberto
novo:   p1 cancelado, p2 aberto
```

Duas ideias seguram tudo. O recado nasce na **mesma transação** do dado: é o [outbox](/conceitos/outbox-pattern). E cada mudança leva um **número de versão**, para um recado atrasado não passar por cima de um mais novo.

## A dança do dono

| Fase | Dono | O outro |
| --- | --- | --- |
| 1 | Antigo | Novo é preenchido e acompanha |
| 2 | Antigo | Novo é lido só para comparar |
| 3 | Antigo | Novo responde às leituras |
| 4 | **Novo** | Antigo acompanha, por segurança |
| 5 | Novo | Antigo é desligado |

A fase 4 é a que muita gente esquece. Sem ela, no dia em que o novo falhar, o antigo está **velho**, e não há volta.

## Escolher o jeito

```ramos
Como manter o segundo em dia?
Posso mexer no código antigo -> Outbox na mesma transação
Não posso ou não quero mexer -> Leia o diário do banco (CDC)
O volume é pequeno, e pode atrasar um dia -> Uma cópia por noite basta
Preciso dos dois iguais no mesmo instante -> Repense: isso custa caro e trava os dois
```

> [!sim] Mostre o atraso
>
> "O novo está 1,2 segundo atrás" em um painel. Se esse número cresce, a troca de dono precisa esperar.

> [!nao] Dois donos
>
> Aceitar mudanças nos dois lados ao mesmo tempo exige decidir quem ganha a cada conflito. Evite por todos os meios durante uma migração.

> [!atencao] Tem prazo
>
> Escrita dupla é andaime. Cada mês a mais é um mês de duas contas, dois defeitos possíveis e dúvida sobre qual vale.
