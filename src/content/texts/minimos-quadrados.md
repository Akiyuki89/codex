> [!definicao]
>
> Quando $A\vec{x} = \vec{b}$ não tem solução, os **mínimos quadrados** procuram o $\hat{x}$ que torna $\lVert \vec{b} - A\hat{x} \rVert$ o **menor possível**. Ele resolve as **equações normais**:

$$
A^TA\,\hat{x} = A^T\vec{b}
$$

> [!analogia] Cinco relógios na parede
>
> Um marca 10h02, outro 9h58, outro 10h01. Não existe uma hora que satisfaça todos. Você não desiste: escolhe a que **menos briga** com eles. É o que a ciência faz com medidas, que sempre discordam um pouco. A solução de mínimos quadrados, neste caso, é a **média**.

```figura
titulo: b está fora do plano das colunas
plano: -3.8 4 -2.4 3.6
altura: igual
eixos: nenhum
passo: O plano é tudo o que A alcança. O alvo b está fora dele.
superficie3 verde: u v 0.15*u+0.1*v -2.3 2.3 -2.3 2.3
seta3 lilas: 0 0 0 0.6 1.3 2.2
passo: O ponto alcançável mais perto é a projeção.
superficie3 verde: u v 0.15*u+0.1*v -2.3 2.3 -2.3 2.3
seta3 lilas: 0 0 0 0.6 1.3 2.2
tracejado3 neutro: 0.6 1.3 2.2 0.8877 1.4918 0.2823
seta3 ambar: 0 0 0 0.8877 1.4918 0.2823
```

## De onde vêm as equações

O melhor $A\hat{x}$ é a [projeção](/conceitos/projecao-ortogonal) de $\vec{b}$ no espaço coluna. O erro $\vec{r} = \vec{b} - A\hat{x}$ é perpendicular a **cada** coluna:

$$
A^T(\vec{b} - A\hat{x}) = \vec{0}
$$

Abra o parêntese e pronto. Não foi preciso derivar nada.

```conta
Da perpendicular às equações normais
\vec{a}_1 \cdot \vec{r} = 0 \quad \vec{a}_2 \cdot \vec{r} = 0 | o erro é perpendicular a cada coluna de $A$
A^T\vec{r} = \vec{0} | as colunas de $A$ são as **linhas** de $A^T$: é a mesma frase
A^T\vec{b} - A^TA\hat{x} = \vec{0} | troque $\vec{r}$ por $\vec{b} - A\hat{x}$ e distribua
A^TA\hat{x} = A^T\vec{b} | passe para o outro lado
```

## Passo a passo

**$x = 1$, $y = 2$, $x + y = 6$.** Três medidas que se contradizem.

### 1. A e b

$A = \begin{pmatrix} 1 & 0 \\ 0 & 1 \\ 1 & 1 \end{pmatrix}$, $\vec{b} = \begin{pmatrix} 1 \\ 2 \\ 6 \end{pmatrix}$

### 2. AᵀA

$\begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$

### 3. Aᵀb

$(7, 8)$

### 4. Resolva

$2x + y = 7$, $x + 2y = 8$: $x = 2$, $y = 3$

---

```conta
As contas das etapas 2 e 3
1 + 0 + 1 = 2 \quad 0 + 0 + 1 = 1 | coluna 1 com ela mesma, e coluna 1 com a 2
0 + 1 + 1 = 2 | coluna 2 com ela mesma: $A^TA$ está pronta
1 \cdot 1 + 0 \cdot 2 + 1 \cdot 6 = 7 | coluna 1 com $\vec{b}$
0 \cdot 1 + 1 \cdot 2 + 1 \cdot 6 = 8 | coluna 2 com $\vec{b}$
```

```conta
Escalonar o sistema
\left(\begin{array}{rr|r} 2 & 1 & 7 \\ 1 & 2 & 8 \end{array}\right) | $2x + y = 7$ e $x + 2y = 8$
\left(\begin{array}{rr|r} 1 & 2 & 8 \\ 2 & 1 & 7 \end{array}\right) | troque as linhas, para começar com 1
\left(\begin{array}{rr|r} 1 & 2 & 8 \\ 0 & -3 & -9 \end{array}\right) | $L_2 \to L_2 - 2L_1$
y = 3 | $-3y = -9$
x = 8 - 2 \cdot 3 = 2 | suba para a primeira linha
```

O resultado prevê $2$, $3$ e $5$. Os erros são $-1$, $-1$ e $1$: a discordância foi **repartida**. E o erro é perpendicular às colunas: $-1 + 1 = 0$ ✓.

