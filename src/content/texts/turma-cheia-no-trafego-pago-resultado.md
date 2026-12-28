> [!definicao]
>
> Uma **simulação** repete a mesma história muitas vezes, mudando só a sorte. Um lançamento sozinho não diz se a regra é boa ou se a semana foi boa. **Mil lançamentos dizem com que frequência** cada regra se sai melhor, naquele mercado que inventamos.

> [!analogia] O jogo das argolas
>
> Na quermesse, um menino acerta a garrafa na primeira argola e explica a sua técnica para a fila. Você só descobre se a técnica presta depois que ele joga **mil argolas**, ao lado de outro menino, com a mesma distância e o mesmo vento.

```animacao
jogo-das-argolas-turma
```

> [!nao] Resultado de um mercado inventado
>
> As tabelas abaixo comparam **regras de decisão** em um mercado que nós escrevemos. Elas não preveem quantos alunos uma escola teria, nem dizem que busca é melhor do que social. Mude as taxas do arquivo `mercado.ts` e os números mudam.

## O mercado de mentira

```ts laboratorio/mercado.ts
// UM MERCADO INVENTADO. As taxas "de verdade" ficam aqui, e a escola não as conhece.
import type { DatabaseSync } from "node:sqlite";
import type { Marco } from "../src/aplicacao/portas.ts";
import { cadernoSqlite } from "../src/infra/caderno-sqlite.ts";

export const DIA = 86_400_000;
export const VERDADE: Record<string, { clique: number; contato: number; aula: number; matricula: number; comoda: number }> = {
  busca: { clique: 340, contato: 0.085, aula: 0.44, matricula: 0.39, comoda: 120_000 },
  social: { clique: 98, contato: 0.075, aula: 0.18, matricula: 0.2, comoda: 200_000 },
  portal: { clique: 45, contato: 0.09, aula: 0.055, matricula: 0.11, comoda: 300_000 },
};
export function dado(semente: number) { // sorteio repetível
  let s = semente;
  return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function mercado(banco: DatabaseSync, semente: number, verdade = VERDADE) {
  const sorte = dado(semente), caderno = cadernoSqlite(banco), futuros: { contato: string; marco: Marco; dia: number }[] = [];
  let numero = 0, visitas = 0;
  return {
    caderno,
    umDia(dia: number, gasto: Record<string, number>) {
      for (const [canal, centavos] of Object.entries(gasto)) {
        const v = verdade[canal]!, semanal = centavos * 7;
        const clique = v.clique * Math.max(1, semanal / v.comoda) ** 0.4; // passar da medida encarece o clique
        const cliques = Math.floor(centavos / clique + sorte());
        visitas += cliques;
        for (let i = 0; i < cliques; i++) {
          if (sorte() >= v.contato) continue;
          const id = `c${++numero}`;
          caderno.anotarContato({ id, pessoa: id, quando: dia * DIA, canal, campanha: "lancamento", clique: id, consentiu: true });
          if (sorte() >= v.aula) continue;
          const aula = dia + 1 + Math.floor(sorte() * 6); // a aula experimental sai em até seis dias
          futuros.push({ contato: id, marco: "aula", dia: aula });
          if (sorte() < v.matricula) futuros.push({ contato: id, marco: "pagou", dia: aula + 1 + Math.floor(sorte() * 7) });
        }
      }
      for (const f of futuros) if (f.dia === dia) caderno.anotarMarco(f.contato, f.marco, dia * DIA, f.marco === "pagou" ? 28_900 : 0);
    },
    visitas: () => visitas,
  };
}
```

O sorteio parte de um número, a semente. A mesma semente dá sempre o mesmo lançamento, e isso permite comparar duas regras **com a mesma sorte inicial**. Os eventos passam pelo caderno de verdade, o mesmo do artigo da medição.

