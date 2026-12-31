> [!definicao]
>
> ***Outbox*** é uma **caixa de saída** dentro do seu banco. Em vez de gravar o pedido e depois avisar a fila, você grava o pedido **e o recado** juntos. Um programa separado entrega os recados.

> [!analogia] O bilhete na geladeira
>
> "Comprei leite e vou avisar a Bia." No caminho o celular descarrega, e a Bia compra leite também. Agora o combinado é outro: ao **guardar** o leite, você cola um bilhete na porta, no mesmo gesto. Quem passar pela cozinha dá o recado. O leite e o bilhete estão sempre juntos.

```animacao
bilhete-na-geladeira-arq
```

## O buraco entre os dois

```js buraco.mjs
import { DatabaseSync } from "node:sqlite";
const db = new DatabaseSync(":memory:"); db.exec("CREATE TABLE pedido (id INTEGER PRIMARY KEY, prato TEXT)");
const fila = [];

function fecha(prato, caiNoMeio) {
  const { lastInsertRowid: id } = db.prepare("INSERT INTO pedido (prato) VALUES (?)").run(prato);
  if (caiNoMeio) throw new Error("faltou luz");
  fila.push({ evento: "pedido-criado", id });
}
fecha("feijoada", false);
try { fecha("lasanha", true); } catch (e) { console.log("caiu:", e.message); }
console.log("no banco:", db.prepare("SELECT count(*) n FROM pedido").get().n, "| a cozinha soube de:", fila.length);
```

O resultado:

```text saída
caiu: faltou luz
no banco: 2 | a cozinha soube de: 1
```

O cliente da lasanha tem o pedido confirmado. A cozinha nunca vai saber.

Trocar a ordem só troca o defeito: avisando antes, a cozinha faz uma lasanha que **não existe** no banco.

## A caixa de saída

```js outbox.mjs
import { DatabaseSync } from "node:sqlite";
const db = new DatabaseSync(":memory:");
db.exec(`CREATE TABLE pedido (id INTEGER PRIMARY KEY, prato TEXT);
         CREATE TABLE saida  (id INTEGER PRIMARY KEY, evento TEXT, dados TEXT, enviado INTEGER DEFAULT 0)`);

function fecha(prato, caiNoMeio) {
  db.exec("BEGIN");
  try {
    const { lastInsertRowid: id } = db.prepare("INSERT INTO pedido (prato) VALUES (?)").run(prato);
    if (caiNoMeio) throw new Error("faltou luz");
    db.prepare("INSERT INTO saida (evento, dados) VALUES (?, ?)").run("pedido-criado", JSON.stringify({ id: Number(id), prato }));
    db.exec("COMMIT");                       // os dois, ou nenhum
  } catch (e) { db.exec("ROLLBACK"); throw e; }
}

function carteiro(publica) {                 // roda sem parar, em outro processo
  for (const r of db.prepare("SELECT * FROM saida WHERE enviado = 0 ORDER BY id").all()) {
    publica({ recado: r.id, evento: r.evento, ...JSON.parse(r.dados) });
    db.prepare("UPDATE saida SET enviado = 1 WHERE id = ?").run(r.id);
  }
}

fecha("feijoada", false);
try { fecha("lasanha", true); } catch (e) { console.log("caiu:", e.message, "-> nada foi gravado, o cliente vê o erro"); }
fecha("moqueca", false);

let vezes = 0;
try { carteiro((m) => { console.log("cozinha recebeu", m); if (++vezes === 1) throw new Error("caiu antes de marcar como enviado"); }); }
catch (e) { console.log("carteiro:", e.message); }
carteiro((m) => console.log("cozinha recebeu", m));
```

O resultado:

```text saída
caiu: faltou luz -> nada foi gravado, o cliente vê o erro
cozinha recebeu { recado: 1, evento: 'pedido-criado', id: 1, prato: 'feijoada' }
carteiro: caiu antes de marcar como enviado
cozinha recebeu { recado: 1, evento: 'pedido-criado', id: 1, prato: 'feijoada' }
cozinha recebeu { recado: 2, evento: 'pedido-criado', id: 2, prato: 'moqueca' }
```

Duas lições na saída. O banco e o recado **nunca** discordam. E a feijoada foi avisada **duas vezes**, porque o carteiro caiu entre entregar e anotar.

Isso não é defeito do exemplo. Sempre há um instante entre entregar e anotar, e nele pode faltar luz. A garantia do outbox é "**pelo menos uma vez**". Quem recebe cuida das repetidas.

## Quem é o carteiro?

| Jeito | Como | Quando |
| --- | --- | --- |
| Olhar a tabela a cada segundo | Um programa com `SELECT` | O começo de quase todos |
| Ler o diário do banco | [Captura de mudanças](/conceitos/change-data-capture) | Muito volume, pouca demora |

## Cuidados do dia a dia

```ramos
A tabela de saída está dando trabalho?
Cresce sem parar -> Apague o que foi enviado há mais de alguns dias
Dois carteiros mandam o mesmo recado -> Trave a linha ao ler (SKIP LOCKED no PostgreSQL)
Recado preso há minutos -> Alarme pela idade do mais antigo não enviado
```

> [!sim] Mande o fato, e não a ordem
>
> "Pedido criado" serve à cozinha, ao estoque e ao e-mail. "Mande e-mail" só serve a um, e amarra o pedido a ele.

> [!nao] Usar quando não precisa
>
> Se os dois dados estão no **mesmo banco**, uma transação já resolve. O outbox é para quando um dos lados está fora dele.

> [!atencao] Os dois juntos
>
> Outbox de um lado, inbox do outro, e o recado chega uma vez só **para efeito prático**. Há mais em [Outbox e inbox](/conceitos/outbox-e-inbox).
