> [!definicao]
>
> Um **diagnóstico** separa sintoma de causa, com provas, antes de receitar. Ele tem duas fontes: o que as pessoas contam e o que os registros mostram. **Quando as duas discordam**, é ali que está o que você precisa aprender.

> [!analogia] O afinador de piano
>
> Ele não chega apertando cordas. Primeiro toca **todas as teclas**, uma por uma, devagar, e só escuta. Pergunta quem toca, em que sala fica, se pega sol. Só depois abre a tampa. Se apertasse a primeira corda que soou estranha, desafinaria as três ao lado.

```animacao
afinador-de-piano-rei
```

## O roteiro

```text modelos/roteiro-de-escuta.md
ROTEIRO DE ESCUTA                                     30 a 45 minutos, uma pessoa por vez

ANTES DE COMEÇAR, DIGA:
  "Estou conversando com todo mundo para entender como as coisas funcionam.
   Vou anotar os assuntos, sem o seu nome. Se algo precisar de nome, eu pergunto antes.
   Não é uma avaliação, e pode não responder o que preferir."

PERGUNTAS
  1. O que você fez na última semana? Conte o dia de ontem.
  2. O que funciona bem e eu não deveria mexer?
  3. O que te faz perder tempo toda semana?
  4. Se algo fosse quebrar no mês que vem, o que seria?
  5. O que já tentaram consertar, e por que parou?
  6. O que eu deveria ter perguntado e não perguntei?

DEPOIS
  Anoto no mesmo dia: fato (visto ou medido), relato (contado) ou opinião.
  Devolvo em até 30 dias: o que ouvi, somado, e o que vou fazer com isso.

O QUE NÃO ENTRA
  Quem falou mal de quem. Assunto de saúde ou de família. Isso não vira anotação.
```

O começo importa mais do que as perguntas. Quem não sabe o que será feito com a resposta **dá a resposta segura**. Por isso você explica o motivo, o que será anotado e o que não será, e cumpre.

A segunda pergunta, “o que funciona bem?”, é a mais esquecida. Metade do estrago de quem chega vem de mexer em algo que ninguém lembrou de defender.

A promessa do fim, devolver em trinta dias o que ouviu, é o que faz a próxima conversa ser melhor.

## A régua das entregas

Além das conversas, um arquivo registra cada mudança que foi ao ar: quando ficou pronta, quando chegou ao cliente, se deu problema e em quanto tempo foi consertada. São as quatro [medidas DORA](/conceitos/dora-metrics), em uma planilha.

```ts contas/criar-entregas.ts
// Cria o histórico INVENTADO de mudanças colocadas no ar, antes e depois dos 90 dias.
import { writeFileSync } from "node:fs";
import { sorteador } from "./comum.ts";

const { sorte, entre } = sorteador(2026);
const linhas = ["periodo,dia,time,horas_ate_o_ar,falhou,minutos_para_voltar"];
const JEITO = {
  antes: { porSemana: { pedidos: 2, logistica: 1.2, lojas: 2.5, dados: 1 }, horas: [30, 260], falha: 0.24, volta: [40, 420] },
  depois: { porSemana: { pedidos: 4, logistica: 2.4, lojas: 4.5, dados: 1.2 }, horas: [8, 110], falha: 0.15, volta: [15, 160] },
} as const;
for (const [periodo, j] of Object.entries(JEITO))
  for (let dia = 1; dia <= 90; dia++)
    for (const [time, n] of Object.entries(j.porSemana)) {
      if (dia % 7 > 4 || sorte() > n / 5) continue;
      const falhou = sorte() < j.falha;
      linhas.push([periodo, dia, time, entre([...j.horas]).toFixed(1), Number(falhou), falhou ? entre([...j.volta]).toFixed(0) : ""].join(","));
    }
writeFileSync("dados/entregas.csv", `${linhas.join("\n")}\n`);
```

Este programa **inventa** o histórico dos dois períodos e grava `dados/entregas.csv`. Rode `npm run dados` antes dos outros. Na sua empresa, ele não existe: as linhas saem da ferramenta que publica o sistema.

