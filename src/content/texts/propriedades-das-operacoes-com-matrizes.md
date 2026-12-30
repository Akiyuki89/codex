> [!definicao]
>
> O produto de matrizes é **associativo** e **distributivo**, mas em geral **não é comutativo**:

$$
(AB)C = A(BC) \qquad A(B + C) = AB + AC \qquad AB \neq BA
$$

> [!analogia] Meia e sapato
>
> Calçar a meia e depois o sapato: normal. O sapato e depois a meia: outro resultado, bem estranho. As mesmas duas ações, em ordem trocada. Matrizes são ações, e a ordem delas importa. Já somar é como pôr moedas no cofre: tanto faz qual entra primeiro.

```figura
titulo: As mesmas duas ações, em ordem trocada
plano: -3.6 4.4 -2.6 2.6
altura: igual
passo: A bandeira no começo.
poligono neutro: 0 0 2 0 2 1 0 1
ponto neutro: 2 0
passo: Girar 90° e depois espelhar no eixo y.
poligono neutro: 0 0 2 0 2 1 0 1
poligono verde: 0 0 0 2 1 2 1 0
ponto verde: 0 2
passo: Espelhar no eixo y e depois girar 90°. Parou em outro lugar.
poligono neutro: 0 0 2 0 2 1 0 1
poligono verde: 0 0 0 2 1 2 1 0
ponto verde: 0 2
poligono lilas: 0 0 0 -2 -1 -2 -1 0
ponto lilas: 0 -2
```

## A ordem importa

Com $A = \begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}$ e $B = \begin{pmatrix} 1 & 0 \\ 1 & 1 \end{pmatrix}$:

$$
AB = \begin{pmatrix} 2 & 1 \\ 1 & 1 \end{pmatrix} \qquad BA = \begin{pmatrix} 1 & 1 \\ 1 & 2 \end{pmatrix}
$$

Às vezes um dos dois **nem existe**: $(2 \times 3)(3 \times 5)$ funciona, e ao contrário, não.

Há casos felizes em que a ordem não importa: com a identidade, com potências da mesma matriz, com duas diagonais, com duas rotações do plano. Nesses, diz-se que elas **comutam**.

## O que continua valendo

| Regra | Escrita |
| --- | --- |
| reagrupar | $(AB)C = A(BC)$ |
| distribuir à esquerda | $A(B + C) = AB + AC$ |
| distribuir à direita | $(B + C)A = BA + CA$ |
| número passeia | $A(kB) = k(AB)$ |
| identidade | $AI = IA = A$ |

Distribuir **guarda o lado**. Quem estava à esquerda continua à esquerda.

> [!sim] Reagrupar pode economizar muito
>
> $A$ e $B$ são $1000 \times 1000$, e $\vec{x}$ é um vetor. $(AB)\vec{x}$ pede um bilhão de multiplicações. $A(B\vec{x})$, dois milhões. Mesmo resultado, 500 vezes menos trabalho.

## O que deixa de valer

### Produto zero

Pode ser zero sem que nenhuma seja zero:

$$
\begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix}\begin{pmatrix} 1 & -1 \\ -1 & 1 \end{pmatrix} = \begin{pmatrix} 0 & 0 \\ 0 & 0 \end{pmatrix}
$$

### Cortar dos dois lados

De $AB = AC$ **não** se conclui $B = C$. Só se pode cortar $A$ quando ela tem [inversa](/conceitos/matriz-inversa).

### Produtos notáveis

$(A + B)^2 = A^2 + AB + BA + B^2$. O famoso $2AB$ só aparece se elas comutarem.

> [!nao] O erro clássico
>
> Escrever $(A + B)(A - B) = A^2 - B^2$. O certo é $A^2 - AB + BA - B^2$, e os termos do meio **não se cancelam**.

## Potências

$A^2 = AA$, $A^3 = AAA$, e $A^0 = I$. Só para matrizes **quadradas**. Vale $A^m A^n = A^{m+n}$, porque é tudo da mesma matriz.

**Atenção:** $(AB)^2 = ABAB$, e não $A^2B^2$.

Uma curiosidade: há matrizes diferentes de zero cujo quadrado é zero. $\begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix}^2 = 0$. Entre números, isso nunca acontece. Chamam-se **nilpotentes**.

## Multiplicar dos dois lados

Em uma equação, a mesma matriz tem de entrar pelo **mesmo lado**. De $X = Y$ vem $AX = AY$, ou $XA = YA$. Nunca $AX = YA$.

## Treine

**1.** Desenvolva $(A + I)^2$.

> [!resposta] Ver a resposta
>
> $A^2 + 2A + I$. Aqui o 2 vale, porque $A$ e $I$ comutam.

**2.** $\begin{pmatrix} 2 & 0 \\ 0 & 3 \end{pmatrix}^3$.

> [!resposta] Ver a resposta
>
> $\begin{pmatrix} 8 & 0 \\ 0 & 27 \end{pmatrix}$: em diagonais, é casa a casa.

**3.** Se $AB = 0$, posso dizer que $A = 0$ ou $B = 0$?

> [!resposta] Ver a resposta
>
> **Não.** Só se uma delas tiver inversa: aí a outra é zero.
