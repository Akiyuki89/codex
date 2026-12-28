> [!definicao]
>
> Um **índice** é uma lista ordenada que o banco mantém ao lado da tabela para achar linhas sem ler todas. Sem ele, cada pergunta custa o tamanho da tabela. Com ele, custa **o tamanho da resposta**.

> [!analogia] O almoxarifado sem placas
>
> O pedido tem 48 peças. O ajudante novo entra no galpão, anda por **todos os corredores** até achar a primeira e volta ao balcão. Depois entra de novo e anda tudo outra vez para a segunda. O funcionário antigo pendura uma placa em cada corredor e leva a lista inteira **em uma volta só**.

```animacao
almoxarifado-sem-placas-loja
```

## Quem está usando o processador?

Antes de abrir o código, perguntamos ao Node.js. Ele tem um perfil embutido, que anota milhares de vezes por segundo qual função está rodando:

```bash
node --cpu-prof --cpu-prof-dir=perfis src/main.ts
# em outro terminal: abra /categoria/botoes algumas vezes e encerre o servidor
node medir/perfil.ts perfis/*.cpuprofile
```

```ts medir/perfil.ts
// uso: node medir/perfil.ts arquivo.cpuprofile   Quanto do tempo cada função ficou com o processador.
import { readFileSync } from "node:fs";

type No = { id: number; callFrame: { functionName: string; url: string; lineNumber: number } };
const { nodes, samples, timeDeltas } = JSON.parse(readFileSync(process.argv[2]!, "utf8")) as { nodes: No[]; samples: number[]; timeDeltas: number[] };
const porId = new Map(nodes.map((n) => [n.id, n.callFrame])), soma = new Map<string, number>();
let total = 0;
samples.forEach((id, i) => {
  const { functionName, url, lineNumber } = porId.get(id)!;
  if (functionName === "(idle)") return; // parado, esperando pedido
  const onde = `${functionName || "(sem nome)"} ${url ? `${url.split("/").at(-1)}:${lineNumber + 1}` : ""}`;
  soma.set(onde, (soma.get(onde) ?? 0) + timeDeltas[i]!);
  total += timeDeltas[i]!;
});
for (const [onde, us] of [...soma].sort((a, b) => b[1] - a[1]).slice(0, 5)) console.log(`${((us / total) * 100).toFixed(1).padStart(5)}%  ${onde}`);
```

```text
 96.5%  (sem nome) estante-ingenua.ts:12
  0.6%  todos estante-ingenua.ts:7
  0.3%  compileForInternalLoader realm:425
```

**Uma linha** com 96,5% do tempo. Montar o HTML, que parecia o trabalho pesado, nem aparece na lista.

```ts src/infra/estante-ingenua.ts
import type { DatabaseSync } from "node:sqlite";
import type { Estante } from "../aplicacao/vitrine.ts";
import type { ItemDeBusca } from "../dominio/vitrine.ts";

type Linha = ItemDeBusca & { vendas: number };
export function estanteIngenua(banco: DatabaseSync): Estante {
  const todos = (categoria: string) => banco.prepare("select * from produtos where categoria = ?").all(categoria) as Linha[];
  return {
    todos,
    maisVendidos: (categoria, quantos) => todos(categoria)
      .sort((a, b) => b.vendas - a.vendas).slice(0, quantos)
      .map(({ codigo, nome, preco }) => {
        const { nota, avaliacoes } = banco.prepare("select avg(nota) nota, count(*) avaliacoes from avaliacoes where produto = ?").get(codigo) as { nota: number; avaliacoes: number };
        return { codigo, nome, preco, nota, avaliacoes };
      }),
  };
}
```

A linha 12 faz uma pergunta ao banco para cada produto da vitrine. É o famoso [N+1](/conceitos/consultas-n-mais-1): uma consulta para a lista e mais uma por item.

## Por que cada uma demora

Pergunte ao banco como ele pretende responder:

```sql
explain query plan
select avg(nota) nota, count(*) avaliacoes from avaliacoes where produto = ?;
```

```text
SCAN avaliacoes
```

`SCAN` quer dizer **ler a tabela inteira**. São 600 mil linhas, 48 vezes por página, para usar umas 60 em cada volta. Repare que há dois defeitos multiplicados: perguntas demais, e cada uma cara demais.

## O conserto

