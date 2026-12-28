> [!definicao]
>
> **Modernizar sem parar** é trocar um sistema em uso por outro em pedaços pequenos. Cada pedaço entra em funcionamento sozinho, é conferido e **pode voltar atrás**. A alternativa, escrever tudo de novo e virar a chave numa noite, junta todos os riscos no mesmo minuto.

> [!analogia] O piso do supermercado
>
> O piso está quebrado, e o mercado não pode fechar por um mês. A obra troca **um corredor por noite**. De manhã, o arroz mudou de lugar por algumas horas, e uma placa avisa. Se um corredor der problema, só ele fica fechado. No fim do mês, o piso é outro, e ninguém ficou sem arroz.

```animacao
piso-do-supermercado-sebo
```

## A loja que temos

O sebo é inventado, mas os defeitos são de todo dia. Este é o arquivo inteiro que cuida das vendas, e ele fica dentro do projeto do jeito que está:

```text antigo/loja.cjs
// loja virtual v2 - NAO MEXER (funciona desde 2014)
var http = require("node:http");
var { DatabaseSync } = require("node:sqlite");
var db = new DatabaseSync(process.env.BANCO, { timeout: 3000 });
var TAB = { SP: 12, RJ: 14, MG: 14, ES: 14, PR: 16, SC: 16, RS: 18, AM: 32, PA: 30, AC: 34, RO: 32, RR: 34, AP: 34, TO: 28 };

function calc(p, uf, cli) {
  var vl = p.vl;
  var n = db.prepare("select count(*) n from movto where cli = ? and st <> 9").get(cli).n;
  if (n > 3) vl = vl * 0.9;
  var peso = p.peso || 600;
  var fr = (TAB[uf] || 22) + Math.floor(peso / 500) * 3.5;
  if (vl > 150 && !(TAB[uf] >= 28)) fr = 0;
  return { valor: +vl.toFixed(2), frete: +fr.toFixed(2) };
}

http.createServer(async function (req, res) {
  var u = new URL(req.url, "http://x"), q = u.searchParams;
  function ok(o, s) { res.writeHead(s || 200, { "content-type": "application/json" }); res.end(JSON.stringify(o)); }
  try {
    if (u.pathname == "/livros")
      return ok(db.prepare("select cod, descr, vl from prod where sit = 'D' and descr like ? limit 20").all("%" + (q.get("busca") || "") + "%")
        .map(function (l) { return { codigo: l.cod, titulo: l.descr, valor: l.vl }; }));
    if (u.pathname == "/frete") {
      var p = db.prepare("select * from prod where cod = ?").get(q.get("codigo"));
      if (!p) return ok({ erro: "livro não encontrado" }, 404);
      return ok(calc(p, q.get("uf"), q.get("cliente")));
    }
    if (u.pathname == "/comprar" && req.method == "POST") {
      var c = ""; for await (var ped of req) c += ped;
      c = JSON.parse(c);
      p = db.prepare("select * from prod where cod = ?").get(c.codigo);
      if (!p || p.sit != "D") return ok({ erro: "livro já vendido" }, 409);
      var r = calc(p, c.uf, c.cliente);
      // avisa o cliente
      var m = await fetch(process.env.CORREIO, { method: "POST", body: JSON.stringify({ para: c.cliente, texto: "Seu livro " + p.descr + " está separado" }) });
      if (!m.ok) throw new Error("email");
      db.prepare("update prod set sit = 'V' where cod = ?").run(c.codigo);
      var d = new Date(), z = function (n) { return ("0" + n).slice(-2); };
      var i = db.prepare("insert into movto (dt, cli, cod_prod, vl, frete, uf, st) values (?, ?, ?, ?, ?, ?, 1)")
        .run(z(d.getDate()) + "/" + z(d.getMonth() + 1) + "/" + d.getFullYear(), c.cliente, c.codigo, r.valor, r.frete, c.uf);
      return ok({ pedido: Number(i.lastInsertRowid), valor: r.valor, frete: r.frete }, 201);
    }
    ok({ erro: "não existe" }, 404);
  } catch (e) { ok({ erro: "erro interno" }, 500); }
}).listen(process.env.PORTA, "127.0.0.1");
```

O sistema **funciona**, e paga salários há onze anos. Zombar dele é fácil e não ajuda. Cada linha estranha pode ser uma decisão que alguém tomou por um bom motivo e não anotou.

Dois defeitos custam dinheiro hoje:

- **Dois compradores, um livro.** Entre perguntar “está disponível?” e anotar “vendido”, a loja espera o e-mail sair. Nesse intervalo, outra pessoa passa pela mesma pergunta. Livro usado só tem um exemplar.
- **O e-mail manda na venda.** Se o serviço de e-mail cai, ninguém compra.

