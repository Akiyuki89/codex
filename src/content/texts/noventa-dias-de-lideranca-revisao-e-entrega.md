> [!definicao]
>
> **Entregar** os noventa dias é deixar um jeito de trabalhar que não depende da memória nem da presença de quem o criou. Isso inclui poder **conferir** o que foi dito: as contas, os documentos e as promessas.

> [!analogia] A muda depois do jardineiro
>
> Qualquer jardim fica bonito no dia em que o jardineiro vai embora. O bom jardineiro volta **na outra estação**. Ele não olha a flor, olha a raiz: a muda pegou? Quem rega agora? Se ela só vive quando ele está lá, o serviço não terminou.

```animacao
muda-depois-do-jardineiro-rei
```

## Contas que se conferem

```ts testes/contas.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { area } from "../contas/comum.ts";
import { mapa } from "../contas/conhecimento.ts";
import { custos } from "../contas/custos.ts";
import { ler, podeSerSorte, resumir } from "../contas/entregas.ts";
import { custoDaEspera, noMeio, ordens, porPerdaEvitada, semanasDePessoa } from "../contas/fila.ts";
import { anos, media } from "../contas/riscos.ts";

test("a espera de cada um é a soma dos que vieram antes", () => {
  // o primeiro termina na semana 2 e custa 2 x 100; o segundo termina na 5 e custa 5 x 10
  assert.equal(custoDaEspera([{ nome: "a", semanas: 2, perda: 100 }, { nome: "b", semanas: 3, perda: 10 }]), 250);
});
test("nenhuma das 40.320 ordens é melhor do que a calculada", () => {
  const tarefas = area.iniciativas.map(noMeio), nossa = custoDaEspera(porPerdaEvitada(tarefas));
  let vistas = 0;
  for (const o of ordens(tarefas)) { vistas++; assert.ok(custoDaEspera(o) >= nossa - 1e-6); }
  assert.equal(vistas, 40_320);
});
test("pouco mais da metade do tempo no papel vira trabalho planejado", () => {
  assert.equal(Math.round(semanasDePessoa()), 208);
});
test("quem é o único em um sistema aparece no mapa", () => {
  const { sozinhos, seFaltar } = mapa({ a: ["Rui"], b: ["Rui", "Lia"], c: ["Lia", "Ana", "Rui"] });
  assert.deepEqual(sozinhos, ["a"]);
  assert.deepEqual(seFaltar[0], { pessoa: "Rui", ninguemSabe: ["a"], sobraUma: ["b"] });
});
test("os custos fecham, somados de outro jeito", () => {
  const c = custos();
  assert.equal(c.total, 74_000 + 21_600 + 38_000 + 17_400 + 26_000);
  assert.equal(Math.round(c.folga), 17_760 + 4_104 + 6_960);
});
test("a perda média sorteada bate com a conta no papel", () => {
  for (const r of area.riscos) {
    const papel = ((r.porAno[0] + r.porAno[1]) / 2) * ((r.prejuizo[0] + r.prejuizo[1]) / 2);
    assert.ok(Math.abs(media(anos([r], false, 200_000)) / papel - 1) < 0.05, r.nome);
  }
});
test("dois períodos iguais: a sorte explica. Dois bem diferentes: não explica", () => {
  const fazer = (horas: (i: number) => number) => Array.from({ length: 60 }, (_, i) => ({ periodo: "x", dia: i, time: "t", horas: horas(i), falhou: false, volta: 0 }));
  const meio = (m: ReturnType<typeof fazer>) => resumir(m).horasNoMeio;
  assert.ok(podeSerSorte(fazer((i) => i), fazer((i) => i + 0.1), meio, 500) > 0.5);
  assert.ok(podeSerSorte(fazer((i) => i), fazer((i) => i + 100), meio, 500) < 0.01);
});
test("o arquivo de entregas é lido sem perder linha", () => {
  const [m] = ler("periodo,dia,time,horas_ate_o_ar,falhou,minutos_para_voltar\nantes,3,lojas,12.5,1,90\n");
  assert.deepEqual(m, { periodo: "antes", dia: 3, time: "lojas", horas: 12.5, falhou: true, volta: 90 });
});
```

Três desses testes refazem a conta **por outro caminho**: todas as 40.320 filas, o total dos custos somado à mão e a perda média calculada no papel. Se você apresentar um número à diretoria, tenha dois caminhos até ele.

## Documentos que se conferem

