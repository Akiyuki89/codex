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

```conta
De onde vem o $\frac{ad}{bc}$
\text{odds com vacina} = \frac{a}{b} = \frac{30}{570} | doentes para cada não doente
\text{odds sem} = \frac{c}{d} = \frac{20}{80} | o mesmo na outra linha
OR = \frac{a/b}{c/d} = \frac{a}{b} \cdot \frac{d}{c} | dividir por fração é multiplicar pela invertida
= \frac{ad}{bc} = \frac{30 \cdot 80}{570 \cdot 20} \approx 0,21 | a multiplicação em cruz
```

```conta
Por que OR e RR se aproximam no evento raro
\frac{a}{a + b} \approx \frac{a}{b} \ \text{ se } a \text{ é pequeno} | somar poucos doentes ao total quase não muda nada
RR = \frac{1\%}{2\%} = 0,5 | riscos de 1% e 2%
OR = \frac{1/99}{2/98} = \frac{98}{198} \approx 0,495 | quase o mesmo número
```

- **1** quer dizer nenhuma diferença.
- O **RR** se lê direto: “um quarto do risco”.
- A **razão de chances** compara [odds](/conceitos/chance-e-odds). Ela aparece na [regressão logística](/conceitos/regressao-logistica-em-formulas) e em estudos que começam pelos doentes. Se o evento é raro, é quase igual ao RR.

## Diferença absoluta

$20\% - 5\% = 15$ pontos. Ou seja: a cada 100 vacinados, 15 casos evitados. Para evitar **um**, vacinam-se $\frac{1}{0{,}15} \approx 7$. Diga sempre as duas medidas: “metade do risco” pode ser de 40% para 20% ou de 2 para 1 em um milhão.

```conta
Quantos vacinar para evitar um caso
0,20 - 0,05 = 0,15 | casos evitados por pessoa vacinada
0,15 \cdot n = 1 | queremos evitar exatamente um
n = \frac{1}{0,15} \approx 6,7 \to 7 | isole o $n$ e arredonde para cima
\frac{1}{0,000002 - 0,000001} = 1\,000\,000 | se o risco cai de 2 para 1 em um milhão
```

## Seria acaso?

Se as variáveis fossem **independentes**, cada célula valeria

$$
E = \frac{\text{total da linha} \cdot \text{total da coluna}}{\text{total geral}}
$$

```conta
De onde vem o esperado
P(\text{vacina}) = \frac{600}{700} \qquad P(\text{doente}) = \frac{50}{700} | as fatias de cada total
P(\text{os dois}) = \frac{600}{700} \cdot \frac{50}{700} | independentes: multiplique
E = 700 \cdot \frac{600}{700} \cdot \frac{50}{700} | vezes o número de pessoas
= \frac{600 \cdot 50}{700} \approx 42,9 | um 700 cancela: linha vezes coluna sobre total
```

Para vacinados doentes: $\frac{600 \cdot 50}{700} \approx 42{,}9$, contra 30 observados. Se a distância é grande demais para ser sorte, quem diz é o [teste qui-quadrado](/conceitos/teste-qui-quadrado).

## Treine

**1.** Curso A: 40 aprovados de 50. Curso B: 60 de 100. Qual aprova mais?

> [!resposta] Ver a resposta
>
> A: $\frac{40}{50} = 80\%$. B: $\frac{60}{100} = 60\%$.
>
> **O curso A**, mesmo com menos aprovados no total.

**2.** O risco cai de 4% para 3%. RR e diferença?

> [!resposta] Ver a resposta
>
> $$
> RR = \frac{3}{4} = 0{,}75
> $$
>
> Diferença: $4 - 3 = 1$ ponto percentual.
>
> É preciso tratar $\frac{1}{0{,}01} = 100$ pessoas para evitar um caso.

**3.** Odds de adoecer com 20% de risco?

> [!resposta] Ver a resposta
>
> De cada 100, 20 adoecem e 80 não:
>
> $$
> \frac{20}{80} = 0{,}25
> $$
