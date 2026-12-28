> [!definicao]
>
> Um **teste de caracterização** não diz o que o sistema deveria fazer. Ele registra **o que o antigo faz hoje**, até nos detalhes estranhos, para que o novo possa ser comparado. É a rede de proteção de quem mexe em um código que ninguém entende por completo.

> [!analogia] Os andaimes da igreja
>
> A torre passou um ano em reforma, cercada de andaimes. Eles sustentaram os pedreiros e protegeram quem passava embaixo. Terminada a pintura, ninguém deixa os andaimes “para o caso de precisar”. Eles tapam a vista, enferrujam e custam aluguel. **A reforma acaba quando o último cano sai.**

```animacao
andaimes-da-igreja-sebo
```

## As regras, em milésimos

```ts testes/dominio.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { cotar, type Livro } from "../src/dominio/cotacao.ts";
import { centavos, deReais } from "../src/dominio/dinheiro.ts";

const livro = (mudar: Partial<Livro> = {}): Livro => ({ codigo: 1, titulo: "x", preco: centavos(5000), gramas: 300, disponivel: true, ...mudar });

test("cada meio quilo completo acrescenta R$ 3,50", () => {
  assert.equal(cotar(livro(), "SP", 0).frete, 1200);
  assert.equal(cotar(livro({ gramas: 1000 }), "SP", 0).frete, 1900);
});
test("livro que ninguém pesou paga como 600 gramas", () => assert.equal(cotar(livro({ gramas: null }), "SP", 0).frete, 1550));
test("acima de R$ 150 o frete é grátis, menos no Norte", () => {
  assert.equal(cotar(livro({ preco: centavos(15001) }), "SP", 0).frete, 0);
  assert.equal(cotar(livro({ preco: centavos(15001) }), "AM", 0).frete, 3200);
  assert.equal(cotar(livro({ preco: centavos(15000) }), "SP", 0).frete, 1200);
});
test("quem já comprou quatro vezes ganha 10%", () => {
  assert.equal(cotar(livro(), "SP", 3).valor, 5000);
  assert.equal(cotar(livro(), "SP", 4).valor, 4500);
});
test("o desconto vem antes do frete grátis", () => assert.equal(cotar(livro({ preco: centavos(16000) }), "SP", 4).frete, 1200));
test("0,1 + 0,2 não assusta ninguém aqui", () => assert.equal(deReais(0.1) + deReais(0.2), deReais(0.3)));
```

Os números de cada teste foram tirados **da loja antiga**, e não da nossa opinião. O quinto, sobre a ordem entre desconto e frete grátis, é o tipo de detalhe que muda sozinho em uma reescrita.

## A venda e as falhas

```ts testes/venda.test.ts
import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";
import type { DatabaseSync } from "node:sqlite";
import { criarBanco } from "../laboratorio/criar-banco.ts";
import { JaVendido, loja } from "../src/aplicacao/loja.ts";
import type { Correio } from "../src/aplicacao/portas.ts";
import { abrirBanco } from "../src/infra/banco.ts";
import { entregador } from "../src/infra/entregador.ts";
import { estanteDoAntigo } from "../src/infra/estante-do-antigo.ts";
import { pedidosSqlite } from "../src/infra/pedidos-sqlite.ts";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const arquivo = join(mkdtempSync(join(tmpdir(), "venda-")), "loja.db");
let banco: DatabaseSync, agora: number;
const relogio = { agora: () => new Date(agora) };
beforeEach(() => { criarBanco(arquivo, 20, 10); banco = abrirBanco(arquivo); agora = Date.UTC(2026, 11, 1, 15); });
const montar = () => loja({ estante: estanteDoAntigo(banco), pedidos: pedidosSqlite(banco), relogio });
const contar = (tabela: string) => (banco.prepare(`select count(*) n from ${tabela}`).get() as { n: number }).n;

test("o mesmo livro só sai uma vez", () => {
  montar().comprar(15, "SP", "ana");
  assert.throws(() => montar().comprar(15, "SP", "bia"), JaVendido);
});
test("a loja antiga enxerga o pedido da nova, no formato dela", () => {
  const { pedido } = montar().comprar(15, "SP", "ana");
  const linha = banco.prepare("select dt, cli, st from movto where id = ?").get(pedido);
  assert.deepEqual({ ...linha }, { dt: "01/12/2026", cli: "ana", st: 1 });
});
test("se a caixa de saída falha, não sobra venda pela metade", () => {
  const antes = [contar("movto"), contar("pedidos")];
  banco.exec("create trigger estraga before insert on caixa_de_saida begin select raise(abort, 'disco cheio'); end");
  assert.throws(() => montar().comprar(15, "SP", "ana"), /disco cheio/);
  assert.deepEqual([contar("movto"), contar("pedidos")], antes);
  assert.equal(estanteDoAntigo(banco).livro(15)!.disponivel, true);
});

test("a luz acaba depois de entregar e antes de anotar: repete com a mesma chave", async () => {
  montar().comprar(15, "SP", "ana");
  const chaves: string[] = [];
  let primeira = true;
  const correio: Correio = { async avisar(_, chave) { chaves.push(chave); if (primeira) { primeira = false; throw new Error("luz"); } } };
  const e = entregador(banco, correio, relogio);
  await e.umaVolta();
  assert.equal(await e.umaVolta(), 0, "não insiste na hora");
  agora += 1000;
  await e.umaVolta();
  assert.equal(chaves.length, 2);
  assert.equal(chaves[0], chaves[1]);
});
test("aviso impossível para depois de oito tentativas e fica à vista", async () => {
  montar().comprar(15, "SP", "ana");
  const e = entregador(banco, { avisar: () => Promise.reject(new Error("não")) }, relogio);
  for (let i = 0; i < 20; i++) { await e.umaVolta(); agora += 60_000; }
  assert.deepEqual({ ...banco.prepare("select tentativas, situacao from caixa_de_saida").get() }, { tentativas: 8, situacao: "parado" });
});
```

