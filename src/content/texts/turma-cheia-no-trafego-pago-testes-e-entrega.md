> [!definicao]
>
> **Testar a medição** é provar, antes de gastar, que um contato de mentira chega ao relatório com o canal certo e uma vez só. Um erro na página aparece na hora. Um erro na medição só aparece **semanas depois**, quando a verba já foi dividida com base nele.

> [!analogia] O taxímetro aferido
>
> O fiscal não acredita no taxímetro porque ele é novo e tem luz bonita. Ele leva o táxi a uma rua de exatamente um quilômetro, **medida com trena**, e compara. Só depois põe o lacre. A corrida de amanhã vale porque a de hoje foi conferida contra algo que não depende do aparelho.

```animacao
taximetro-aferido-turma
```

## As contas, por dois caminhos

```ts testes/contas.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { mesesEsperados, mesQueSePaga, sobraPorAluno, sobraPorMes, tetoPorAluno } from "../src/dominio/aluno.ts";
import { custos, faixa } from "../src/dominio/funil.ts";
import { aconselhar, dividir } from "../src/dominio/decisao.ts";
import { caso } from "../laboratorio/caso.ts";

const perto = (a: number, b: number, folga = 0.5) => assert.ok(Math.abs(a - b) <= folga, `${a} longe de ${b}`);

test("a conta do aluno, refeita por outro caminho", () => {
  perto(sobraPorMes(caso.curso), 16410);
  const r = 1 - 0.08; // soma de uma progressão geométrica, pela fórmula da escola
  perto(mesesEsperados(caso.curso), (1 - r ** 12) / (1 - r), 1e-9);
  // e por sorteio: cem mil alunos que saem ou ficam a cada mês
  let meses = 0, s = 1;
  for (let i = 0; i < 100_000; i++) for (let m = 0; m < 12; m++) { meses++; s = (s * 48271) % 2147483647; if (s / 2147483647 < 0.08) break; }
  perto(meses / 100_000, mesesEsperados(caso.curso), 0.05);
  perto(tetoPorAluno(caso.curso, 0.35), 45398, 1);
  assert.equal(mesQueSePaga(caso.curso, 45398), 4);
  assert.equal(mesQueSePaga(caso.curso, sobraPorAluno(caso.curso) + 1), null);
});
test("o custo desce o funil", () => {
  const c = custos({ cliqueCentavos: 300, contato: 0.1, aula: 0.5, matricula: 0.4 });
  assert.deepEqual([c.contato, c.aula, c.matricula].map(Math.round), [3000, 6000, 15000]);
});
test("a faixa contém a taxa verdadeira em cerca de 90% das vezes", () => {
  let dentro = 0, s = 9;
  const sorte = () => (s = (s * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < 4000; i++) {
    let certos = 0;
    for (let n = 0; n < 120; n++) if (sorte() < 0.15) certos++;
    const [a, b] = faixa(certos, 120);
    if (a <= 0.15 && 0.15 <= b) dentro++;
  }
  perto(dentro / 4000, 0.9, 0.03);
});
test("pouca gente: espera. Faixa toda abaixo do teto: aumenta. Toda acima: diminui", () => {
  const base = { canal: "busca", gasto: 400_000 };
  assert.equal(aconselhar({ ...base, contatos: 39, sucessos: 20 }, 45_000).acao, "esperar");
  assert.equal(aconselhar({ ...base, contatos: 100, sucessos: 20 }, 45_000).acao, "aumentar");
  assert.equal(aconselhar({ ...base, contatos: 100, sucessos: 10 }, 45_000).acao, "manter");
  assert.equal(aconselhar({ ...base, contatos: 100, sucessos: 0 }, 45_000).acao, "diminuir");
});
test("a divisão nunca passa da verba e não zera ninguém", () => {
  let atual: Record<string, number> = { busca: 100_000, social: 100_000, portal: 100_000 };
  for (let i = 0; i < 20; i++) atual = dividir(300_000, atual, [
    { canal: "busca", acao: "aumentar", motivo: "" }, { canal: "social", acao: "manter", motivo: "" }, { canal: "portal", acao: "diminuir", motivo: "" }]);
  perto(Object.values(atual).reduce((a, b) => a + b), 300_000, 2);
  assert.ok(atual.portal! > 10_000);
});
```

O primeiro teste refaz os 7,90 meses de duas outras formas: pela fórmula da progressão geométrica e sorteando cem mil alunos que ficam ou saem a cada mês. Um engano no programa **dificilmente se repetiria nos três caminhos**.

