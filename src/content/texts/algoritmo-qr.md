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

O canto caiu de 2 para 0,7. O próximo é 0,2; depois 0,06. A diagonal: $6,9$; $6,99$; $6,999$.

## Por que os autovalores não mudam

$$
A_{k+1} = RQ = Q^{-1}(QR)Q = Q^{-1}A_kQ
$$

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

E os complexos? Em uma matriz real, um par complexo fica como um bloquinho $2 \times 2$ na diagonal, que não zera nunca. Lê-se o par dali.

## Treine

**1.** Se $A$ já é triangular, o que faz o algoritmo?

> [!resposta] Ver a resposta
>
> Nada de novo: a diagonal **já é** a resposta.

**2.** O traço muda de $A_1$ para $A_{50}$?

> [!resposta] Ver a resposta
>
> **Não**: os autovalores são os mesmos.

**3.** Parou em $\begin{pmatrix} 4 & 9 \\ 0,0000001 & -1 \end{pmatrix}$. Autovalores?

> [!resposta] Ver a resposta
>
> $4$ e $-1$.
