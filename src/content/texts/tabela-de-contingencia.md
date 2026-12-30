> [!definicao]
>
> A **tabela de contingência** cruza duas variáveis qualitativas. Cada célula tem a contagem de quem está naquela linha **e** naquela coluna.

> [!analogia] A chamada com duas perguntas
>
> “Quem usa óculos, para a esquerda. Quem não usa, para a direita. Agora, quem senta na frente dá um passo à frente.” A turma se divide em **quatro** grupos. Contar cada um é montar a tabela.

```figura
titulo: As duas barras têm de ser comparadas em porcentagem
plano: -0.6 10.6 -1 11.6
altura: 270
eixos: nenhum
passo: Contagens: 30 e 20. Parece que o grupo da vacina adoeceu mais.
segmento neutro: 0 0 10 0
retangulo erro: 1.5 0 2.4 6 | 30 @ 2.7 6.8
retangulo erro: 6 0 2.4 4 | 20 @ 7.2 4.8
texto neutro: 2.7 -0.6 | vacina
texto neutro: 7.2 -0.6 | sem
passo: Eram 600 vacinados e 100 sem vacina: 5% contra 20%.
segmento neutro: 0 0 10 0
retangulo neutro: 1.5 0 2.4 10
retangulo neutro: 6 0 2.4 10
retangulo erro: 1.5 0 2.4 0.5 | 5% @ 2.7 1.3
retangulo erro: 6 0 2.4 2 | 20% @ 7.2 2.8
texto neutro: 2.7 -0.6 | vacina
texto neutro: 7.2 -0.6 | sem
```

## O exemplo

| | Doente | Não | Total |
| --- | --- | --- | --- |
| Vacina | 30 | 570 | 600 |
| Sem | 20 | 80 | 100 |
| Total | 50 | 650 | 700 |

## Passo a passo

### 1. Risco com a vacina

$\frac{30}{600} = 5\%$

### 2. Risco sem

$\frac{20}{100} = 20\%$

### 3. Divida

$\frac{5}{20} = 0{,}25$: um quarto do risco

### 4. Eficácia

$1 - 0{,}25 = 75\%$

> [!atencao] A porcentagem na direção errada
>
> “60% dos doentes estavam vacinados!” É verdade: $\frac{30}{50}$. E é o que se espera quando quase todo mundo se vacinou. A pergunta útil é a chance de adoecer **dado** que se vacinou, e não o contrário. É a [falácia do promotor](/conceitos/teorema-de-bayes) em tabela.

## Risco relativo e razão de chances

Com as células $a = 30$, $b = 570$, $c = 20$, $d = 80$:

$$
RR = \frac{a/(a+b)}{c/(c+d)} = 0{,}25 \qquad OR = \frac{ad}{bc} = \frac{2400}{11\,400} \approx 0{,}21
$$

- **1** quer dizer nenhuma diferença.
- O **RR** se lê direto: “um quarto do risco”.
- A **razão de chances** compara [odds](/conceitos/chance-e-odds). Ela aparece na [regressão logística](/conceitos/regressao-logistica-em-formulas) e em estudos que começam pelos doentes. Se o evento é raro, é quase igual ao RR.

## Diferença absoluta

$20\% - 5\% = 15$ pontos. Ou seja: a cada 100 vacinados, 15 casos evitados. Para evitar **um**, vacinam-se $\frac{1}{0{,}15} \approx 7$. Diga sempre as duas medidas: “metade do risco” pode ser de 40% para 20% ou de 2 para 1 em um milhão.

## Seria acaso?

Se as variáveis fossem **independentes**, cada célula valeria

$$
E = \frac{\text{total da linha} \cdot \text{total da coluna}}{\text{total geral}}
$$

Para vacinados doentes: $\frac{600 \cdot 50}{700} \approx 42{,}9$, contra 30 observados. Se a distância é grande demais para ser sorte, quem diz é o [teste qui-quadrado](/conceitos/teste-qui-quadrado).

## Treine

**1.** Curso A: 40 aprovados de 50. Curso B: 60 de 100. Qual aprova mais?

> [!resposta] Ver a resposta
>
> A: 80% contra 60%.

**2.** O risco cai de 4% para 3%. RR e diferença?

> [!resposta] Ver a resposta
>
> $0{,}75$ e 1 ponto percentual.

**3.** Odds de adoecer com 20% de risco?

> [!resposta] Ver a resposta
>
> $\frac{20}{80} = 0{,}25$.