O terceiro confere a própria faixa de dúvida. Se ela prometesse 90% e acertasse 60%, todas as decisões da semana estariam erradas, e com ar de ciência.

## A medição, com tropeços

```ts testes/medicao.test.ts
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { origem, telefoneLimpo } from "../src/dominio/origem.ts";
import { servidor } from "../src/http.ts";
import { cadernoSqlite } from "../src/infra/caderno-sqlite.ts";
import { enviarConversoes } from "../src/infra/enviar.ts";

const banco = new DatabaseSync(":memory:"), caderno = cadernoSqlite(banco), telefones: string[] = [];
const http = servidor({ caderno, segredo: "teste", chaveDaEscola: "chave-da-secretaria", guardarTelefone: (_, t) => telefones.push(t) });
const url = "http://127.0.0.1:28951";
before(() => new Promise<void>((v) => http.listen(28951, "127.0.0.1", v)));
after(() => { http.close(); http.closeAllConnections(); });
const mandar = (caminho: string, corpo: unknown, chave = "") => fetch(url + caminho, { method: "POST", body: JSON.stringify(corpo), headers: { authorization: `Bearer ${chave}` } });
const contato = (mais = {}) => ({ id: randomUUID(), telefone: "(11) 91234-5678", consentiu: true, endereco: "/?utm_source=busca&utm_medium=cpc&gclid=abc", ...mais });
const contar = (tabela: string) => (banco.prepare(`select count(*) n from ${tabela}`).get() as { n: number }).n;

test("a etiqueta diz o canal, e etiqueta errada aparece", () => {
  assert.deepEqual(origem("/?utm_source=Busca&utm_medium=CPC&utm_campaign=x&gclid=1"), { canal: "busca", campanha: "x", clique: "1" });
  assert.equal(origem("/").canal, "direto");
  assert.equal(origem("/?utm_source=busca&utm_medium=anuncio").canal, "desconhecido");
});
test("telefone escrito de cinco jeitos é o mesmo telefone", () => {
  for (const t of ["(11) 91234-5678", "11912345678", "+55 11 91234 5678", "5511912345678", "11 9 1234 5678"]) assert.equal(telefoneLimpo(t), "5511912345678");
  for (const t of ["91234-5678", "abc", "11 81234-5678"]) assert.equal(telefoneLimpo(t), null);
});
test("clicar duas vezes, ou voltar por outro anúncio, não cria outro contato", async () => {
  const c = contato();
  await Promise.all([mandar("/contato", c), mandar("/contato", c), mandar("/contato", contato({ telefone: "+55 11 91234-5678", endereco: "/?utm_source=social&utm_medium=cpc" }))]);
  assert.equal(contar("contatos"), 1);
  assert.equal(telefones.length, 1);
});
test("o telefone não aparece na tabela dos relatórios", () => {
  assert.doesNotMatch(JSON.stringify(banco.prepare("select * from contatos").all()), /91234/);
});
test("a matrícula anotada duas vezes conta uma vez, e gera uma conversão", async () => {
  const { id } = banco.prepare("select id from contatos").get() as { id: string }, marco = { contato: id, marco: "pagou", valorCentavos: 28900 };
  assert.equal((await mandar("/marco", marco)).status, 401);
  assert.equal(await (await mandar("/marco", marco, "chave-da-secretaria")).text(), "novo");
  assert.equal(await (await mandar("/marco", marco, "chave-da-secretaria")).text(), "repetido");
  assert.equal(contar("conversoes"), 1);
});
test("sem consentimento, conta para a escola e não vai para a plataforma", async () => {
  const c = contato({ telefone: "21987654321", consentiu: false }), antes = contar("conversoes");
  await mandar("/contato", c);
  await mandar("/marco", { contato: c.id, marco: "pagou", valorCentavos: 28900 }, "chave-da-secretaria");
  assert.equal(contar("conversoes"), antes);
  assert.equal(caderno.leitura("pagou", 0, Date.now() + 1000).reduce((t, l) => t + l.sucessos, 0), 2);
});
test("a plataforma caiu depois de receber: o segundo envio leva o mesmo id", async () => {
  const recebidos: string[] = [];
  let cair = true;
  const enviar = async ({ id }: { id: string }) => { recebidos.push(id); if (cair) { cair = false; throw new Error("tempo esgotado"); } };
  assert.deepEqual(await enviarConversoes(banco, enviar), { enviadas: 0, falhas: 1 });
  assert.deepEqual(await enviarConversoes(banco, enviar), { enviadas: 1, falhas: 0 });
  assert.equal(new Set(recebidos).size, 1);
  banco.exec("update conversoes set enviada = 0; update contatos set consentiu = 0"); // a pessoa mudou de ideia
  assert.deepEqual(await enviarConversoes(banco, enviar), { enviadas: 0, falhas: 0 });
});
test("pedido torto não derruba nada", async () => {
  assert.equal((await fetch(`${url}/contato`, { method: "POST", body: "{" })).status, 400);
  assert.equal((await mandar("/contato", contato({ telefone: "123" }))).status, 400);
  assert.equal((await mandar("/contato", { texto: "a".repeat(20_000) })).status, 413);
});
```

