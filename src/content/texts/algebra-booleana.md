> [!definicao]
>
> Na **álgebra booleana** só existem **0** e **1**. O “e” é o produto $A \cdot B$, o “ou” é a soma $A + B$, e o “não” é a barra $\overline{A}$. A única novidade: $1 + 1 = 1$.

> [!analogia] Torneiras
>
> Uma torneira **depois** da outra no mesmo cano: a água só passa se as duas estiverem abertas. Isso é multiplicar: um 0 zera tudo. Dois canos **lado a lado**, cada um com a sua: basta uma aberta. Isso é somar. E se as duas estiverem abertas? Sai água. Não sai “água 2”. Por isso $1 + 1 = 1$.

```figura
titulo: Em fila é “e”, lado a lado é “ou”
plano: 0 10 0 6
altura: 260
eixos: nenhum
segmento neutro: 0.6 4.6 2.2 4.6
retangulo verde: 2.2 4.1 1.6 1 | A
segmento neutro: 3.8 4.6 5.4 4.6
retangulo verde: 5.4 4.1 1.6 1 | B
segmento neutro: 7 4.6 7.9 4.6
texto verde: 8.9 4.6 | A · B
segmento neutro: 0.6 1.6 2 1.6
segmento neutro: 2 0.7 2 2.5
segmento neutro: 2 2.5 3.8 2.5
segmento neutro: 2 0.7 3.8 0.7
retangulo ambar: 3.8 2 1.6 1 | A
retangulo ambar: 3.8 0.2 1.6 1 | B
segmento neutro: 5.4 2.5 7 2.5
segmento neutro: 5.4 0.7 7 0.7
segmento neutro: 7 0.7 7 2.5
segmento neutro: 7 1.6 7.9 1.6
texto ambar: 8.9 1.6 | A + B
```

## As leis

| Lei | Conta |
| --- | --- |
| Neutro | $A + 0 = A$ e $A \cdot 1 = A$ |
| Dominar | $A + 1 = 1$ e $A \cdot 0 = 0$ |
| Repetir | $A + A = A$ e $A \cdot A = A$ |
| Complemento | $A + \overline{A} = 1$ e $A \cdot \overline{A} = 0$ |
| Absorção | $A + AB = A$ |
| De Morgan | $\overline{A + B} = \overline{A} \cdot \overline{B}$ |

> [!atencao] Aqui não se cancela
>
> De $A + B = A + C$ **não** sai $B = C$. Com $A = 1$, os dois lados dão 1, seja lá o que for $B$ e $C$.

## Simplificar

**$AB + A\overline{B}$**

### 1. Ponha em evidência

$A(B + \overline{B})$

### 2. Use o complemento

$A \cdot 1 = A$

“É sócio e é dia útil, ou é sócio e não é dia útil.” Então basta ser sócio.

**$A + \overline{A}B$**

### 1. Distribua o “ou”

$(A + \overline{A})(A + B)$

### 2. O primeiro parêntese é 1

$A + B$

## As leis gêmeas

Olhe a tabela: cada linha tem duas contas. Troque $+$ por $\cdot$ e 0 por 1, e uma vira a outra. Provou uma, ganhou a outra de graça. Isso se chama **dualidade**.

> [!sim] Para que simplificar
>
> Cada $\cdot$, $+$ e barra é uma [porta](/conceitos/portas-logicas) dentro de um chip. De cinco portas para uma, o circuito fica menor, mais frio e mais barato. Um processador repete isso bilhões de vezes.

## Treine

**1.** Quanto é $1 + 1 + 0$?

> [!resposta] Ver a resposta
>
> **1**

**2.** Simplifique $A(A + B)$.

> [!resposta] Ver a resposta
>
> $AA + AB = A + AB = A$

**3.** Simplifique $\overline{\overline{A} + \overline{B}}$.

> [!resposta] Ver a resposta
>
> De Morgan: $A \cdot B$.
