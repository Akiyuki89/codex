> [!definicao]
>
> O **teto por aluno** é o máximo que a escola aceita gastar, somando anúncio e atendimento, para ter um aluno a mais. Ele nasce do que o aluno **deixa depois dos custos**, ao longo do tempo que costuma ficar. Não nasce do preço da mensalidade nem do que o concorrente paga.

> [!analogia] O filtro de água por assinatura
>
> A empresa instala o filtro de graça e cobra R$ 60 por mês. Desses, R$ 25 vão embora em refil e visita. Sobram R$ 35. Se a instalação custa R$ 200, ela só começa a ganhar no **sexto mês**. Quem devolve o filtro no terceiro deu prejuízo, mesmo tendo pago em dia.

```animacao
filtro-por-assinatura-turma
```

## A conta, em três passos

```ts src/dominio/aluno.ts
// Quanto um aluno deixa para a escola, e quanto dá para pagar para trazê-lo.
export type Curso = { mensalidadeCentavos: number; taxasEImpostos: number; custoPorAlunoMesCentavos: number; saidaPorMes: number; duracaoMeses: number };

export const sobraPorMes = (c: Curso) => c.mensalidadeCentavos * (1 - c.taxasEImpostos) - c.custoPorAlunoMesCentavos;

// No primeiro mês estão todos. A cada mês seguinte, uma parte sai.
export const mesesEsperados = (c: Curso) => {
  let meses = 0;
  for (let mes = 0; mes < c.duracaoMeses; mes++) meses += (1 - c.saidaPorMes) ** mes;
  return meses;
};
export const sobraPorAluno = (c: Curso) => sobraPorMes(c) * mesesEsperados(c);
export const tetoPorAluno = (c: Curso, parte: number) => sobraPorAluno(c) * parte;

// Em que mês o que o aluno deixou cobre o que se gastou com ele.
export function mesQueSePaga(c: Curso, custoPorAluno: number): number | null {
  let acumulado = 0;
  for (let mes = 0; mes < c.duracaoMeses; mes++) {
    acumulado += sobraPorMes(c) * (1 - c.saidaPorMes) ** mes;
    if (acumulado >= custoPorAluno) return mes + 1;
  }
  return null;
}
```

**Passo 1: o que sobra por mês.** De R$ 289,00, saem 10% de impostos e taxas e R$ 96,00 que só existem por causa daquele aluno, como material e parte da hora do professor. Sobram **R$ 164,10**.

**Passo 2: quantos meses ele fica.** Supomos que 8% dos alunos saem a cada mês. No primeiro mês estão todos. No segundo, 92%. No terceiro, 92% de 92%. Somando os doze meses, dá **7,90**, e não 12. Usar 12 é o erro mais caro desta página: aumentaria o teto em mais da metade.

**Passo 3: que parte vai para trazer alunos.** O aluno deixa R$ 1.297,07 no total. Aluguel, salários, luz e lucro também saem daí. A escola decide que até **35%** pode ir para aquisição. O teto é de **R$ 453,98**.

## O programa que faz as contas

```ts contas/plano.ts
import { readFileSync } from "node:fs";
import { mesesEsperados, mesQueSePaga, sobraPorAluno, sobraPorMes, tetoPorAluno } from "../src/dominio/aluno.ts";
import { custos, type Taxas } from "../src/dominio/funil.ts";

const caso = JSON.parse(readFileSync("caso.json", "utf8"));
const reais = (c: number) => `R$ ${(c / 100).toFixed(2).replace(".", ",")}`;
const { curso, turmas, parteParaTrazerAluno: parte, atendimentoPorContatoCentavos: atendimento, verbaCentavos: verba } = caso;
const teto = tetoPorAluno(curso, parte);

console.log(caso.aviso);
console.log(`Sobra por aluno no mês     ${reais(sobraPorMes(curso))}`);
console.log(`Meses esperados            ${mesesEsperados(curso).toFixed(2)}`);
console.log(`Sobra por aluno, no total  ${reais(sobraPorAluno(curso))}`);
console.log(`Teto para trazer um aluno  ${reais(teto)}, que se paga no ${mesQueSePaga(curso, teto)}º mês`);
console.log(`Alunos para pagar a turma  ${Math.ceil(turmas.custoFixoTurmaMesCentavos / sobraPorMes(curso))} de ${turmas.vagas}`);
console.log(`Verba dividida pelo teto   ${Math.ceil(verba / teto)} matrículas, para ${turmas.quantas * turmas.vagas} vagas\n`);

const linhas = [];
for (const [canal, suposto] of Object.entries(caso.suposto as Record<string, Taxas>))
  for (const [cenario, fator] of [["ruim", 0.7], ["suposto", 1], ["bom", 1.2]] as const) {
    const c = custos({ ...suposto, contato: suposto.contato * fator, matricula: suposto.matricula * fator }, atendimento);
    linhas.push({ canal, cenario, contato: reais(c.contato), matricula: reais(c.matricula), "cabe no teto": c.matricula <= teto ? "sim" : "não" });
  }
console.table(linhas);
```

```text
ESCOLA INVENTADA. Nenhum destes números vem de uma empresa real nem serve de previsão.
Sobra por aluno no mês     R$ 164,10
Meses esperados            7.90
Sobra por aluno, no total  R$ 1297,07
Teto para trazer um aluno  R$ 453,98, que se paga no 4º mês
Alunos para pagar a turma  5 de 12
Verba dividida pelo teto   40 matrículas, para 72 vagas
```

A última linha dá uma notícia desconfortável **antes** de gastar: pelo teto, a verba garante 40 matrículas, e há 72 vagas. Para encher tudo com R$ 18.000, cada uma teria de custar R$ 250. Ou a escola abre menos turmas, ou aceita começar com vagas livres, ou aumenta a verba. É uma conversa para ter agora.

## O caixa vem antes do lucro

O aluno se paga no quarto mês. Até lá, a escola gastou com o anúncio e ainda não recuperou. Com 40 matrículas no teto, são os R$ 18.000 inteiros adiantados. **Uma campanha pode ser lucrativa e, mesmo assim, deixar a conta no vermelho.**

Se o dinheiro é curto, use um teto menor, calculado pelo prazo: quanto o aluno deixa nos dois primeiros meses? Aqui, 164,10 + 150,97 = **R$ 315,07**.

> [!nao] Não conte o futuro como dinheiro na mão
>
> Uma escola nova não sabe quantos alunos saem por mês. Os 8% são um chute, e o teto muda com ele. Com 15% de saída, os meses caem para 5,7, e o teto, para cerca de R$ 328. Comece com o número **pessimista** e corrija quando a primeira turma completar três meses.

> [!atencao] Um teto só esconde diferenças
>
> Um aluno que veio de um canal pode ficar mais tempo do que o de outro. Quando houver dados, calcule o teto **por canal**, olhando as turmas que entraram juntas, como na [análise de coorte](/conceitos/analise-de-coorte). No lançamento não existe esse histórico, e fingir que existe seria pior.
