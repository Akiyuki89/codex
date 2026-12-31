> [!definicao]
>
> **Expandir e contrair** divide uma mudança perigosa em três tempos: **acrescentar** o novo ao lado do velho, **mover** quem usa, e **retirar** o velho quando ninguém mais depende dele.

> [!analogia] Trocar a ponte
>
> Ninguém dinamita a ponte antiga na segunda para abrir a nova na sexta. Constrói-se a **nova ao lado**. Por um tempo há duas, e os carros vão mudando de caminho. Quando não passa mais ninguém pela velha, aí sim ela é demolida.

```animacao
duas-pontes-arq
```

## Por que renomear quebra

Durante a publicação, por alguns minutos, há cópias com o código velho **e** com o novo, no mesmo banco:

```js quebra.mjs
import { DatabaseSync } from "node:sqlite";
const db = new DatabaseSync(":memory:");
db.exec("CREATE TABLE cliente (id INTEGER PRIMARY KEY, nome TEXT); INSERT INTO cliente (nome) VALUES ('Ana Lima')");
const versaoVelha = () => db.prepare("SELECT nome FROM cliente WHERE id = 1").get();

console.log("antes: ", { ...versaoVelha() });
db.exec("ALTER TABLE cliente RENAME COLUMN nome TO nome_completo"); // a migração do deploy novo
try { versaoVelha(); } catch (e) { console.log("depois:", e.message, "<- as cópias velhas, ainda atendendo"); }
```

O resultado:

```text saída
antes:  { nome: 'Ana Lima' }
depois: no such column: nome <- as cópias velhas, ainda atendendo
```

O comando durou um milésimo de segundo. O estrago dura até a última cópia velha sair do ar, e **voltar a versão** também não funciona mais.

## Os três tempos

A mesma mudança, em publicações separadas:

```js tres.mjs
import { DatabaseSync } from "node:sqlite";
const db = new DatabaseSync(":memory:");
db.exec("CREATE TABLE cliente (id INTEGER PRIMARY KEY, nome TEXT); INSERT INTO cliente (nome) VALUES ('Ana Lima')");
const v = {
  1: { grava: (n) => db.prepare("INSERT INTO cliente (nome) VALUES (?)").run(n), le: "SELECT nome n FROM cliente ORDER BY id" },
  2: { grava: (n) => db.prepare("INSERT INTO cliente (nome, nome_completo) VALUES (?, ?)").run(n, n), le: "SELECT nome n FROM cliente ORDER BY id" },
  3: { grava: (n) => db.prepare("INSERT INTO cliente (nome, nome_completo) VALUES (?, ?)").run(n, n), le: "SELECT nome_completo n FROM cliente ORDER BY id" },
  4: { grava: (n) => db.prepare("INSERT INTO cliente (nome_completo) VALUES (?)").run(n), le: "SELECT nome_completo n FROM cliente ORDER BY id" },
};
function convivem(passo, a, b) {
  const r = [a, b].map((x) => { try { v[x].grava(`gravado pela v${x}`); return `v${x} ok`; } catch (e) { return `v${x} ERRO`; } });
  const vazios = [a, b].map((x) => { try { return db.prepare(v[x].le).all().filter((l) => l.n === null).length; } catch { return "erro"; } });
  console.log(passo.padEnd(44), r.join(", "), "| nomes vazios na leitura:", vazios.join(" e "));
}
db.exec("ALTER TABLE cliente ADD COLUMN nome_completo TEXT");
convivem("1. expandiu; v2 grava nas duas", 1, 2);
db.exec("UPDATE cliente SET nome_completo = nome WHERE nome_completo IS NULL");
convivem("2. copiou o passado; v3 lê da nova", 2, 3);
convivem("3. todos leem da nova; v4 larga a velha", 3, 4);
db.exec("ALTER TABLE cliente DROP COLUMN nome");
convivem("4. contraiu; só a v4 está no ar", 4, 4);
```

O resultado:

```text saída
1. expandiu; v2 grava nas duas               v1 ok, v2 ok | nomes vazios na leitura: 0 e 0
2. copiou o passado; v3 lê da nova           v2 ok, v3 ok | nomes vazios na leitura: 0 e 0
3. todos leem da nova; v4 larga a velha      v3 ok, v4 ok | nomes vazios na leitura: 0 e 0
4. contraiu; só a v4 está no ar              v4 ok, v4 ok | nomes vazios na leitura: 0 e 0
```

Em cada linha, **duas** versões seguidas convivem sem erro e sem nome vazio. É essa a prova que cada passo precisa passar.

A ordem importa. Copiar o passado só vem **depois** que ninguém mais grava apenas na coluna velha. Senão, sempre sobra um buraco.

## O que é seguro de uma vez

| Mudança | Direto? |
| --- | --- |
| Coluna nova que aceita vazio | Sim |
| Tabela nova | Sim |
| Índice novo | Sim, do jeito que não trava a tabela |
| Coluna nova obrigatória | Não: crie vazia, preencha, depois exija |
| Renomear | Não: é criar, copiar e apagar |
| Mudar o tipo | Não: igual a renomear |
| Apagar | Só depois que ninguém lê |

## Vale além do banco

```ramos
O mesmo truque em outros lugares
Campo de uma API -> Devolva o velho e o novo; retire o velho quando ninguém pedir
Recado de uma fila -> Quem lê aprende os dois formatos antes de quem manda mudar
Função usada por muitos -> Crie a nova, mude quem chama, apague a velha
Variável de ambiente -> Leia a nova; se faltar, a velha
```

> [!sim] Marque a contração na agenda
>
> O passo final não dói em ninguém, e por isso ninguém lembra dele. Crie a tarefa no mesmo dia da expansão.

> [!nao] Migração e código no mesmo passo
>
> Se a mudança do banco e o código que depende dela só funcionam juntos, não dá para voltar nenhum dos dois.

> [!atencao] Cuidado com a tranca
>
> Em tabela grande, até uma mudança "direta" pode travar todo mundo por alguns segundos. O artigo [Migrações sem parada](/conceitos/migracoes-sem-parada) mostra os comandos seguros.
