> [!definicao]
>
> As duas operações **invertem a ordem** de um produto:

$$
(AB)^T = B^T A^T \qquad\qquad (AB)^{-1} = B^{-1}A^{-1}
$$

> [!analogia] Tirar a meia e o sapato
>
> De manhã: meia, depois sapato. À noite, para desfazer: **sapato** primeiro, depois a meia. Quem tenta tirar a meia antes descobre rápido que a ordem precisa ser a contrária. Desfazer é repassar o filme de trás para a frente.

```figura
titulo: Desfazer é voltar pelo mesmo caminho
plano: -0.4 10.4 -0.6 4
altura: igual
eixos: nenhum
passo: Ida: primeiro B, depois A.
retangulo neutro: 0 1.2 1.6 1.2 | x
seta verde: 1.7 1.8 4.1 1.8
texto verde: 2.9 2.4 | B
retangulo neutro: 4.2 1.2 1.6 1.2 | Bx
seta lilas: 5.9 1.8 8.3 1.8
texto lilas: 7.1 2.4 | A
retangulo neutro: 8.4 1.2 1.6 1.2 | ABx
passo: Volta: primeiro desfaz A, depois desfaz B.
retangulo ambar: 0 1.2 1.6 1.2 | x
seta verde: 4.1 1.8 1.7 1.8
texto verde: 2.9 2.4 | desfaz B
retangulo neutro: 4.2 1.2 1.6 1.2 | Bx
seta lilas: 8.3 1.8 5.9 1.8
texto lilas: 7.1 2.4 | desfaz A
retangulo neutro: 8.4 1.2 1.6 1.2 | ABx
```

## A tabela das regras

| Transposta | Inversa |
| --- | --- |
| $(A^T)^T = A$ | $(A^{-1})^{-1} = A$ |
| $(kA)^T = kA^T$ | $(kA)^{-1} = \frac{1}{k}A^{-1}$ |
| $(AB)^T = B^TA^T$ | $(AB)^{-1} = B^{-1}A^{-1}$ |
| $(A + B)^T = A^T + B^T$ | soma: **não há regra** |

E as duas convivem bem: $(A^T)^{-1} = (A^{-1})^T$. Tanto faz qual se faz primeiro.

## Conferir a da inversa

Multiplique e veja sobrar a identidade:

$$
(AB)(B^{-1}A^{-1}) = A\underbrace{(BB^{-1})}_{I}A^{-1} = AA^{-1} = I
$$

As do **meio** se encontram e somem, depois as de fora. Na ordem errada, $A^{-1}B^{-1}$, ninguém encontra o seu par.

## Conferir a da transposta, pelos tamanhos

$A$ é $2 \times 3$ e $B$ é $3 \times 5$. Então $AB$ é $2 \times 5$, e a transposta, $5 \times 2$. Agora, $B^T$ é $5 \times 3$ e $A^T$ é $3 \times 2$: só na ordem $B^TA^T$ os tamanhos **encaixam**.

Com números: $A = \begin{pmatrix} 1 & 2 \\ 0 & 1 \end{pmatrix}$ e $B = \begin{pmatrix} 3 & 0 \\ 1 & 1 \end{pmatrix}$.

$$
AB = \begin{pmatrix} 5 & 2 \\ 1 & 1 \end{pmatrix} \qquad B^TA^T = \begin{pmatrix} 5 & 1 \\ 2 & 1 \end{pmatrix}
$$

Uma é a transposta da outra. Já $A^TB^T = \begin{pmatrix} 3 & 1 \\ 6 & 3 \end{pmatrix}$, que não tem nada a ver.

> [!nao] A inversa da soma
>
> $(A + B)^{-1}$ **não é** $A^{-1} + B^{-1}$. Nem com números: $\frac{1}{2 + 2} \neq \frac{1}{2} + \frac{1}{2}$. Pior: a soma de duas inversíveis pode não ter inversa nenhuma, como $I + (-I) = 0$.

## Com três ou mais

O filme inteiro ao contrário:

$$
(ABC)^{-1} = C^{-1}B^{-1}A^{-1} \qquad (ABC)^T = C^TB^TA^T
$$

## Isolar uma letra

**Ache $X$ em $AXB = C$, com $A$ e $B$ inversíveis.**

### 1. Tire o A pela esquerda

$XB = A^{-1}C$

### 2. Tire o B pela direita

$X = A^{-1}CB^{-1}$

Cada uma sai **pelo lado em que está**. É como tirar o casaco e a camisa: de fora para dentro.

## Uma consequência que volta sempre

$A^TA$ é simétrica para qualquer $A$. Agora a prova tem uma linha:

$$
(A^TA)^T = A^T(A^T)^T = A^TA
$$

> [!sim] Truque para provar que algo é simétrico
>
> Transponha a expressão, aplique as regras, e veja se ela volta igual.

## Quando a inversa é a transposta

Existem matrizes em que $A^{-1} = A^T$. Inverter, que dava um trabalhão, vira só trocar linhas por colunas. São as [ortogonais](/conceitos/matrizes-ortogonais), que giram e espelham sem deformar.

## Treine

**1.** Simplifique $(AB)^{-1}A$.

> [!resposta] Ver a resposta
>
> $B^{-1}A^{-1}A = B^{-1}$.

**2.** $(2A)^{-1}$, se $A^{-1} = \begin{pmatrix} 4 & 0 \\ 2 & 6 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> A metade: $\begin{pmatrix} 2 & 0 \\ 1 & 3 \end{pmatrix}$.

**3.** Ache $X$ em $AX = B + X$.

> [!resposta] Ver a resposta
>
> $AX - X = B$, $(A - I)X = B$, $X = (A - I)^{-1}B$, se ela existir.
