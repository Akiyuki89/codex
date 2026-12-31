> [!definicao]
>
> ***Inbox*** é a **caixa de entrada** de quem recebe. Antes de trabalhar, ele anota o número do recado. Se o número já estava lá, é repetida, e ele só responde "ok".

> [!analogia] O carimbo no ingresso
>
> Na porta do cinema, o ingresso é **carimbado**. Se você sair e voltar com o mesmo, o moço vê o carimbo e não cobra de novo. E ele carimba **no momento em que** você entra: se carimbasse depois, dois entrariam com um ingresso só.

```animacao
carimbo-no-ingresso-arq
```

## O estrago da repetida

```js sem.mjs
let estoque = 10;
const recados = [{ n: "a1", tira: 2 }, { n: "a1", tira: 2 }, { n: "a2", tira: 1 }]; // a1 veio duas vezes
for (const r of recados) estoque -= r.tira;
console.log("estoque:", estoque, "(o certo era 7)");
```

O resultado:

```text saída
estoque: 5 (o certo era 7)
```

Duas marmitas sumiram do estoque sem ninguém comprar. Ninguém vai achar isso no log de erros, porque **não houve erro**.

## Com a caixa de entrada

```js inbox.mjs
import { DatabaseSync } from "node:sqlite";
const db = new DatabaseSync(":memory:");
db.exec(`CREATE TABLE estoque (prato TEXT PRIMARY KEY, qtd INTEGER);
         CREATE TABLE entrada (recado TEXT PRIMARY KEY);          -- não aceita número repetido
         INSERT INTO estoque VALUES ('feijoada', 10)`);

function recebe({ n, tira }, caiNoMeio = false) {
  db.exec("BEGIN");
  try {
    const { changes } = db.prepare("INSERT OR IGNORE INTO entrada VALUES (?)").run(n);
    if (changes === 0) { db.exec("ROLLBACK"); return "repetida, ignorei"; }
    db.prepare("UPDATE estoque SET qtd = qtd - ? WHERE prato = 'feijoada'").run(tira);
    if (caiNoMeio) throw new Error("caiu no meio");
    db.exec("COMMIT"); return "feito";
  } catch (e) { db.exec("ROLLBACK"); return `${e.message}, desfiz tudo`; }
}
const qtd = () => db.prepare("SELECT qtd FROM estoque").get().qtd;
const mostra = (nome, r) => console.log(nome.padEnd(22), r.padEnd(26), "estoque", qtd());

mostra("a1", recebe({ n: "a1", tira: 2 }));
mostra("a1 de novo", recebe({ n: "a1", tira: 2 }));
mostra("a2, e falta luz", recebe({ n: "a2", tira: 1 }, true));
mostra("a2, segunda entrega", recebe({ n: "a2", tira: 1 }));
```

O resultado:

```text saída
a1                     feito                      estoque 8
a1 de novo             repetida, ignorei          estoque 8
a2, e falta luz        caiu no meio, desfiz tudo  estoque 8
a2, segunda entrega    feito                      estoque 7
```

A terceira linha é a prova de fogo. Se a anotação ficasse gravada sem o trabalho, a segunda entrega seria ignorada, e o estoque ficaria errado para sempre. Os dois juntos, ou nenhum.

## De onde vem o número?

```ramos
Que número usar?
O recado veio de um outbox -> O número da linha dele
O cliente manda a chave -> A chave dele, sempre a mesma na repetição
Um número novo a cada envio -> Não serve: a repetida parece inédita
Conteúdo igual -> Perigoso: dois pedidos de feijoada podem ser dois pedidos
```

## E quando o trabalho é lá fora?

Mandar e-mail ou cobrar o cartão não cabe na transação do seu banco. Opções, da melhor para a pior:

| Situação | O que fazer |
| --- | --- |
| O outro lado aceita uma chave | Mande o número do recado como chave |
| Ele deixa consultar | Pergunte "já existe a cobrança a1?" antes |
| Nenhum dos dois | Escolha: arriscar repetir ou arriscar faltar |

Um e-mail repetido incomoda. Uma cobrança repetida vira processo. A escolha muda conforme o caso.

> [!sim] Às vezes nem precisa
>
> "O status agora é **entregue**" pode chegar dez vezes, e o resultado é igual. Preferir recados que dizem o valor final, em vez de "some 1", já resolve muita coisa.

> [!nao] Guardar na memória
>
> Uma lista de números no programa some ao reiniciar, que é justo quando as repetidas chegam. E a outra cópia do serviço não vê a sua lista.

> [!atencao] Limpe com folga
>
> Guarde os números por mais tempo que a maior repetição possível. Se a fila segura mensagens por 7 dias, guarde uns 14.