Dois testes provocam o que ninguém quer ver em produção. Um faz a caixa de saída falhar com “disco cheio” no meio da venda e confere que **não sobrou nada pela metade**: nem pedido, nem livro separado. O outro simula a luz acabando depois do envio e antes da anotação, e confere que a segunda tentativa usa a mesma chave.

O tempo também é um adaptador. Para esperar um minuto, o teste soma 60.000 a uma variável.

## A cópia

```ts testes/migracao.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { criarBanco } from "../laboratorio/criar-banco.ts";
import { conferirPedidos, copiarPedidos } from "../migracao/copiar.ts";
import { loja } from "../src/aplicacao/loja.ts";
import { abrirBanco } from "../src/infra/banco.ts";
import { estanteDoAntigo } from "../src/infra/estante-do-antigo.ts";
import { pedidosSqlite } from "../src/infra/pedidos-sqlite.ts";

const novoBanco = () => {
  const arquivo = join(mkdtempSync(join(tmpdir(), "migra-")), "loja.db");
  criarBanco(arquivo, 1000, 800);
  return abrirBanco(arquivo);
};

test("copia com a loja vendendo, pode repetir, e os totais batem", async () => {
  const banco = novoBanco();
  const nova = loja({ estante: estanteDoAntigo(banco), pedidos: pedidosSqlite(banco), relogio: { agora: () => new Date() } });
  const copia = copiarPedidos(banco, 100, 5);
  for (let codigo = 801; codigo <= 820; codigo++) { nova.comprar(codigo, "SP", "ana"); await new Promise((v) => setTimeout(v, 2)); }
  assert.equal((await copia).copiados, 800);
  assert.equal((await copiarPedidos(banco)).copiados, 0);
  assert.ok(conferirPedidos(banco).iguais);
});
test("linha que não faz sentido é anotada, e não inventada", async () => {
  const banco = novoBanco();
  banco.exec("update movto set st = 7 where id = 5; update movto set dt = '3/2/15' where id = 9");
  const { copiados, estranhos } = await copiarPedidos(banco);
  assert.equal(copiados, 798);
  assert.match(estranhos.join("\n"), /Pedido 5 .*st=7[\s\S]*Pedido 9 .*dt=3\/2\/15/);
  assert.equal(conferirPedidos(banco).iguais, false);
});
```

## As lojas de verdade, lado a lado

