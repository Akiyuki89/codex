> [!definicao]
>
> O **algoritmo QR** repete dois passos:

$$
A_k = Q_kR_k \qquad\longrightarrow\qquad A_{k+1} = R_kQ_k
$$

As matrizes vão ficando **triangulares**, com os [autovalores](/conceitos/autovalores-e-autovetores) na diagonal.

> [!analogia] Peneirar areia e pedra
>
> Você sacode a peneira, junta de novo, sacode outra vez. Nenhum grão se perde, e a cada volta as pedras grandes vão para um lado e a areia fina para o outro. Os autovalores são os grãos: sempre os mesmos. O sacudir só os **ordena**.

```figura
titulo: O canto de baixo desaparece
plano: 0 8 0 7.6
altura: 280
eixos: xy
controle: k 0 8 0 1
leitura: passo {k}: diagonal {(7*4*12.25^k+2)/(4*12.25^k+1)} e {(2*4*12.25^k+7)/(4*12.25^k+1)}, canto {10*3.5^k/(4*12.25^k+1)}
curva ambar: (7*4*12.25^x+2)/(4*12.25^x+1)
curva lilas: (2*4*12.25^x+7)/(4*12.25^x+1)
curva erro: 5*2*3.5^x/(4*12.25^x+1)
ponto ambar: k (7*4*12.25^k+2)/(4*12.25^k+1)
ponto lilas: k (2*4*12.25^k+7)/(4*12.25^k+1)
ponto erro: k 5*2*3.5^k/(4*12.25^k+1)
```

## Um passo na mão

**$A = \begin{pmatrix} 6 & 2 \\ 2 & 3 \end{pmatrix}$, com autovalores 7 e 2.**

### 1. Primeira coluna

$(6, 2)$ mede $\sqrt{40}$

### 2. Q e R

$Q = \frac{1}{\sqrt{40}}\begin{pmatrix} 6 & -2 \\ 2 & 6 \end{pmatrix}$, $R = \frac{1}{\sqrt{40}}\begin{pmatrix} 40 & 18 \\ 0 & 14 \end{pmatrix}$

### 3. Troque a ordem

$RQ = \frac{1}{40}\begin{pmatrix} 276 & 28 \\ 28 & 84 \end{pmatrix} = \begin{pmatrix} 6,9 & 0,7 \\ 0,7 & 2,1 \end{pmatrix}$

---

```conta
De onde vêm $Q$ e $R$
\vec{q}_1 = \frac{1}{\sqrt{40}}(6, 2) | $36 + 4 = 40$: divida a coluna 1 pelo tamanho
\vec{q}_2 = \frac{1}{\sqrt{40}}(-2, 6) | a perpendicular: $6 \cdot (-2) + 2 \cdot 6 = 0$
36 + 4 = 40 \quad 12 + 6 = 18 | linha 1 de $R = Q^TA$, sem a fração: $(6, 2)$ com cada coluna de $A$
-12 + 12 = 0 \quad -4 + 18 = 14 | linha 2: $(-2, 6)$ com cada coluna. O zero tinha de aparecer
```

```conta
O produto trocado
\frac{1}{\sqrt{40}} \cdot \frac{1}{\sqrt{40}} = \frac{1}{40} | as duas frações juntas
40 \cdot 6 + 18 \cdot 2 = 276 | linha 1 de $R$ com coluna 1 de $Q$
40 \cdot (-2) + 18 \cdot 6 = 28 | linha 1 com coluna 2
0 \cdot 6 + 14 \cdot 2 = 28 | linha 2 com coluna 1
0 \cdot (-2) + 14 \cdot 6 = 84 | linha 2 com coluna 2
\frac{1}{40}\begin{pmatrix} 276 & 28 \\ 28 & 84 \end{pmatrix} = \begin{pmatrix} 6,9 & 0,7 \\ 0,7 & 2,1 \end{pmatrix} | o traço continua 9, e o canto caiu
```

O canto caiu de 2 para 0,7. O próximo é 0,2; depois 0,06. A diagonal: $6,9$; $6,99$; $6,999$.

## Por que os autovalores não mudam

$$
A_{k+1} = RQ = Q^{-1}(QR)Q = Q^{-1}A_kQ
$$

```conta
Conferir nos números
6,9 + 2,1 = 9 = 7 + 2 | o traço é a soma dos autovalores: não mudou
6,9 \cdot 2,1 - 0,7^2 = 14,49 - 0,49 | o determinante depois do passo
= 14 = 7 \cdot 2 | o produto dos autovalores: também não mudou
```

São [semelhantes](/conceitos/matrizes-semelhantes). Cada volta é uma troca de base, por um giro perfeito, que não amplia erros.

Por baixo, ele é o [método da potência](/conceitos/metodo-da-potencia) feito com **todas** as direções ao mesmo tempo, usando a QR para impedir que todas caiam na mesma correnteza.

> [!nao] Trocar a ordem é o segredo
>
> $QR$ dá $A$ de volta, e nada acontece. É $RQ$ que faz andar.

## Como os programas o deixam rápido

- **Preparar:** antes, espelhos de [Householder](/conceitos/reflexoes-de-householder) zeram quase tudo abaixo da diagonal. Cada volta fica barata.
- **Deslocar:** fazer com $A - sI$, com $s$ perto de um autovalor, e somar $s$ de volta. Converge em 2 ou 3 voltas por autovalor.
- **Dividir:** quando um canto zera, o problema se parte em dois menores.

> [!sim] O caminho é o contrário do da escola
>
> Na escola: polinômio, depois raízes. No computador, quando alguém quer as raízes de um **polinômio**, monta uma matriz com aquele polinômio característico e roda o algoritmo QR nela.

```conta
A matriz de $x^2 - 5x + 6$
C = \begin{pmatrix} 5 & -6 \\ 1 & 0 \end{pmatrix} | os coeficientes, com o sinal trocado, na linha de cima
\text{traço} = 5 \quad \det = 0 + 6 = 6 | leia o polinômio característico
\lambda^2 - 5\lambda + 6 = 0 | é o polinômio dado: as raízes são os **autovalores**, 2 e 3
```

E os complexos? Em uma matriz real, um par complexo fica como um bloquinho $2 \times 2$ na diagonal, que não zera nunca. Lê-se o par dali.

## Treine

**1.** Se $A$ já é triangular, o que faz o algoritmo?

> [!resposta] Ver a resposta
>
> Com a diagonal positiva, a QR de uma triangular é $Q = I$ e $R = A$. Então $RQ = A$.
>
> Nada de novo: a diagonal **já é** a resposta.

**2.** O traço muda de $A_1$ para $A_{50}$?

> [!resposta] Ver a resposta
>
> O traço é a soma dos autovalores, e $A_{50}$ é semelhante a $A_1$.
>
> **Não** muda: os autovalores são os mesmos.

**3.** Parou em $\begin{pmatrix} 4 & 9 \\ 0,0000001 & -1 \end{pmatrix}$. Autovalores?

> [!resposta] Ver a resposta
>
> O canto de baixo é praticamente zero: leia a diagonal.
>
> $4$ e $-1$. O erro é de cerca de $\frac{9 \cdot 0,0000001}{4 - (-1)} \approx 0,0000002$.
