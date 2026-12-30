> [!definicao]
>
> O **teorema de Bayes** troca a ordem de uma probabilidade condicional:

$$
P(A \mid B) = \frac{P(B \mid A)\,P(A)}{P(B)}
$$

> [!analogia] O barulho no telhado
>
> De madrugada, um barulho no telhado. Ladrão ou gato? Um ladrão **faria** barulho com quase 100% de chance. Mas gatos passam ali toda noite, e ladrão, uma vez na vida. Você vira para o lado e dorme. Sem saber, usou Bayes: pesou o quanto o barulho combina com cada causa **e** o quanto cada causa é comum.

```figura
titulo: Bayes é escolher uma faixa e olhar só para ela
plano: -0.04 1.04 -0.14 1.08
altura: 290
eixos: nenhum
passo: Antes: 20% dos e-mails são spam.
retangulo lilas: 0 0 0.2 1
retangulo neutro: 0.2 0 0.8 1
texto lilas: 0.1 -0.08 | spam
texto neutro: 0.6 -0.08 | normal
passo: A palavra “prêmio” está em 60% dos spams e em 5% dos normais.
retangulo lilas: 0 0 0.2 1
retangulo neutro: 0.2 0 0.8 1
retangulo ambar: 0 0 0.2 0.6
retangulo ambar: 0.2 0 0.8 0.05
texto lilas: 0.1 -0.08 | spam
texto neutro: 0.6 -0.08 | normal
passo: Viu “prêmio”? Só o âmbar conta: 0,12 contra 0,04. São 75% de spam.
retangulo ambar: 0 0 0.2 0.6 | 0,12 @ 0.1 0.3
retangulo ambar: 0.2 0 0.8 0.05 | 0,04 @ 0.6 0.13
texto lilas: 0.1 -0.08 | spam
texto neutro: 0.6 -0.08 | normal
```

## O jeito fácil: imagine mil casos

**20% dos e-mails são spam. “Prêmio” aparece em 60% dos spams e em 5% dos normais. Chegou um e-mail com “prêmio”. É spam?**

### 1. Mil e-mails

200 spams e 800 normais

### 2. Com a palavra

$120$ dos spams, $40$ dos normais

### 3. Só olhe para esses

$160$ e-mails

### 4. Quantos são spam?

$\frac{120}{160} = 75\%$

## O mesmo, com a fórmula

O $P(B)$ de baixo é a [probabilidade total](/conceitos/probabilidade-total):

$$
P(A \mid B) = \frac{P(B \mid A)P(A)}{P(B \mid A)P(A) + P(B \mid \bar{A})P(\bar{A})}
$$

$$
= \frac{0{,}6 \cdot 0{,}2}{0{,}6 \cdot 0{,}2 + 0{,}05 \cdot 0{,}8} = \frac{0{,}12}{0{,}16} = 0{,}75
$$

## Os nomes das peças

| Peça | Nome | No exemplo |
| --- | --- | --- |
| $P(A)$ | priori (antes) | 20% |
| $P(B \mid A)$ | verossimilhança | 60% |
| $P(B)$ | evidência | 16% |
| $P(A \mid B)$ | posteriori (depois) | 75% |

## De onde vem

A interseção pode ser escrita de dois jeitos: $P(A)P(B \mid A) = P(B)P(A \mid B)$. Divida por $P(B)$. Acabou: Bayes é a regra do produto lida dos dois lados.

## O atalho das odds

$$
\text{odds depois} = \text{odds antes} \times \frac{P(B \mid A)}{P(B \mid \bar{A})}
$$

### 1. Odds antes

20 para 80: $\frac{1}{4}$

### 2. Força do sinal

$\frac{0{,}6}{0{,}05} = 12$

### 3. Multiplique

$\frac{1}{4} \cdot 12 = 3$: 3 para 1, ou 75%

Chegou um segundo sinal, independente? Multiplique de novo. É assim que funciona um [filtro de spam](/conceitos/filtro-de-spam-com-bayes).

> [!atencao] Esquecer a priori
>
> “O sinal aparece em 60% dos spams, então é spam com 60%.” Isso é $P(B \mid A)$, a pergunta ao contrário. Se só 1% dos e-mails fossem spam, a mesma palavra daria 10,8%.

## Treine

**1.** Fábrica A faz 60% das peças, com 2% de defeito. B faz 40%, com 5%. Uma peça veio com defeito. Chance de ser da A?

> [!resposta] Ver a resposta
>
> $\frac{0{,}012}{0{,}012 + 0{,}020} = 37{,}5\%$.

**2.** Uma moeda é normal, a outra tem duas caras. Você pega uma ao acaso e sai cara. Chance de ser a de duas caras?

> [!resposta] Ver a resposta
>
> $\frac{0{,}5 \cdot 1}{0{,}5 \cdot 1 + 0{,}5 \cdot 0{,}5} = \frac{2}{3}$.

**3.** E se sair cara duas vezes seguidas?

> [!resposta] Ver a resposta
>
> Odds: $1 \cdot 2 \cdot 2 = 4$, ou 80%.