```ts contas/entregas.ts
import { readFileSync } from "node:fs";
import { emPorcento, sorteador } from "./comum.ts";

export type Mudanca = { periodo: string; dia: number; time: string; horas: number; falhou: boolean; volta: number };
export const ler = (texto: string): Mudanca[] => texto.trim().split("\n").slice(1).map((linha) => {
  const [periodo, dia, time, horas, falhou, volta] = linha.split(",");
  return { periodo: periodo!, dia: Number(dia), time: time!, horas: Number(horas), falhou: falhou === "1", volta: Number(volta) };
});
export function resumir(m: Mudanca[]) {
  const falhas = m.filter((x) => x.falhou);
  return {
    mudancas: m.length,
    porSemana: m.length / (90 / 7),
    horasNoMeio: emPorcento(m.map((x) => x.horas), 0.5),
    falhas: falhas.length,
    parteQueFalha: falhas.length / m.length,
    minutosParaVoltar: falhas.length ? emPorcento(falhas.map((x) => x.volta), 0.5) : 0,
  };
}
// Se os 90 dias não tivessem mudado nada, com que frequência a sorte daria uma diferença deste tamanho?
export function podeSerSorte(antes: Mudanca[], depois: Mudanca[], medida: (m: Mudanca[]) => number, vezes = 5000): number {
  const real = Math.abs(medida(depois) - medida(antes)), todas = [...antes, ...depois], { sorte } = sorteador(3);
  let iguais = 0;
  for (let v = 0; v < vezes; v++) {
    for (let i = todas.length - 1; i > 0; i--) { const j = Math.floor(sorte() * (i + 1)); [todas[i], todas[j]] = [todas[j]!, todas[i]!]; }
    if (Math.abs(medida(todas.slice(antes.length)) - medida(todas.slice(0, antes.length))) >= real) iguais++;
  }
  return iguais / vezes;
}
if (import.meta.main) {
  const todas = ler(readFileSync("dados/entregas.csv", "utf8")), linhas = [];
  for (const periodo of ["antes", "depois"]) for (const time of ["todos", "pedidos", "logistica", "lojas", "dados"]) {
    const r = resumir(todas.filter((m) => m.periodo === periodo && (time === "todos" || m.time === time)));
    linhas.push({ periodo, time, mudancas: r.mudancas, "por semana": r.porSemana.toFixed(1), "horas até o ar": Math.round(r.horasNoMeio),
      falhas: `${r.falhas} (${Math.round(r.parteQueFalha * 100)}%)`, "minutos para voltar": r.minutosParaVoltar });
  }
  console.table(linhas);
  const [antes, depois] = ["antes", "depois"].map((p) => todas.filter((m) => m.periodo === p)) as [Mudanca[], Mudanca[]];
  const chance = (medida: (m: Mudanca[]) => number) => `${(podeSerSorte(antes, depois, medida) * 100).toFixed(1).replace(".", ",")}%`;
  console.log(`Chance de a sorte sozinha dar uma diferença assim: horas até o ar ${chance((m) => resumir(m).horasNoMeio)}, parte que falha ${chance((m) => resumir(m).parteQueFalha)}`);
}
```

A função `podeSerSorte` será usada no artigo da diretoria. Por enquanto, interessa o “antes”:

| Equipe | Mudanças em 90 dias | Do pronto ao ar, no meio | Deram problema | Conserto, no meio |
| --- | --- | --- | --- | --- |
| Todas | 90 | 129 h | 17 (19%) | 203 min |
| Pedidos | 36 | 129 h | 4 (11%) | 183 min |
| Logística | 16 | 122 h | 6 (38%) | 265 min |
| Lojas | 27 | 129 h | 4 (15%) | 140 min |
| Dados | 11 | 191 h | 3 (27%) | 236 min |

São dados inventados. O jeito de ler, não:

- **129 horas** são mais de cinco dias entre “está pronto” e “está com o cliente”. O trabalho não é lento. Ele está **esperando** alguém aprovar, testar ou publicar.
- **Logística tem 38% de problemas**, em 16 mudanças. Parece péssimo, mas seis casos são pouca gente para um veredito. É um motivo para perguntar, e não para cobrar.
- Não existe coluna por pessoa. No dia em que existir, as pessoas passarão a **cuidar do número** em vez do trabalho.

## O documento

```text modelos/diagnostico.md
DIAGNÓSTICO DA ÁREA                                   duas páginas, no máximo

O QUE FUNCIONA, E VAMOS PROTEGER
  A equipe de lojas publica duas vezes por semana, com poucas falhas.

O QUE ENCONTRAMOS
  Achado                                   Prova                          Certeza
  Pedidos se perdem na integração          31 casos em um mês             medido
  Só uma pessoa conhece as etiquetas       mapa dos sistemas              medido
  Ninguém abriu uma cópia de segurança     três relatos, nenhum registro  relatado
  Os prazos mudam sem aviso                dito por 11 de 28 pessoas      opinião comum

O QUE AINDA NÃO SABEMOS
  Quanto custa por mês cada pedido perdido. Quem responde: atendimento, até o dia 40.

O QUE MUDA A PARTIR DE AMANHÃ
  Uma cópia de segurança é aberta esta semana. O resto espera a fila.

LIDO E CORRIGIDO ANTES POR: uma pessoa de cada equipe
```

Cada achado leva a sua certeza. “Medido” e “opinião comum” na mesma tabela, com nomes diferentes, dizem ao leitor em que pode se apoiar.

A última linha é um combinado: **ninguém descobre pela diretoria** que a sua equipe é um problema. Quem trabalha ali lê antes, corrige o que estiver errado e, muitas vezes, traz a causa que faltava.

> [!nao] Diagnosticar o antecessor
>
> “Quem estava aqui antes não fez nada” agrada na primeira semana e custa caro depois. A equipe trabalhou com aquela pessoa, e você não conhece as restrições que ela tinha. Escreva sobre sistemas e processos. Se algo grave apareceu, trate no lugar certo, em particular.

> [!atencao] Escutar todo mundo custa tempo
>
> Com 37 conversas de 40 minutos, mais as anotações, são cerca de quarenta horas: **uma semana inteira do primeiro mês**. Com cem pessoas, não cabe. Converse com todas as lideranças, uma amostra de cada equipe e quem pedir. E avise como escolheu, para ninguém concluir que foi deixado de fora de propósito.
