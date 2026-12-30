> [!definicao]
>
> Se $B_1, B_2, \dots, B_n$ dividem todos os casos sem se misturar, então

$$
P(A) = P(B_1)P(A \mid B_1) + \cdots + P(B_n)P(A \mid B_n)
$$

> [!analogia] A média da escola
>
> A turma da manhã tem 70% de aprovação, e a da noite, 50%. Qual a da escola? Não é 60% de cara: depende de quantos alunos há em cada turno. Se 80% estudam de manhã, a manhã **pesa mais**: $0{,}8 \cdot 70 + 0{,}2 \cdot 50 = 66\%$.

```figura
titulo: Cada fatia contribui com a sua altura
plano: -0.06 1.06 -0.12 1.1
altura: 260
eixos: nenhum
controle: w 0 1 0.8 0.05
leitura: manhã {100*w}%, noite {100*(1-w)}%: aprovação {100*(0.7*w+0.5*(1-w))}%
retangulo neutro: 0 0 1 1
retangulo verde: 0 0 w 0.7
retangulo lilas: w 0 1-w 0.5
segmento ambar: 0 0.7*w+0.5*(1-w) 1 0.7*w+0.5*(1-w)
texto verde: 0.15 -0.07 | manhã
texto lilas: 0.85 -0.07 | noite
```

## Passo a passo

**Três fábricas fazem uma peça. A faz 50% delas, com 1% de defeito. B faz 30%, com 2%. C faz 20%, com 5%. Uma peça é sorteada: qual a chance de defeito?**

### 1. Pela fábrica A

$0{,}5 \cdot 0{,}01 = 0{,}005$

### 2. Pela B

$0{,}3 \cdot 0{,}02 = 0{,}006$

### 3. Pela C

$0{,}2 \cdot 0{,}05 = 0{,}010$

### 4. Some

$0{,}021 = 2{,}1\%$

A fábrica C faz só um quinto das peças e responde por **quase metade** dos defeitos: $\frac{0{,}010}{0{,}021} \approx 48\%$. Essa última conta já é o [teorema de Bayes](/conceitos/teorema-de-bayes).

## O caso mais usado: B ou não B

$$
P(A) = P(B)P(A \mid B) + P(\bar{B})P(A \mid \bar{B})
$$

**Duas cartas sem devolver. Chance de a segunda ser ás?**

$$
\frac{4}{52} \cdot \frac{3}{51} + \frac{48}{52} \cdot \frac{4}{51} = \frac{4}{52}
$$

A mesma da primeira! Se ninguém viu a primeira carta, a segunda é uma carta qualquer do baralho.

## Perguntar sem constranger

**Como saber quantos alunos colaram, sem ninguém se entregar?** Cada um lança uma moeda em segredo. Cara: responde a verdade. Coroa: responde “sim” de qualquer jeito. Um “sim” não acusa ninguém.

Se 60% disseram sim: $0{,}6 = 0{,}5 \cdot p + 0{,}5 \cdot 1$. Então $p = 20\%$.

> [!atencao] Média sem peso
>
> A média simples das chances só está certa quando os grupos têm o **mesmo tamanho**. Esse erro está por trás do [paradoxo de Simpson](/conceitos/paradoxo-de-simpson).

> [!sim] Confira
>
> O total tem de cair **entre** a menor e a maior chance dos grupos. Com grupos de 1%, 2% e 5%, nunca daria 6%.

## Treine

**1.** 30% dos e-mails são spam. A palavra “grátis” está em 40% dos spams e em 5% dos outros. Em quantos e-mails ela está?

> [!resposta] Ver a resposta
>
> $0{,}3 \cdot 0{,}4 + 0{,}7 \cdot 0{,}05 = 15{,}5\%$.

**2.** Urna 1: 3 brancas e 1 preta. Urna 2: 1 branca e 3 pretas. Uma moeda escolhe a urna. Chance de branca?

> [!resposta] Ver a resposta
>
> $\frac{1}{2} \cdot \frac{3}{4} + \frac{1}{2} \cdot \frac{1}{4} = \frac{1}{2}$.

**3.** Um goleiro defende 30% dos chutes no canto e 60% no meio. Se 80% vão ao canto, quantos ele defende?

> [!resposta] Ver a resposta
>
> $0{,}24 + 0{,}12 = 36\%$.