```conta
Comparar com outros palpites
(1 - 2)^2 + (2 - 3)^2 + (6 - 5)^2 = 3 | a solução $x = 2$, $y = 3$
0^2 + 0^2 + (6 - 3)^2 = 9 | acreditar só nas duas primeiras: $x = 1$, $y = 2$
(1 - 2)^2 + (2 - 4)^2 + (6 - 6)^2 = 5 | acertar a terceira, com $x = 2$ e $y = 4$
3 < 5 < 9 | nenhum outro palpite baixa de 3
```

## Por que ao quadrado?

- Erros para mais e para menos não se cancelam.
- Um erro de 2 pesa 4 vezes um erro de 1: preferem-se muitos pequenos a um grande.
- A conta vira **linear**, com solução exata. Com valor absoluto, não haveria fórmula.

Há um preço: um valor absurdo **puxa** muito. Veja [normas](/conceitos/normas-de-vetores).

## Quando a resposta é única

Se as colunas de $A$ são **independentes**, $A^TA$ tem inversa, e a solução é uma só. Se não, há infinitas igualmente boas, e a [pseudoinversa](/conceitos/pseudoinversa) escolhe a menor.

```conta
Por que $A^TA$ tem inversa
A^TA\vec{x} = \vec{0} | procure algo no núcleo dela
\vec{x}^{\,T}A^TA\vec{x} = 0 | multiplique por $\vec{x}^{\,T}$
\lVert A\vec{x} \rVert^2 = 0 \;\Rightarrow\; A\vec{x} = \vec{0} | é um tamanho ao quadrado: só o zero mede zero
\vec{x} = \vec{0} | colunas independentes: só a mistura nula dá zero
```

> [!nao] Não multiplique por A inversa
>
> $A$ é $3 \times 2$: não é quadrada, não tem inversa. Quem tem é $A^TA$. E não simplifique $(A^TA)^{-1}$ como $A^{-1}(A^T)^{-1}$, porque essas duas não existem.

## No computador, QR

Com $A = QR$, as equações normais viram $R\hat{x} = Q^T\vec{b}$. Dá no mesmo, com menos erro. Montar $A^TA$ **eleva ao quadrado** a [sensibilidade](/conceitos/numero-de-condicao) do problema: se a original perdia 5 algarismos, ela perde 10.

```conta
Como elas viram isso
(QR)^TQR\hat{x} = (QR)^T\vec{b} | troque $A$ por $QR$ nas equações normais
R^TQ^TQR\hat{x} = R^TQ^T\vec{b} | transpor inverte a ordem
R^TR\hat{x} = R^TQ^T\vec{b} | $Q^TQ = I$
R\hat{x} = Q^T\vec{b} | $R^T$ tem inversa: tire dos dois lados
```

> [!sim] Pesos
>
> Confia mais em uma medida? Dê peso a ela: $A^TWA\hat{x} = A^TW\vec{b}$, com $W$ diagonal. Peso 4 equivale a ter feito aquela medida quatro vezes.

## Onde está

O GPS recebe mais satélites do que precisa e resolve por mínimos quadrados. Gauss usou o método aos 24 anos para achar o asteroide Ceres, que tinha sumido atrás do Sol. E toda [reta de tendência](/conceitos/ajustar-uma-reta-aos-dados) de uma planilha é isto.

## Treine

**1.** Mínimos quadrados de $x = 3$, $x = 5$, $x = 10$.

> [!resposta] Ver a resposta
>
> $A$ é uma coluna de três números 1, e $\vec{b} = (3, 5, 10)$.
>
> $A^TA = 1 + 1 + 1 = 3$ e $A^T\vec{b} = 3 + 5 + 10 = 18$.
>
> $3x = 18$: $x = 6$, a **média**.

**2.** O erro ficou $\vec{0}$. O que isso diz?

> [!resposta] Ver a resposta
>
> $\vec{b} - A\hat{x} = \vec{0}$ é o mesmo que $A\hat{x} = \vec{b}$.
>
> O sistema **tinha** solução exata, e $\vec{b}$ estava no espaço coluna.

**3.** $A$ é $50 \times 4$. Tamanho de $A^TA$?

> [!resposta] Ver a resposta
>
> $A^T$ é $4 \times 50$ e $A$ é $50 \times 4$: os 50 do meio se encontram.
>
> Sobra $4 \times 4$: o sistema a resolver é pequeno.
