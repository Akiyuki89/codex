> [!definicao]
>
> O **código de Hamming (7, 4)** transforma 4 bits de mensagem em 7. As palavras válidas são o [núcleo](/conceitos/nucleo-de-uma-matriz), em [zeros e uns](/conceitos/espacos-com-zeros-e-uns), da matriz cujas colunas são os números de 1 a 7 em binário:

$$
H = \begin{pmatrix} 0 & 0 & 0 & 1 & 1 & 1 & 1 \\ 0 & 1 & 1 & 0 & 0 & 1 & 1 \\ 1 & 0 & 1 & 0 & 1 & 0 & 1 \end{pmatrix}
$$

> [!analogia] Soletrar ao telefone
>
> “B de bola, O de ovo.” Você gasta mais palavras para que, se uma falhar, o outro ainda entenda. Repetir tudo três vezes também serviria, e triplica a conta. Hamming descobriu um jeito de gastar menos que o dobro e ainda saber **onde** está a falha.

```figura
titulo: Três círculos, cada um com total par
plano: -4.4 4.4 -3.8 3.8
altura: igual
eixos: nenhum
passo: Os 4 bits da mensagem ficam nas interseções: 1, 0, 1, 1.
circulo verde: -1 0.7 2
circulo lilas: 1 0.7 2
circulo ambar: 0 -1.1 2
texto neutro: 0 0.1 | 1
texto neutro: 0 1.7 | 1
texto neutro: -1.3 -0.6 | 0
texto neutro: 1.3 -0.6 | 1
passo: Complete cada círculo para a soma ficar par: 0, 1, 0.
circulo verde: -1 0.7 2
circulo lilas: 1 0.7 2
circulo ambar: 0 -1.1 2
texto neutro: 0 0.1 | 1
texto neutro: 0 1.7 | 1
texto neutro: -1.3 -0.6 | 0
texto neutro: 1.3 -0.6 | 1
texto verde: -2.2 1.2 | 0
texto lilas: 2.2 1.2 | 1
texto ambar: 0 -2.4 | 0
passo: Um bit trocou (o 0 virou 1). Verde e âmbar ficaram ímpares, lilás não: só um lugar explica.
circulo erro: -1 0.7 2
circulo lilas: 1 0.7 2
circulo erro: 0 -1.1 2
texto neutro: 0 0.1 | 1
texto neutro: 0 1.7 | 1
texto erro: -1.3 -0.6 | 1
texto neutro: 1.3 -0.6 | 1
texto verde: -2.2 1.2 | 0
texto lilas: 2.2 1.2 | 1
texto ambar: 0 -2.4 | 0
```

Cada bit da mensagem está em uma combinação diferente de círculos. Por isso o padrão de círculos “quebrados” **aponta** o culpado.

## A mesma coisa com matriz

Chegou $\vec{r}$. Calcule $\vec{s} = H\vec{r}$, a **síndrome**.

- $\vec{s} = \vec{0}$: está no núcleo, é palavra válida.
- $\vec{s} \neq \vec{0}$: leia $\vec{s}$ como número binário. É a **posição** do bit errado.

**Chegou $0\,1\,1\,0\,1\,1\,1$.**

### 1. Primeira linha de H

posições 4, 5, 6, 7: $0 + 1 + 1 + 1 = 1$

### 2. Segunda

posições 2, 3, 6, 7: $1 + 1 + 1 + 1 = 0$

### 3. Terceira

posições 1, 3, 5, 7: $0 + 1 + 1 + 1 = 1$

### 4. Leia

$101$ em binário é **5**: troque o quinto bit

### 5. Corrigida

$0\,1\,1\,0\,0\,1\,1$

## Por que funciona

Se o erro foi no bit $j$, chegou $\vec{c} + \vec{e}_j$. Então

$$
H(\vec{c} + \vec{e}_j) = \underbrace{H\vec{c}}_{\vec{0}} + H\vec{e}_j = \text{coluna } j
$$

Como as colunas são os números de 1 a 7, todos **diferentes** e nenhum zero, a coluna identifica a posição. É [linearidade](/conceitos/propriedades-das-transformacoes-lineares) e mais nada: a síndrome não depende da mensagem, só do **erro**.

## Distância entre palavras

A **distância de Hamming** é em quantas posições duas palavras diferem. No código, duas palavras válidas diferem sempre em **3 ou mais**. Quem errou um bit continua mais perto da original que de qualquer outra.

| Distância mínima | Detecta | Corrige |
| --- | --- | --- |
| 2 | 1 | 0 |
| 3 | 2 | **1** |
| 5 | 4 | 2 |

Como a soma de duas palavras é outra palavra, a distância mínima é o menor número de uns de uma palavra não nula: fácil de achar.

> [!nao] Dois erros enganam
>
> Com dois bits trocados, a síndrome aponta uma terceira posição, e a “correção” piora. O código foi feito para **um**. Acrescentando mais um bit de paridade geral, ele passa a perceber que foram dois, e pede para reenviar.

> [!sim] Nada sobra
>
> $H$ tem posto 3, então o núcleo tem dimensão $7 - 3 = 4$: $16$ palavras. Cada uma “cuida” de si e das 7 a um passo: $16 \cdot 8 = 128 = 2^7$. **Todas** as sequências de 7 bits estão cobertas, sem sobreposição. Códigos assim se chamam perfeitos, e são raríssimos.

## De 1950 até o seu bolso

Richard Hamming criou o código porque o computador parava nos fins de semana a cada erro, e ele perdia o trabalho. Memórias de servidores ainda usam a ideia. O QR code usa um parente mais forte, feito com polinômios, e por isso funciona riscado ou com um logotipo no meio.

## Treine

**1.** Distância entre $10110$ e $11100$.

> [!resposta] Ver a resposta
>
> $2$.

**2.** A síndrome deu $011$. Que bit trocar?

> [!resposta] Ver a resposta
>
> O **terceiro**.

**3.** Com 4 linhas em $H$, quantas colunas cabem?

> [!resposta] Ver a resposta
>
> $15$: os números de 1 a 15. É o código (15, 11).