```ts src/infra/estante-com-indices.ts
import type { DatabaseSync } from "node:sqlite";
import type { Estante } from "../aplicacao/vitrine.ts";
import type { ItemDeBusca, Produto } from "../dominio/vitrine.ts";

export const INDICES = `
  create index if not exists produtos_vitrine on produtos (categoria, vendas desc);
  create index if not exists avaliacoes_nota on avaliacoes (produto, nota);`;

export const MAIS_VENDIDOS = `
  with vitrine as (select codigo, nome, preco, vendas from produtos where categoria = ? order by vendas desc limit ?)
  select v.codigo, v.nome, v.preco, avg(a.nota) nota, count(a.nota) avaliacoes
  from vitrine v left join avaliacoes a on a.produto = v.codigo
  group by v.codigo order by v.vendas desc`;

export function estanteComIndices(banco: DatabaseSync): Estante {
  banco.exec(INDICES);
  const vitrine = banco.prepare(MAIS_VENDIDOS);
  const todos = banco.prepare("select codigo, nome, preco, descricao from produtos where categoria = ?");
  return {
    maisVendidos: (categoria, quantos) => vitrine.all(categoria, quantos) as Produto[],
    todos: (categoria) => todos.all(categoria) as ItemDeBusca[],
  };
}
```

- `produtos_vitrine` já está na ordem da vitrine: categoria e, dentro dela, os mais vendidos. O banco pega os 48 primeiros e **para**.
- `avaliacoes_nota` guarda o produto e a nota. Como a pergunta só precisa desses dois, o banco nem abre a tabela.
- As colunas são escolhidas. O `select *` antigo trazia a descrição de dois mil produtos para usar 48 nomes.

```text
CO-ROUTINE vitrine
SEARCH produtos USING INDEX produtos_vitrine (categoria=?)
SCAN v
SEARCH a USING COVERING INDEX avaliacoes_nota (produto=?) LEFT-JOIN
USE TEMP B-TREE FOR GROUP BY
USE TEMP B-TREE FOR ORDER BY
```

O `SCAN v` assusta e não é problema: `v` é a lista de 48 produtos já escolhidos. Ler o plano é ver **o que** está sendo percorrido, e não caçar a palavra.

## O resultado, e uma decepção

| | Antes | Depois |
| --- | --- | --- |
| Fatia do banco | 1.102 ms | 0,8 ms |
| Resposta | 1,68 s | 0,61 s |
| Maior pintura | 8,59 s | 7,53 s |

O banco ficou **mais de mil vezes mais rápido**, e o visitante ganhou 1 segundo em 8. As duas frases são verdadeiras. Só a segunda interessa para quem quer comprar um botão.

O teste que protege este conserto não mede tempo, porque tempo varia. Ele lê o plano:

```ts testes/banco.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { estanteComIndices, MAIS_VENDIDOS } from "../src/infra/estante-com-indices.ts";
import { estanteIngenua } from "../src/infra/estante-ingenua.ts";

const banco = new DatabaseSync(":memory:");
banco.exec(`
  create table produtos (codigo integer primary key, categoria text, nome text, preco integer, descricao text, vendas integer);
  create table avaliacoes (id integer primary key, produto integer, nota integer, comentario text);`);
for (let c = 1; c <= 300; c++) {
  banco.prepare("insert into produtos values (?, ?, ?, ?, '', ?)").run(c, c % 2 ? "botoes" : "fitas", `Botão ${c}`, 100 + c, (c * 7919) % 1009);
  for (let i = 0; i < c % 5; i++) banco.prepare("insert into avaliacoes (produto, nota) values (?, ?)").run(c, 1 + ((c + i) % 5));
}
const ingenua = estanteIngenua(banco), rapida = estanteComIndices(banco);

test("a versão rápida mostra exatamente a mesma vitrine", () => {
  for (const categoria of ["botoes", "fitas", "nada"])
    assert.deepEqual(rapida.maisVendidos(categoria, 48).map((p) => ({ ...p })), ingenua.maisVendidos(categoria, 48));
});
test("a consulta da vitrine nunca lê uma tabela inteira", () => {
  const plano = banco.prepare(`explain query plan ${MAIS_VENDIDOS}`).all("botoes", 48).map((l) => String(l.detail));
  assert.ok(plano.some((l) => l.includes("SEARCH produtos USING INDEX produtos_vitrine")), plano.join("\n"));
  assert.ok(plano.some((l) => l.includes("SEARCH a USING COVERING INDEX avaliacoes_nota")), plano.join("\n"));
  assert.ok(!plano.some((l) => /SCAN (produtos|a)\b/.test(l)), plano.join("\n"));
});
```

O primeiro teste compara a versão rápida com a lenta, na mesma categoria. Uma consulta veloz que mostra outra nota **não é uma otimização, é um defeito**.

> [!nao] Um índice para cada coluna
>
> Índice não é de graça: toda gravação precisa atualizar todos eles, e eles ocupam espaço. Crie para as perguntas que existem, confira no plano se foram usados e apague os que ninguém usa.

> [!atencao] Aqui o banco mora dentro do programa
>
> Com o SQLite no mesmo processo, 49 perguntas custam pouco além da leitura. Em um banco do outro lado da rede, cada uma pagaria também **a viagem de ida e volta**: 49 viagens de 2 milésimos já somam um décimo de segundo, mesmo com índice. Lá, juntar as perguntas pesa ainda mais.