```ts laboratorio/caso.ts
import { readFileSync } from "node:fs";
import { type Curso, tetoPorAluno } from "../src/dominio/aluno.ts";
import type { Taxas } from "../src/dominio/funil.ts";
import type { Tetos } from "./estrategias.ts";

export const caso = JSON.parse(readFileSync("caso.json", "utf8")) as {
  aviso: string; curso: Curso; parteParaTrazerAluno: number; atendimentoPorContatoCentavos: number; verbaCentavos: number; semanas: number;
  turmas: { quantas: number; vagas: number; custoFixoTurmaMesCentavos: number }; suposto: Record<string, Taxas>;
};
const teto = tetoPorAluno(caso.curso, caso.parteParaTrazerAluno);
// Se uma em cada quatro aulas vira matrícula, uma aula vale um quarto do que vale um aluno.
export const tetos: Tetos = { atendimento: caso.atendimentoPorContatoCentavos, matricula: teto, aula: Object.fromEntries(Object.entries(caso.suposto).map(([canal, t]) => [canal, teto * t.matricula])) };
export const reais = (centavos: number) => `R$ ${Math.round(centavos / 100)}`;
```

```ts laboratorio/estrategias.ts
import { DatabaseSync } from "node:sqlite";
import { aconselhar, type Conselho, dividir } from "../src/dominio/decisao.ts";
import { DIA, mercado, VERDADE } from "./mercado.ts";

export type Semana = { gasto: Record<string, number>; contatos: Record<string, number>; conselhos: Conselho[] };
export type Regra = "matricula" | "aula" | "contato" | "igual";
const SINAL = { matricula: { marco: "pagou", semanas: 2 }, aula: { marco: "aula", semanas: 1 } } as const; // quanto esperar para o contato ter decidido

export type Tetos = { matricula: number; aula: Record<string, number>; atendimento: number }; // quanto vale pagar por cada marco

export function lancar(regra: Regra, semente: number, verbaTotal: number, semanas: number, tetos: Tetos, verdade = VERDADE) {
  const banco = new DatabaseSync(":memory:"), rua = mercado(banco, semente, verdade), canais = Object.keys(verdade), verba = verbaTotal / semanas;
  let gasto = Object.fromEntries(canais.map((c) => [c, Math.round(verba / canais.length)]));
  const historico: Semana[] = [], somaAte = (canal: string, quantas: number) => historico.slice(0, quantas).reduce((t, s) => t + s.gasto[canal]!, 0);
  for (let semana = 0; semana < semanas; semana++) {
    for (let dia = semana * 7; dia < semana * 7 + 7; dia++) rua.umDia(dia, Object.fromEntries(canais.map((c) => [c, gasto[c]! / 7])));
    const hoje = (semana + 1) * 7 * DIA, desta = rua.caderno.leitura("pagou", semana * 7 * DIA, hoje);
    const contatos = Object.fromEntries(canais.map((c) => [c, desta.find((l) => l.canal === c)?.contatos ?? 0]));
    historico.push({ gasto, contatos, conselhos: [] });
    if (regra === "matricula" || regra === "aula") {
      const { marco, semanas: espera } = SINAL[regra], prontas = Math.max(0, semana + 1 - espera), lidas = rua.caderno.leitura(marco, 0, prontas * 7 * DIA);
      const conselhos = canais.map((canal) => {
        const l = lidas.find((x) => x.canal === canal);
        const chegaram = l?.contatos ?? 0;
        return aconselhar({ canal, gasto: somaAte(canal, prontas) + chegaram * tetos.atendimento, contatos: chegaram, sucessos: l?.sucessos ?? 0 }, regra === "aula" ? tetos.aula[canal]! : tetos.matricula);
      });
      historico[semana]!.conselhos = conselhos;
      gasto = dividir(verba, gasto, conselhos);
    }
    if (regra === "contato") { // o costume: metade da verba de todo mundo vai para o contato mais barato da semana
      const preco = (c: string) => gasto[c]! / (contatos[c] || 0.5), barato = canais.toSorted((a, b) => preco(a) - preco(b))[0]!;
      gasto = Object.fromEntries(canais.map((c) => [c, Math.round(gasto[c]! / 2 + (c === barato ? verba / 2 : 0))]));
    }
  }
  for (let dia = semanas * 7; dia < semanas * 7 + 14; dia++) rua.umDia(dia, {}); // espera os últimos decidirem
  const final = rua.caderno.leitura("pagou", 0, semanas * 7 * DIA);
  banco.close();
  const total = (chave: "contatos" | "sucessos") => final.reduce((t, l) => t + l[chave], 0);
  const contatos = total("contatos"), anuncios = canais.reduce((t, c) => t + somaAte(c, semanas), 0);
  return { historico, contatos, matriculas: total("sucessos"), anuncios, gasto: anuncios + contatos * tetos.atendimento };
}
```