```ts testes/portaria.test.ts
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { comparar } from "../portaria/comparar.ts";
import { comprar, ligar } from "./apoio.ts";

test("um centavo passa, dois não", () => {
  assert.equal(comparar({ valor: 9.04 }, { valor: 9.05 }), "centavo");
  assert.equal(comparar({ valor: 9.04 }, { valor: 9.06 }), "diferente");
  assert.equal(comparar({ valor: 9, frete: 1 }, { valor: 9 }), "diferente");
});

let casa: Awaited<ReturnType<typeof ligar>>;
before(async () => { casa = await ligar(28830); });
after(() => casa.desligar());
const UFS = ["SP", "RS", "AM", "BA", "TO"];
const cotacao = (n: number) => `/frete?codigo=${n * 5 + 1}&uf=${UFS[n % 5]}&cliente=cliente${n % 1500}`;

test("a nova cobra o mesmo que a antiga em 2.400 cotações", async () => {
  const contagem = { igual: 0, centavo: 0, diferente: 0 };
  for (let n = 0; n < 2400; n++) {
    const [antiga, nova] = await Promise.all([1, 2].map(async (p) => (await fetch(casa.url(p) + cotacao(n))).json()));
    contagem[comparar(antiga, nova)]++;
  }
  assert.equal(contagem.diferente, 0, JSON.stringify(contagem));
  assert.ok(contagem.centavo < 48, JSON.stringify(contagem));
});
test("30 pessoas, um livro: só uma leva", async () => {
  await casa.mudarRotas({ "/comprar": { modo: "nova", porcento: 100 } });
  const r = await Promise.all(Array.from({ length: 30 }, (_, i) => comprar(casa.url(0), 7000, `pessoa${i}`)));
  assert.equal(r.filter((x) => x.status === 201).length, 1);
  assert.equal(r.filter((x) => x.status === 409).length, 29);
});
test("a nova caiu: a leitura volta para a antiga, e a compra não se repete", async () => {
  await casa.mudarRotas({ "/frete": { modo: "nova", porcento: 100 }, "/comprar": { modo: "nova", porcento: 100 } });
  await casa.derrubar("nova");
  assert.equal((await fetch(casa.url(0) + cotacao(1))).status, 200);
  assert.equal((await comprar(casa.url(0), 7001)).status, 502);
  await casa.mudarRotas({}); // a volta atrás é trocar um arquivo
  assert.equal((await comprar(casa.url(0), 7001)).status, 201);
});
```

```bash
npm test
```

```text
✔ copia com a loja vendendo, pode repetir, e os totais batem
✔ linha que não faz sentido é anotada, e não inventada
✔ a nova cobra o mesmo que a antiga em 2.400 cotações
✔ 30 pessoas, um livro: só uma leva
✔ a nova caiu: a leitura volta para a antiga, e a compra não se repete
✔ se a caixa de saída falha, não sobra venda pela metade
✔ a luz acaba depois de entregar e antes de anotar: repete com a mesma chave
ℹ pass 20
ℹ fail 0
```

Esse é um trecho da saída, que lista os vinte. O limite de 48 centavos no terceiro da lista nasceu de um engano nosso: apostamos que haveria menos de 24 em 2.400 cotações, e apareceram 33. Conferimos os casos antes de aumentar o limite, porque **afrouxar um teste sem olhar** é apagar o alarme.

> [!nao] Teste o caminho de volta.
>
> Quase todo time testa a ida. O plano de voltar atrás costuma ser uma frase em um documento, até o dia em que alguém precisa dele. Aqui ele é um teste: a nova cai, as rotas voltam para a antiga, e uma compra é feita.

## Antes de cada etapa em produção

- Há uma cópia de segurança recente do banco, e alguém já a restaurou uma vez.
- O gráfico de erros e o de tempo estão abertos, separados por loja.
- Está escrito qual número faz voltar atrás, e quem pode decidir.
- A sombra ficou ligada por pelo menos um ciclo completo do negócio, com fim de semana e fechamento do mês.
- Existe um alarme para avisos com situação `parado` e para o mais velho dos que esperam.
- O endereço direto da loja antiga foi fechado: tudo passa pela portaria.

## A despedida

Desligar é uma etapa, com data e responsável. A ordem que funciona:

1. Deixe a antiga ligada, sem receber nada, por algumas semanas. Conte as visitas. Quase sempre aparece **um relatório esquecido** que ainda pergunta algo a ela.
2. Desligue-a, sem apagar. Se ninguém reclamar em um mês, siga.
3. Guarde uma cópia do banco, pelo prazo que a contabilidade pedir.
4. Pare de gravar no formato antigo e remova o `espelho`.
5. Apague `antigo/`, `portaria/` e, quando os livros também mudarem de tabela, o `tradutor.ts`.

Cuidado com o passo 4: hoje o número do pedido **nasce na tabela antiga**, e a contagem do cliente da casa também vem dela. Antes de remover o espelho, a tabela `pedidos` precisa assumir as duas funções, com a numeração continuando de onde parou.

## Para ir além

1. **Mude os livros.** Crie a tabela nova, grave nos dois lados, copie, confira e troque o adaptador da estante. O teste de arquitetura diz se algo vazou.
2. **Dois entregadores.** Faça dois processos esvaziarem a mesma caixa sem repetir avisos. Dica: reserve as linhas com um `update` que tenha condição e prazo.
3. **Portaria com freio.** Se a nova passar de 2% de erros em um minuto, volte as rotas sozinha. O [circuit breaker](/conceitos/circuit-breaker) é um bom começo.

> [!atencao] O que ficou de fora
>
> O sebo não tem pagamento, login nem estoque com mais de um exemplar, e as duas lojas usam **o mesmo banco**. Esse atalho deixa a gravação dupla caber em uma transação. Com bancos separados, a cópia entre eles vira uma segunda caixa de saída, e os dois lados ficam diferentes por alguns instantes. É outra obra, maior do que esta.