| Perigo da troca | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Virar tudo de uma vez | Um erro atinge todos os clientes | Uma portaria muda uma rota por vez, por porcentagem |
| Regra que ninguém escreveu | A loja nova cobra um frete diferente | A nova calcula na sombra, e as respostas são comparadas |
| Duas lojas, dois formatos | O código novo herda os códigos do antigo | Um tradutor na fronteira |
| Aviso perdido | O pedido existe, e o cliente não sabe | Caixa de saída gravada junto com o pedido |
| Dados pela metade | Metade dos pedidos fica no lugar velho | Cópia em lotes, que pode parar, repetir e ser conferida |

## As pastas

```arvore
sebo/
├── antigo/
│   └── loja.cjs  # a loja de 2014, intocada
├── portaria/  # decide quem atende cada pedido
├── src/
│   ├── dominio/  # preço, desconto e frete
│   ├── aplicacao/  # vender, e as portas de que precisa
│   ├── infra/  # banco, e-mail e o tradutor
│   ├── http/
│   └── main.ts
├── migracao/
├── laboratorio/
├── medir/
└── testes/
```

```json package.json
{
  "name": "sebo",
  "private": true,
  "type": "module",
  "engines": { "node": ">=24" },
  "scripts": {
    "criar": "node laboratorio/criar-banco.ts",
    "test": "node --test --test-concurrency=2 testes/*.test.ts",
    "mudanca": "node medir/mudanca.ts"
  }
}
```

Não há nada para instalar. O banco é o SQLite que vem dentro do Node.js, e o Node.js 24 ou mais novo executa TypeScript direto.

## Um banco com onze anos de bagunça

```ts laboratorio/criar-banco.ts
// O banco da loja antiga, com doze mil livros e a bagunça que onze anos deixam.
import { rmSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

export function criarBanco(arquivo: string, livros = 12_000, vendas = 6_000): void {
  for (const f of ["", "-wal", "-shm"]) rmSync(arquivo + f, { force: true });
  const banco = new DatabaseSync(arquivo);
  let semente = 11;
  const sorte = (n: number) => Math.floor(((semente = (semente * 48271) % 2147483647) / 2147483647) * n);
  banco.exec(`
    pragma journal_mode = wal;
    create table prod (cod integer primary key, descr text, vl real, peso integer, sit text);
    create table movto (id integer primary key, dt text, cli text, cod_prod integer, vl real, frete real, uf text, st integer);
    create index movto_cli on movto (cli);
    begin;`);
  const temas = ["Mapa antigo", "Contos do rio", "Manual de rádio", "Poemas de maio", "Botânica do sertão", "Romance da serra"];
  const produto = banco.prepare("insert into prod values (?, ?, ?, ?, ?)");
  for (let cod = 1; cod <= livros; cod++)
    // um livro em cada trinta nunca foi pesado
    produto.run(cod, `${temas[sorte(6)]}, vol. ${cod}`, (500 + sorte(25_000)) / 100, sorte(30) ? 120 + sorte(2200) : 0, cod <= vendas ? "V" : "D");
  const venda = banco.prepare("insert into movto (dt, cli, cod_prod, vl, frete, uf, st) values (?, ?, ?, ?, ?, ?, ?)");
  const dois = (n: number) => String(n).padStart(2, "0");
  for (let cod = 1; cod <= vendas; cod++)
    venda.run(`${dois(1 + sorte(28))}/${dois(1 + sorte(12))}/${2014 + sorte(12)}`, `cliente${sorte(1500)}`, cod,
      (500 + sorte(25_000)) / 100, 12 + sorte(20), ["SP", "RJ", "AM", "BA", "RS"][sorte(5)]!, [1, 2, 2, 2, 9][sorte(5)]!);
  banco.exec("commit");
  banco.close();
}
if (import.meta.main) { criarBanco("loja.db"); console.log("loja.db criado"); }
```

Repare no que este banco guarda: datas escritas como `03/02/2015`, dinheiro com vírgula flutuante, situações que são números sem explicação e livros com peso zero. Guarde o **peso zero** na memória: ele volta no quarto artigo.

```bash
npm run criar
npm test
npm run mudanca
```

> [!nao] Comece pela pergunta “o que dói hoje?”, e não por “qual tecnologia é mais nova?”.
>
> A tentação é reescrever tudo porque o código é feio. Aqui, a troca se justifica por dois defeitos medidos: livros vendidos duas vezes e vendas paradas junto com o e-mail. Sem uma dor desse tamanho, consertar o antigo costuma sair mais barato.

## A ordem da obra

**O caminho da mudança**

```fluxo
Portaria na frente da antiga -> Nova calcula na sombra -> Nova responde as leituras -> 10% compram na nova -> Todos compram na nova -> Pedidos antigos copiados -> Antiga desligada
```

Em **todas** as setas, menos a última, voltar é trocar um arquivo de uma linha. Essa é a medida de um bom plano: quanto custa se arrepender em cada etapa.

> [!atencao] Maquinaria provisória
>
> A loja caberia inteira em um arquivo de cem linhas bem escrito. A portaria, a sombra e o tradutor só existem porque **há clientes comprando durante a troca**. Em um sistema pequeno, que pode ficar uma hora fechado no domingo, feche, troque e abra: é um plano honesto e muito mais simples.