```ts testes/documentos.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { area } from "../contas/comum.ts";
import { relato } from "../contas/relato.ts";

const csv = readFileSync("dados/entregas.csv", "utf8"), modelo = readFileSync("modelos/relato-da-diretoria.md", "utf8");
const pessoas = new Set(Object.values(area.sistemas).flat());

test("o relato sai preenchido, e um campo sem conta é recusado", () => {
  const texto = relato(modelo, csv);
  assert.doesNotMatch(texto, /\{\{|NaN|undefined|Infinity/);
  assert.match(texto, /EMPRESA INVENTADA/);
  assert.throws(() => relato("{{lucroMagico}}", csv), /lucroMagico/);
});
test("o que piorou não pode sumir do relato", () => {
  assert.match(relato(modelo, csv), /O QUE NÃO MELHOROU\n {2}Equipe de pedidos/);
  assert.match(modelo, /O QUE NÃO MELHOROU\n {2}\{\{piorou\}\}/);
});
test("nenhum documento para a diretoria traz nome de gente", () => {
  for (const arquivo of ["modelos/relato-da-diretoria.md", "modelos/diagnostico.md", "modelos/noticia-ruim.md", "modelos/registro-de-decisao.md"])
    for (const p of pessoas) assert.ok(!readFileSync(arquivo, "utf8").includes(p), `${arquivo} cita ${p}`);
  for (const p of pessoas) assert.ok(!relato(modelo, csv).includes(p), p);
});
test("toda decisão diz quando será revista e se dá para voltar", () => {
  const texto = readFileSync("modelos/registro-de-decisao.md", "utf8");
  for (const campo of ["Dá para voltar?", "Rever em:", "ESCOLHA:", "QUEM DISCORDOU"]) assert.ok(texto.includes(campo), campo);
});
test("os modelos cabem em duas páginas", () => {
  for (const arquivo of globSync("modelos/*.md")) assert.ok(readFileSync(arquivo, "utf8").split("\n").length <= 60, arquivo);
});
```

Estes testes guardam **valores**, e não só números. O que piorou não some do relato. Nenhum documento que sobe tem nome de gente. Toda decisão diz se dá para voltar. Regras assim costumam viver na boa vontade de alguém, e um dia de pressa basta para esquecer.

```bash
npm test
```

```text
✔ nenhuma das 40.320 ordens é melhor do que a calculada
✔ a perda média sorteada bate com a conta no papel
✔ dois períodos iguais: a sorte explica. Dois bem diferentes: não explica
✔ o relato sai preenchido, e um campo sem conta é recusado
✔ o que piorou não pode sumir do relato
✔ nenhum documento para a diretoria traz nome de gente
ℹ pass 13
ℹ fail 0
```

## A revisão do dia 90

Uma hora com a equipe, e depois uma com quem contratou você. As mesmas cinco perguntas:

1. O que combinamos no dia 1, e o que aconteceu?
2. O que prometi na escuta e **não devolvi**?
3. Qual decisão eu tomaria diferente hoje?
4. O que parou de funcionar por causa de uma mudança minha?
5. O que ainda depende de mim e não deveria?

Responda às cinco primeiro, em voz alta. A equipe só fala do próprio erro depois que você falou do seu.

## Antes de dizer que terminou

- As três primeiras entregas da fila estão com o cliente, e não “quase prontas”.
- Uma cópia de segurança foi aberta, e há data para a próxima.
- As contas de quem saiu da empresa foram desligadas, e alguém cuida disso toda semana.
- A segunda pessoa das etiquetas resolveu um problema **sozinha**.
- Cada decisão registrada tem dono e data de revisão.
- As conversas individuais aconteceram, e a de quem você menos conversa também.
- A fila do próximo trimestre foi montada pela equipe, com você na sala, e não por você.

## O teste das férias

Tire uma semana. Sem celular, com alguém no seu lugar e o combinado do que essa pessoa pode decidir. O que parar enquanto você estiver fora é **a sua lista de trabalho do próximo trimestre**. Quem não consegue sair não construiu uma área: virou o sistema de etiquetas dela.

## Para ir além

1. **Quatro equipes.** Mude a `fila.ts` para distribuir os projetos entre quatro equipes ao mesmo tempo. A ordem muda? Compare com algumas milhares de distribuições sorteadas.
2. **A sua régua.** Troque o `entregas.csv` pelo histórico real de um repositório seu, sem a coluna de autor. O que o “do pronto ao ar” mostra?
3. **O risco que dói.** Some à conta dos riscos uma dependência: se a pessoa das etiquetas sair, a chance de o sistema cair dobra. Quanto muda o ano ruim?

> [!atencao] O que ficou de fora
>
> Contratação, demissão, salários, conflitos sérios, fornecedores e política interna aparecem só de raspão, e cada um pede experiência e, às vezes, ajuda profissional. O caso é fictício e bem-comportado: ninguém mentiu, e os dados existiam. Na vida real, os primeiros noventa dias são **mais confusos do que isto**. Os modelos servem para voltar ao rumo, e não para fingir que a confusão não existe.