```bash
npm test
```

```text
✔ a conta do aluno, refeita por outro caminho
✔ a faixa contém a taxa verdadeira em cerca de 90% das vezes
✔ clicar duas vezes, ou voltar por outro anúncio, não cria outro contato
✔ o telefone não aparece na tabela dos relatórios
✔ sem consentimento, conta para a escola e não vai para a plataforma
✔ a plataforma caiu depois de receber: o segundo envio leva o mesmo id
ℹ pass 13
ℹ fail 0
```

## Antes de gastar o primeiro real

- O teto por aluno está escrito, com data e com o nome de quem aprovou.
- Alguém abriu cada anúncio **no próprio celular** e conferiu a página, o preço e a etiqueta no endereço.
- Um contato de teste foi até “pagou” e apareceu uma vez no relatório, no canal certo. Depois, foi apagado.
- Existe quem ligue para os contatos no mesmo dia. Contato esquecido é verba jogada fora.
- O limite de gasto está configurado na conta da plataforma, e não só na planilha.
- A página de privacidade está no ar, e há um jeito simples de pedir a exclusão dos dados.
- O dia da decisão está na agenda, com a regra ao lado.

Para abrir a página no seu computador:

```bash
SEGREDO=troque-este CHAVE_DA_ESCOLA=troque-esta npm run abrir
```

## O relatório que ajuda a decidir

Este é o modelo, preenchido com o lançamento **inventado** da semente 1, regra da aula:

```text
LANÇAMENTO DAS TURMAS DE INICIANTES (dados inventados)

Resultado:  59 matrículas pagas, para 72 vagas. Faltaram 13.
Gasto:      R$ 18.000 em anúncios + 1.355 contatos x R$ 2,50 = R$ 21.388.
Custo:      R$ 363 por matrícula, para um teto de R$ 454.
O que sabemos:      a busca trouxe aulas dentro do teto em quatro semanas seguidas.
O que não sabemos:  se esses alunos ficam mais do que três meses. O teto supõe que sim.
Cuidado:            59 é um bom resultado para esta verba. Planejar com 45 a 64.
Decisão pedida:     abrir cinco turmas em vez de seis, e parar o portal.
```

Repare em duas linhas. O **gasto** soma o tempo de quem ligou para 1.355 pessoas, que nenhuma plataforma mostra: sem ele, cada matrícula pareceria custar R$ 305. E o **cuidado** avisa que parte do resultado foi sorte. Pedir o mesmo ao próximo lançamento seria uma armadilha para quem escreve o relatório.

> [!nao] Esconder o resultado ruim
>
> Faltaram 13 alunos, e o relatório diz isso na primeira linha. Um relatório que só traz boas notícias perde a força na primeira surpresa. Quem mostra o erro com a conta e a próxima decisão continua sendo ouvido.

## Para ir além

1. **O começo pelo plano.** Em vez de dividir por três na primeira semana, divida pelo que o plano supõe, com metade na busca. Rode os mil lançamentos de novo. E se o plano estiver errado?
2. **O teto por canal.** Dê a cada canal do mercado uma saída mensal diferente e faça o teto acompanhar. Quantos meses são necessários para perceber a diferença?
3. **Um teste de verdade.** Crie duas versões da página, sorteie pela pessoa e use a `faixa` para comparar. Antes, calcule quantos contatos seriam necessários.

> [!atencao] O que ficou de fora
>
> Não há conexão com plataformas reais, painel, disparo de mensagens nem página no ar. As leis e as regras de anúncio mudam: confira as atuais antes de publicar, e peça ajuda jurídica para o texto de privacidade. E repetimos, porque é fácil esquecer depois de tantas tabelas: **todos os números de campanha deste projeto foram inventados**.
