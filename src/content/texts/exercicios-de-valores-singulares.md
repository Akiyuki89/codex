> [!analogia] O círculo que vira ovo
>
> Toda matriz, por mais feia, faz três coisas: **gira**, **estica** nos eixos e **gira** de novo. Um círculo entra e um ovo sai. O comprimento e a largura do ovo são os valores singulares. Se um deles é quase zero, o ovo é quase um palito, e dá para guardar só o comprimento.

```figura
titulo: O círculo vira elipse
plano: -7 7 -7 7
altura: igual
controle: g 0 1 1 0.1
leitura: {g} do caminho
parametrica neutro: cos(t) sen(t) 0 2*pi
parametrica verde: (1+2*g)*cos(t) 4*g*cos(t)+(1+4*g)*sen(t) 0 2*pi
```

## Fácil

**1.** Quais são os valores singulares de $\begin{pmatrix} 3 & 0 \\ 0 & -5 \end{pmatrix}$?

> [!resposta] Ver a resolução
>
> $5$ e $3$: sempre positivos, do maior para o menor.

**2.** E de $\begin{pmatrix} 0 & 2 \\ 0 & 0 \end{pmatrix}$? E os autovalores?

> [!resposta] Ver a resolução
>
> Valores singulares 2 e 0.
>
> Autovalores: 0 e 0. São coisas diferentes!

**3.** $\sigma = 9, 4, 0$. Qual é o posto?

> [!resposta] Ver a resolução
>
> Dois diferentes de zero: **2**.

**4.** Ache a pseudoinversa de $\begin{pmatrix} 2 & 0 \\ 0 & 0 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Inverta o que dá e deixe o zero: $\begin{pmatrix} \frac{1}{2} & 0 \\ 0 & 0 \end{pmatrix}$.

**5.** $A^TA$ tem autovalores 16 e 9. Quais são os valores singulares de $A$?

> [!resposta] Ver a resolução
>
> As raízes: 4 e 3.

## Médio

**6.** Ache os valores singulares de $\begin{pmatrix} 3 & 0 \\ 4 & 5 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> $A^TA = \begin{pmatrix} 25 & 20 \\ 20 & 25 \end{pmatrix}$, com autovalores 45 e 5.
>
> $\sqrt{45} \approx 6,71$ e $\sqrt{5} \approx 2,24$.
>
> O produto é $\sqrt{225} = 15 = \det A$.

**7.** Ache $\vec{v}_1$ e $\vec{u}_1$ dessa matriz.

> [!resposta] Ver a resolução
>
> $\vec{v}_1 = \frac{(1, 1)}{\sqrt{2}}$, o autovetor de 45.
>
> $A(1, 1) = (3, 9)$, que com tamanho 1 é $\vec{u}_1 = \frac{(1, 3)}{\sqrt{10}}$.

**8.** Ache os valores singulares de $\begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix}$ de cabeça.

> [!resposta] Ver a resolução
>
> Posto 1: o segundo é 0.
>
> A soma dos quadrados das casas é $1 + 4 + 4 + 16 = 25$, então o primeiro é **5**.

**9.** $\sigma = 8$ e $6$. Que fração da energia fica com um só?

> [!resposta] Ver a resolução
>
> $\frac{64}{64 + 36} = 64\%$.

**10.** Ache a pseudoinversa da coluna $(1, 2, 2)$.

> [!resposta] Ver a resolução
>
> $\frac{\vec{a}^{\,T}}{\vec{a} \cdot \vec{a}} = \frac{1}{9}\begin{pmatrix} 1 & 2 & 2 \end{pmatrix}$. Vezes a coluna, dá 1.

## Difícil

**11.** Uma foto de $1000 \times 800$ é guardada com $k = 40$. Quantos números? Que fração?

> [!resposta] Ver a resolução
>
> $40 \cdot (1000 + 800 + 1) = 72.040$.
>
> De 800.000: cerca de **9%**.

**12.** Em que figura a matriz do exercício 6 transforma o círculo de raio 1? Com que área?

> [!resposta] Ver a resolução
>
> Elipse com semieixos $\sqrt{45}$ e $\sqrt{5}$.
>
> Área: $\pi\sqrt{225} = 15\pi$, que é $\lvert \det A \rvert$ vezes a do círculo.

**13.** Ache a solução mais curta de $x + 2y + 2z = 9$.

> [!resposta] Ver a resolução
>
> Pseudoinversa da linha: $\frac{9}{9}(1, 2, 2) = (1, 2, 2)$.
>
> É o ponto do plano mais perto da origem.