São quatro regras: `contato` coloca metade da verba no contato mais barato da semana, um costume comum. `igual` divide por três e não mexe. `matricula` e `aula` usam a faixa de dúvida.

## Um lançamento só engana

```ts laboratorio/lancamento.ts
// uso: node laboratorio/lancamento.ts [semente]   Um lançamento INVENTADO, semana a semana.
import { caso, reais, tetos } from "./caso.ts";
import { lancar } from "./estrategias.ts";

console.log(caso.aviso);
for (const regra of ["contato", "matricula", "aula"] as const) {
  const r = lancar(regra, Number(process.argv[2] ?? 1), caso.verbaCentavos, caso.semanas, tetos);
  console.log(`\n== Decidindo por ${regra}: ${r.contatos} contatos, ${r.matriculas} matrículas pagas, ${reais(r.anuncios / r.matriculas)} cada em anúncios, ${reais(r.gasto / r.matriculas)} com o atendimento`);
  console.table(r.historico.map((s, i) => ({ semana: i + 1, ...Object.fromEntries(Object.entries(s.gasto).map(([c, v]) => [c, `${reais(v)} / ${s.contatos[c]}`])) })));
  for (const [i, s] of r.historico.entries()) for (const c of s.conselhos) if (c.acao !== "esperar") console.log(`fim da semana ${i + 1}: ${c.acao} ${c.canal}, ${c.motivo}`);
}
```

Com a semente 1, no mercado inventado:

| Regra | Contatos | Matrículas pagas | Só anúncios | Com o atendimento |
| --- | --- | --- | --- | --- |
| Contato | 3.069 | 34 | R$ 529 | R$ 755 |
| Matrícula | 1.775 | 53 | R$ 340 | R$ 423 |
| Aula | 1.355 | 59 | R$ 305 | R$ 363 |

Olhando só esta tabela, a regra da aula fez 59 matrículas, e alguém já colocaria esse número no planejamento do ano que vem. Veja o que acontece quando a história se repete.

## Mil vezes

```ts laboratorio/mil-lancamentos.ts
// O mesmo lançamento, mil vezes, com sortes diferentes. Tudo INVENTADO: compara regras, não prevê resultado.
import { caso, reais, tetos } from "./caso.ts";
import { lancar } from "./estrategias.ts";
import { VERDADE } from "./mercado.ts";

const vezes = Number(process.argv[2] ?? 1000);
const parecidos = Object.fromEntries(Object.entries(VERDADE).map(([c, v]) => [c, { ...v, clique: 180, contato: 0.08, aula: 0.3, matricula: 0.27 }]));
const linhas = [], porSorte: Record<string, number[]> = {};
for (const [mundo, verdade] of Object.entries({ diferentes: VERDADE, iguais: parecidos }))
  for (const regra of ["contato", "igual", "matricula", "aula"] as const) {
    const todos = Array.from({ length: vezes }, (_, i) => lancar(regra, i + 1, caso.verbaCentavos, caso.semanas, tetos, verdade));
    porSorte[`${mundo} ${regra}`] = todos.map((r) => r.matriculas);
    const ordem = todos.map((r) => r.matriculas).sort((a, b) => a - b), em = (q: number) => ordem[Math.floor(q * (vezes - 1))]!;
    const soma = (f: (r: (typeof todos)[number]) => number) => todos.reduce((t, r) => t + f(r), 0);
    linhas.push({ canais: mundo, "decide por": regra, contatos: Math.round(soma((r) => r.contatos) / vezes), "matrículas no meio": em(0.5),
      "8 em cada 10 ficam entre": `${em(0.1)} e ${em(0.9)}`, "custo médio, com atendimento": reais(soma((r) => r.gasto) / soma((r) => r.matriculas)) });
  }
console.log(caso.aviso);
console.table(linhas);
const [aula, igual] = [porSorte["diferentes aula"]!, porSorte["diferentes igual"]!];
console.log(`Com a mesma sorte, dividir por igual empatou ou ganhou da regra da aula em ${igual.filter((n, i) => n >= aula[i]!).length} de ${vezes} lançamentos.`);
```

