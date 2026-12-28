> [!definicao]
>
> A **arquitetura limpa** separa a regra do mundo de fora. Na liderança, a separação útil é entre **fato, conta, decisão e documento**. Quando os quatro se misturam em uma apresentação, ninguém consegue discordar de uma parte sem discordar de tudo.

> [!analogia] O livro-caixa com os recibos
>
> Na quitanda, dona Neide anota cada compra no livro e prende o recibo com um clipe. Quando o sócio pergunta por que o tomate subiu, ela não discute de memória: vira a página, **solta o clipe** e mostra. A conversa passa a ser sobre o tomate, e não sobre quem lembra melhor.

```animacao
livro-caixa-com-recibos-rei
```

## As quatro camadas

| Camada | Pergunta | Onde mora | Muda quando |
| --- | --- | --- | --- |
| Fato | O que aconteceu? | `dados/` | A realidade muda |
| Conta | O que isso significa? | `contas/` | Achamos um jeito melhor de calcular |
| Decisão | O que vamos fazer? | Registro de decisão | Alguém decide de novo, por escrito |
| Documento | Quem precisa saber? | `modelos/` | O leitor muda |

A regra é a mesma dos sistemas: **a seta aponta para um lado só**. O documento depende da conta, e a conta depende do fato. Um fato nunca é ajustado para caber no documento.

**De onde vem um número do relato**

```fluxo
entregas.csv -> entregas.ts -> relato.ts -> relato para a diretoria
```

## A base comum

```ts contas/comum.ts
import { readFileSync } from "node:fs";

export type Faixa = [number, number];
export type Iniciativa = { nome: string; pediu: string; semanas: Faixa; perdaPorSemana: Faixa };
export type Risco = { nome: string; porAno: Faixa; prejuizo: Faixa; resposta: string; custoAno: number; sobraDoRisco: number };
export type Area = {
  aviso: string; pedidosPorMes: number;
  capacidade: { pessoas: number; semanas: number; ferias: number; plantaoEUrgencias: number; reunioes: number };
  custosDoMes: { item: string; reais: number; folga: number; prova: string }[];
  sistemas: Record<string, string[]>; iniciativas: Iniciativa[]; riscos: Risco[];
};
export const area = JSON.parse(readFileSync(new URL("../dados/area.json", import.meta.url), "utf8")) as Area;

export const meio = ([a, b]: Faixa) => (a + b) / 2;
export const reais = (n: number) => `R$ ${Math.round(n).toLocaleString("pt-BR")}`;
export const ordenar = (n: number[]) => n.toSorted((a, b) => a - b);
export const emPorcento = (n: number[], q: number) => ordenar(n)[Math.min(n.length - 1, Math.floor(q * n.length))]!;

export function sorteador(semente: number) { // sempre a mesma sequência, para a conta poder ser refeita
  let s = semente;
  const sorte = () => (s = (s * 48271) % 2147483647) / 2147483647;
  return { sorte, entre: ([a, b]: Faixa) => a + (b - a) * sorte() };
}
```

O `sorteador` devolve sempre a mesma sequência. Quando alguém da diretoria pedir para refazer a conta, o resultado precisa ser **o mesmo que foi apresentado**.

```json tsconfig.json
{
  "compilerOptions": {
    "target": "esnext",
    "module": "nodenext",
    "strict": true,
    "noEmit": true,
    "allowImportingTsExtensions": true,
    "erasableSyntaxOnly": true,
    "noUncheckedIndexedAccess": true,
    "types": ["node"]
  },
  "include": ["contas", "testes"]
}
```

## Fato, relato e opinião

Toda anotação dos primeiros trinta dias recebe uma de três etiquetas:

| Etiqueta | Exemplo | O que dá para fazer com ela |
| --- | --- | --- |
| Fato | “31 pedidos se perderam em novembro” | Calcular e decidir |
| Relato | “A cópia de segurança nunca foi aberta” | Verificar, com prazo |
| Opinião | “O sistema velho não presta” | Perguntar “o que aconteceu que te fez pensar assim?” |

Opinião não é lixo. Onze pessoas com a mesma opinião são **uma pista forte**. Ela só não pode entrar em uma conta como se tivesse sido medida.

## O registro de decisão

```text modelos/registro-de-decisao.md
DECISÃO 07: formar uma segunda pessoa no sistema de etiquetas

Data:            dia 41                 Quem decide:  liderança de tecnologia
Dá para voltar?  sim, com pouco custo   Rever em:     dia 90

O PROBLEMA
  Uma pessoa sabe cuidar das etiquetas. Ela não consegue tirar férias tranquila.

O QUE PENSAMOS EM FAZER
  A. Nada: custa zero agora e mantém o risco.
  B. Formar uma segunda pessoa: 5 semanas de trabalho, cerca de R$ 30.000.
  C. Trocar o sistema: mais de um ano, e não resolve o risco até lá.

ESCOLHA: B

POR QUÊ
  A conta do risco sozinha não paga (evita R$ 27.829 e custa R$ 30.000 por ano).
  Escolhemos mesmo assim: ninguém deve ser o único apoio de um sistema, e no futuro
  isso abre a chance de rever a consultoria de R$ 26.000 por mês.

QUEM DISCORDOU, E O MOTIVO
  Logística: as cinco semanas atrasam a tela nova. O atraso foi aceito por escrito.
```

Este modelo é primo do [registro de decisão de arquitetura](/conceitos/architecture-decision-records), com três campos que fazem diferença na liderança:

- **Dá para voltar?** Decisões [fáceis de desfazer](/conceitos/one-way-two-way-doors) podem ser tomadas em minutos. As difíceis merecem uma semana.
- **Quem discordou, e o motivo.** Escrito com respeito e com a concordância da pessoa ou da equipe. Se ela tiver razão no futuro, o caminho de volta já está anotado.
- **Rever em.** Uma decisão sem data de revisão vira costume.

Este exemplo mostra também uma decisão tomada **contra a conta**, e que diz isso. O artigo de custo e risco explica por quê.

> [!nao] Pedir dados para confirmar o que já foi decidido
>
> É a forma mais comum de usar mal um número: a decisão vem primeiro, e alguém recebe a missão de achar o gráfico. A equipe percebe. Se a decisão já está tomada por outro motivo, escreva o motivo. É mais honesto, e ninguém perde uma semana.

> [!atencao] Nem tudo cabe em um número
>
> Confiança, cansaço e medo de errar aparecem nas conversas e não no `area.json`. Os programas ajudam nas perguntas que têm conta. Nas outras, quem lidera precisa escutar, decidir e **assumir que decidiu por julgamento**, sem fantasiar isso de cálculo.