**14.** Ache a decomposição polar de $\begin{pmatrix} 1 & -1 \\ 1 & 1 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> As colunas são perpendiculares, de tamanho $\sqrt{2}$.
>
> Giro de $45°$ vezes $\sqrt{2}\,I$. É “gira e amplia”, como a forma polar de um número complexo.

**15.** Quais são os valores singulares de $\begin{pmatrix} 1 & 2 \\ 2 & 1 \end{pmatrix}$? Que relação há com os autovalores?

> [!resposta] Ver a resolução
>
> Autovalores 3 e $-1$.
>
> Em simétrica, os valores singulares são os **módulos** deles: 3 e 1. O sinal vai para o giro.

## Muito difícil

**16.** Ache a pseudoinversa de $\begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix}$, que não tem inversa.

> [!resposta] Ver a resolução
>
> $A = \vec{u}\vec{u}^{\,T}$, com $\vec{u} = (1, 2)$. Na SVD, $\sigma = 5$ e a direção é $\frac{\vec{u}}{\sqrt{5}}$.
>
> $A^+ = \frac{1}{5} \cdot \frac{\vec{u}\vec{u}^{\,T}}{5} = \frac{1}{25}\begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix}$.
>
> Confira: $AA^+A = A$.

**17.** Que **giro** está mais perto de $\begin{pmatrix} 3 & 0 \\ 4 & 5 \end{pmatrix}$?

> [!resposta] Ver a resolução
>
> É o $Q$ da decomposição polar. Em $2 \times 2$, ele aponta na direção $(a + d,\ c - b) = (8, 4)$.
>
> $Q = \frac{1}{\sqrt{5}}\begin{pmatrix} 2 & -1 \\ 1 & 2 \end{pmatrix}$: cerca de $26,6°$.
>
> Confira: $Q^TA = \frac{1}{\sqrt{5}}\begin{pmatrix} 10 & 5 \\ 5 & 10 \end{pmatrix}$, simétrica positiva. É assim que se encaixa um modelo 3D em uma foto.

**18.** Os pontos $(2, 2)$, $(-2, -2)$, $(1, -1)$, $(-1, 1)$ já estão centrados. Em que direção variam mais, e quanto da variação ela explica?

> [!resposta] Ver a resolução
>
> $X^TX = \begin{pmatrix} 10 & 6 \\ 6 & 10 \end{pmatrix}$: autovalores 16, em $(1, 1)$, e 4, em $(1, -1)$.
>
> $\frac{16}{20} = 80\%$ na direção $(1, 1)$.
>
> Isso é a **análise de componentes principais**: a SVD dos dados.

**19.** Quanto é preciso mexer em $\begin{pmatrix} 3 & 0 \\ 4 & 5 \end{pmatrix}$, no mínimo, para ela perder a inversa?

> [!resposta] Ver a resolução
>
> Tire o pedaço $\sigma_2\vec{u}_2\vec{v}_2^{\,T}$: o posto cai para 1. O tamanho do que saiu é $\sigma_2 = \sqrt{5} \approx 2,24$.
>
> Com menos não dá: a melhor matriz de posto 1 é essa.
>
> O menor valor singular mede a **distância até o desastre**. O determinante, 15, não diz isso.

**20.** Para achar os valores singulares, um programa calcula $A^TA$ com 16 algarismos. $\sigma$ vai de 1 a $10^{-9}$. O que dá errado?

> [!resposta] Ver a resolução
>
> Em $A^TA$ os autovalores são os **quadrados**: 1 e $10^{-18}$.
>
> Com 16 algarismos, $10^{-18}$ se perde no arredondamento, e o menor sai como lixo.
>
> Os programas sérios trabalham em $A$ direto, com espelhos de Householder, e nunca formam $A^TA$.

## Errou algum? Volte aqui

- **1, 2, 3, 12, 15 e 19:** [Decomposição em valores singulares (SVD)](/conceitos/decomposicao-em-valores-singulares)
- **5, 6, 7 e 8:** [Calcular uma SVD, passo a passo](/conceitos/calcular-uma-svd)
- **9 e 18:** [Aproximar por uma matriz mais simples](/conceitos/aproximacao-de-posto-baixo)
- **11:** [Comprimir uma imagem com SVD](/conceitos/comprimir-imagem-com-svd)
- **4, 10, 13 e 16:** [Pseudoinversa](/conceitos/pseudoinversa)
- **14 e 17:** [Decomposição polar](/conceitos/decomposicao-polar)
- **20:** [Qual decomposição usar](/conceitos/qual-decomposicao-usar)