Lançamentos **inventados**, com verba de R$ 18.000 cada. “No meio” quer dizer que metade dos mil lançamentos fez mais, e metade fez menos.

| Canais | Regra | Contatos | Matrículas, no meio | 8 em cada 10 ficam entre | Custo médio, com atendimento |
| --- | --- | --- | --- | --- | --- |
| Diferentes | Contato | 3.012 | **31** | 24 e 38 | R$ 828 |
| Diferentes | Igual | 1.807 | **49** | 41 e 59 | R$ 454 |
| Diferentes | Matrícula | 1.642 | **51** | 43 e 61 | R$ 427 |
| Diferentes | Aula | 1.342 | **55** | 45 e 64 | R$ 390 |
| Iguais | Contato | 774 | **62** | 53 e 73 | R$ 317 |
| Iguais | Igual | 798 | **65** | 55 e 75 | R$ 309 |
| Iguais | Matrícula | 798 | **65** | 55 e 75 | R$ 309 |
| Iguais | Aula | 771 | **62** | 53 e 73 | R$ 318 |

O custo soma os anúncios e R$ 2,50 de atendimento por contato, porque é essa soma que o teto limita.

```text
Com a mesma sorte, dividir por igual empatou ou ganhou da regra da aula em 248 de 1000 lançamentos.
```

E as 59 matrículas da semente 1? Estavam dentro da faixa, mas **acima do meio**. Quem planejasse o ano com elas ficaria devendo quatro alunos por lançamento.

## O que a tabela ensina

**O contato barato foi a pior escolha.** Trouxe mais telefones do que qualquer outra regra e menos alunos. O custo de R$ 828 passou do teto de R$ 453,98: neste mercado, o lançamento **daria prejuízo com o painel comemorando**.

**Não fazer nada ganhou da decisão ruim.** Dividir por igual rendeu 49 e encostou no teto. Mexer sem uma boa medida é pior do que não mexer.

**Esperar o pagamento não ajudou.** A regra mais cuidadosa ficou só 2 matrículas acima de não decidir. Com seis semanas e poucas matrículas, a certeza chegou no fim. Em uma operação de um ano, a história seria outra.

**A aula ajudou, sem milagre.** São 6 matrículas a mais do que a divisão igual. Mesmo assim, em **um de cada quatro** lançamentos, quem não fez nada foi tão bem ou melhor. E quando os três canais são iguais, decidir **atrapalha um pouco**, porque a regra corre atrás do acaso e concentra a verba onde o clique já ficou caro.

## Antes e depois, em uma linha

| | Decidir pelo contato | Decidir pela aula |
| --- | --- | --- |
| Matrículas, no meio dos mil | 31 | 55 |
| Custo médio por matrícula, com atendimento | R$ 828 | R$ 390 |
| Cabe no teto de R$ 453,98? | Não | Sim |

> [!atencao] O simulador só sabe o que escrevemos nele
>
> Ele não tem concorrente que aumenta o lance em janeiro, vídeo que cansa, professora doente nem crise. A diferença entre as regras é **mais confiável do que os números**, e só vale para mercados parecidos com este. Use a simulação para escolher como decidir, e a realidade para saber quanto deu.
