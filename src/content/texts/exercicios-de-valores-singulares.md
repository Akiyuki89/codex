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

## Um exercício feito do começo ao fim

Uma matriz que não está na lista: **ache os valores singulares de $A = \begin{pmatrix} 2 & 2 \\ -1 & 1 \end{pmatrix}$.** Eles são as raízes dos autovalores de $A^TA$.

```conta
Os semieixos do ovo
A^TA = \begin{pmatrix} 2 & -1 \\ 2 & 1 \end{pmatrix}\begin{pmatrix} 2 & 2 \\ -1 & 1 \end{pmatrix} | a transposta à esquerda: o resultado é sempre simétrico
A^TA = \begin{pmatrix} 5 & 3 \\ 3 & 5 \end{pmatrix} | linha vezes coluna: $4 + 1$, $\ 4 - 1$ e $4 + 1$
\lambda = 5 + 3 = 8 \ \text{ e } \ \lambda = 5 - 3 = 2 | nas direções $(1, 1)$ e $(1, -1)$: soma 10 e produto 16
\sigma_1 = \sqrt{8} \approx 2,83 | a raiz do maior: o esticão máximo
\sigma_2 = \sqrt{2} \approx 1,41 | a raiz do menor
\sigma_1\sigma_2 = \sqrt{16} = 4 | prova real: é o módulo do determinante, $2 \cdot 1 - 2 \cdot (-1) = 4$
```

## Fácil

**1.** Quais são os valores singulares de $\begin{pmatrix} 3 & 0 \\ 0 & -5 \end{pmatrix}$?

> [!resposta] Ver a resolução
>
> Faça $A^TA$: a diagonal se multiplica por ela mesma, e dá $9$ e $25$.
>
> Tire as raízes: $3$ e $5$. Ponha do maior para o menor: **5 e 3**.
>
> O sinal do $-5$ sumiu no quadrado. Valor singular mede esticão, e nunca é negativo.

**2.** E de $\begin{pmatrix} 0 & 2 \\ 0 & 0 \end{pmatrix}$? E os autovalores?

> [!resposta] Ver a resolução
>
> $A^TA = \begin{pmatrix} 0 & 0 \\ 2 & 0 \end{pmatrix}\begin{pmatrix} 0 & 2 \\ 0 & 0 \end{pmatrix} = \begin{pmatrix} 0 & 0 \\ 0 & 4 \end{pmatrix}$. Autovalores 4 e 0, então os valores singulares são **2 e 0**.
>
> Os autovalores de $A$ são os da diagonal, porque ela é triangular: **0 e 0**.
>
> São coisas diferentes. Ela estica $(0, 1)$ para $(2, 0)$, com tamanho 2, mas não deixa nenhuma direção no lugar com esticão.

**3.** $\sigma = 9, 4, 0$. Qual é o posto?

> [!resposta] Ver a resolução
>
> Cada valor singular é o esticão de uma direção. Os que não são zero são as direções que sobrevivem, e o posto conta isso.
>
> $9$ e $4$ não são zero, e o outro é: posto **2**.

**4.** Ache a pseudoinversa de $\begin{pmatrix} 2 & 0 \\ 0 & 0 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> A pseudoinversa desfaz o que dá para desfazer e deixa o zero como zero.
>
> O 2 se desfaz com $\frac{1}{2}$. O 0 apagou a segunda casa, e não há o que recuperar.
>
> $$
> A^+ = \begin{pmatrix} \frac{1}{2} & 0 \\ 0 & 0 \end{pmatrix}
> $$
>
> Teste: $(6, 5) \to (12, 0) \to (6, 0)$. A primeira casa voltou.

**5.** $A^TA$ tem autovalores 16 e 9. Quais são os valores singulares de $A$?

> [!resposta] Ver a resolução
>
> Por definição, $\sigma = \sqrt{\lambda}$, com $\lambda$ autovalor de $A^TA$:
>
> $\sqrt{16} = 4$ e $\sqrt{9} = 3$.

## Médio

**6.** Ache os valores singulares de $\begin{pmatrix} 3 & 0 \\ 4 & 5 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Calcule $A^TA$:
>
> $$
> \begin{pmatrix} 3 & 4 \\ 0 & 5 \end{pmatrix}\begin{pmatrix} 3 & 0 \\ 4 & 5 \end{pmatrix} = \begin{pmatrix} 25 & 20 \\ 20 & 25 \end{pmatrix}
> $$
>
> Autovalores: $25 + 20 = 45$, em $(1, 1)$, e $25 - 20 = 5$, em $(1, -1)$.
>
> Raízes: $\sigma_1 = \sqrt{45} \approx 6,71$ e $\sigma_2 = \sqrt{5} \approx 2,24$.
>
> Prova real: o produto é $\sqrt{45 \cdot 5} = \sqrt{225} = 15$, igual a $\det A = 3 \cdot 5 - 0$.

**7.** Ache $\vec{v}_1$ e $\vec{u}_1$ dessa matriz.

> [!resposta] Ver a resolução
>
> $\vec{v}_1$ é a entrada que mais estica: o autovetor de 45, com tamanho 1. Como $(1, 1)$ mede $\sqrt{2}$:
>
> $$
> \vec{v}_1 = \frac{(1, 1)}{\sqrt{2}}
> $$
>
> $\vec{u}_1$ é a direção para onde ele vai. $A(1, 1) = (3,\ 4 + 5) = (3, 9) = 3(1, 3)$.
>
> A direção $(1, 3)$ mede $\sqrt{10}$: $\vec{u}_1 = \frac{(1, 3)}{\sqrt{10}}$.
>
> Prova real do esticão: $\frac{\lVert (3, 9) \rVert}{\lVert (1, 1) \rVert} = \sqrt{\frac{90}{2}} = \sqrt{45}$.

**8.** Ache os valores singulares de $\begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix}$ de cabeça.

> [!resposta] Ver a resolução
>
> A segunda linha é o dobro da primeira: posto 1. Então só um valor singular não é zero, e $\sigma_2 = 0$.
>
> A soma dos quadrados de todas as casas é o traço de $A^TA$, que é $\sigma_1^2 + \sigma_2^2$:
>
> $$
> 1 + 4 + 4 + 16 = 25 = \sigma_1^2 + 0
> $$
>
> $\sigma_1 = 5$. Os valores singulares são **5 e 0**.

**9.** $\sigma = 8$ e $6$. Que fração da energia fica com um só?

> [!resposta] Ver a resolução
>
> A energia de cada parte é o **quadrado** do valor singular: $8^2 = 64$ e $6^2 = 36$. Total: 100.
>
> Ficando só com o primeiro: $\frac{64}{100} = 64\%$.

**10.** Ache a pseudoinversa da coluna $(1, 2, 2)$.

> [!resposta] Ver a resolução
>
> Procure a linha que, vezes a coluna, dá 1. A mais curta é a própria coluna deitada, dividida por $\vec{a} \cdot \vec{a}$.
>
> $\vec{a} \cdot \vec{a} = 1 + 4 + 4 = 9$.
>
> $$
> \vec{a}^{\,+} = \frac{1}{9}\begin{pmatrix} 1 & 2 & 2 \end{pmatrix}
> $$
>
> Prova real: $\frac{1 \cdot 1 + 2 \cdot 2 + 2 \cdot 2}{9} = \frac{9}{9} = 1$.

## Difícil

**11.** Uma foto de $1000 \times 800$ é guardada com $k = 40$. Quantos números? Que fração?

> [!resposta] Ver a resolução
>
> Cada uma das 40 partes guarda uma coluna de 1000, uma linha de 800 e um valor singular: $1000 + 800 + 1 = 1801$ números.
>
> $$
> 40 \cdot 1801 = 72.040
> $$
>
> A foto cheia tem $1000 \cdot 800 = 800.000$. A fração é $\frac{72.040}{800.000} \approx 0,09$: cerca de **9%**.

**12.** Em que figura a matriz do exercício 6 transforma o círculo de raio 1? Com que área?

> [!resposta] Ver a resolução
>
> O círculo vira uma elipse, e os semieixos são os valores singulares: $\sqrt{45} \approx 6,71$ e $\sqrt{5} \approx 2,24$.
>
> Área da elipse: $\pi$ vezes os semieixos.
>
> $$
> \pi \cdot \sqrt{45} \cdot \sqrt{5} = \pi\sqrt{225} = 15\pi \approx 47,1
> $$
>
> Prova real: o círculo tem área $\pi$, e a matriz multiplica áreas por $\lvert \det A \rvert = 15$.

**13.** Ache a solução mais curta de $x + 2y + 2z = 9$.

> [!resposta] Ver a resolução
>
> A equação é $\vec{a} \cdot \vec{x} = 9$, com $\vec{a} = (1, 2, 2)$. A solução mais curta anda na própria direção de $\vec{a}$, porque andar de lado só aumenta o tamanho.
>
> Ponha $\vec{x} = t\vec{a}$: $t(\vec{a} \cdot \vec{a}) = 9t = 9$, então $t = 1$.
>
> $$
> \vec{x} = (1, 2, 2)
> $$
>
> Prova real: $1 + 4 + 4 = 9$. O tamanho é 3, e a solução $(9, 0, 0)$, por exemplo, mede 9. É o ponto do plano mais perto da origem.

**14.** Ache a decomposição polar de $\begin{pmatrix} 1 & -1 \\ 1 & 1 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Polar é giro vezes esticão simétrico: $A = QS$.
>
> As colunas são $(1, 1)$ e $(-1, 1)$. O produto delas é $-1 + 1 = 0$, e as duas medem $\sqrt{2}$. Divida por $\sqrt{2}$, e sobra uma matriz ortogonal:
>
> $$
> A = \frac{1}{\sqrt{2}}\begin{pmatrix} 1 & -1 \\ 1 & 1 \end{pmatrix} \cdot \sqrt{2}\,I
> $$
>
> A primeira parte tem $\cos\theta = \operatorname{sen}\theta = \frac{1}{\sqrt{2}}$: giro de $45°$. A segunda amplia $\sqrt{2}$ vezes.
>
> É como a forma polar do número complexo $1 + i = \sqrt{2}\,e^{i\pi/4}$.

**15.** Quais são os valores singulares de $\begin{pmatrix} 1 & 2 \\ 2 & 1 \end{pmatrix}$? Que relação há com os autovalores?

> [!resposta] Ver a resolução
>
> Traço 2 e determinante $1 - 4 = -3$: autovalores $3$ e $-1$.
>
> Como a matriz é simétrica, $A^TA = A^2$, com autovalores $3^2 = 9$ e $(-1)^2 = 1$. As raízes são **3 e 1**.
>
> Em simétrica, os valores singulares são os **módulos** dos autovalores. O sinal menos vai para a parte do giro: ele inverte a direção $(1, -1)$.

## Muito difícil

**16.** Ache a pseudoinversa de $\begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix}$, que não tem inversa.

> [!resposta] Ver a resolução
>
> É de posto 1: $A = \vec{u}\vec{u}^{\,T}$, com $\vec{u} = (1, 2)$ e $\vec{u} \cdot \vec{u} = 5$.
>
> Com a direção de tamanho 1, $\hat{u} = \frac{\vec{u}}{\sqrt{5}}$, fica $A = 5\,\hat{u}\hat{u}^{\,T}$. Essa é a SVD, com $\sigma = 5$.
>
> Na pseudoinversa, inverta o $\sigma$: $A^+ = \frac{1}{5}\hat{u}\hat{u}^{\,T}$. Volte ao $\vec{u}$, e aparece mais um 5 embaixo:
>
> $$
> A^+ = \frac{1}{25}\begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix}
> $$
>
> Prova real. $A \cdot A = \begin{pmatrix} 5 & 10 \\ 10 & 20 \end{pmatrix} = 5A$. Então $AA^+A = \frac{1}{25}A^3 = \frac{25}{25}A = A$.

**17.** Que **giro** está mais perto de $\begin{pmatrix} 3 & 0 \\ 4 & 5 \end{pmatrix}$?

> [!resposta] Ver a resolução
>
> O giro mais perto é o $Q$ da decomposição polar. Para um giro $\begin{pmatrix} c & -s \\ s & c \end{pmatrix}$, a soma dos produtos casa a casa com $A$ é $c(a + d) + s(c_{21} - c_{12})$, e quanto maior ela, mais perto ele está.
>
> Aqui $a + d = 3 + 5 = 8$, e a diferença das casas de fora é $4 - 0 = 4$. O par $(c, s)$ de tamanho 1 que dá o maior valor aponta para $(8, 4)$, isto é, $\frac{(2, 1)}{\sqrt{5}}$:
>
> $$
> Q = \frac{1}{\sqrt{5}}\begin{pmatrix} 2 & -1 \\ 1 & 2 \end{pmatrix}
> $$
>
> O ângulo tem tangente $\frac{1}{2}$: cerca de $26,6°$.
>
> Prova real: $Q^TA = \frac{1}{\sqrt{5}}\begin{pmatrix} 10 & 5 \\ 5 & 10 \end{pmatrix}$ é simétrica e positiva, como a parte do esticão tem de ser.
>
> É assim que se encaixa um modelo 3D em uma foto.

**18.** Os pontos $(2, 2)$, $(-2, -2)$, $(1, -1)$, $(-1, 1)$ já estão centrados. Em que direção variam mais, e quanto da variação ela explica?

> [!resposta] Ver a resolução
>
> Ponha os pontos nas linhas de $X$ e calcule $X^TX$.
>
> $\sum x^2 = 4 + 4 + 1 + 1 = 10$. $\ \sum y^2 = 10$. $\ \sum xy = 4 + 4 - 1 - 1 = 6$.
>
> $$
> X^TX = \begin{pmatrix} 10 & 6 \\ 6 & 10 \end{pmatrix}
> $$
>
> Autovalores: $10 + 6 = 16$, em $(1, 1)$, e $10 - 6 = 4$, em $(1, -1)$.
>
> Os dados variam mais na direção $(1, 1)$, e ela explica $\frac{16}{16 + 4} = 80\%$ da variação.
>
> Faz sentido: $(2, 2)$ e $(-2, -2)$ estão mais longe do centro que os outros dois. Isso é a **análise de componentes principais**.

**19.** Quanto é preciso mexer em $\begin{pmatrix} 3 & 0 \\ 4 & 5 \end{pmatrix}$, no mínimo, para ela perder a inversa?

> [!resposta] Ver a resolução
>
> Perder a inversa é ter um valor singular zero. O mais barato de zerar é o menor, $\sigma_2 = \sqrt{5}$.
>
> Escreva $A = \sigma_1\vec{u}_1\vec{v}_1^{\,T} + \sigma_2\vec{u}_2\vec{v}_2^{\,T}$ e tire o segundo pedaço. Sobra uma matriz de posto 1, e o que saiu tem tamanho $\sigma_2 = \sqrt{5} \approx 2,24$.
>
> Com menos não dá: qualquer mexida $E$ menor que $\sigma_2$ estica menos do que $A$ estica no pior caso, e $(A + E)\vec{x}$ não chega a zero.
>
> O menor valor singular mede a **distância até o desastre**. O determinante, 15, não diz isso.

**20.** Para achar os valores singulares, um programa calcula $A^TA$ com 16 algarismos. $\sigma$ vai de 1 a $10^{-9}$. O que dá errado?

> [!resposta] Ver a resolução
>
> Em $A^TA$ aparecem os **quadrados**: $1^2 = 1$ e $(10^{-9})^2 = 10^{-18}$.
>
> Com 16 algarismos, o menor detalhe que se guarda ao lado de 1 é perto de $10^{-16}$. O $10^{-18}$ é cem vezes menor: some no arredondamento.
>
> O menor autovalor sai como lixo, talvez negativo, e a raiz dele não diz nada.
>
> Trabalhando em $A$ direto, o que se procura é $10^{-9}$, sete casas acima do limite. Por isso os programas sérios usam espelhos de Householder e nunca formam $A^TA$.

## Errou algum? Volte aqui

- **1, 2, 3, 12, 15 e 19:** [Decomposição em valores singulares (SVD)](/conceitos/decomposicao-em-valores-singulares)
- **5, 6, 7 e 8:** [Calcular uma SVD, passo a passo](/conceitos/calcular-uma-svd)
- **9 e 18:** [Aproximar por uma matriz mais simples](/conceitos/aproximacao-de-posto-baixo)
- **11:** [Comprimir uma imagem com SVD](/conceitos/comprimir-imagem-com-svd)
- **4, 10, 13 e 16:** [Pseudoinversa](/conceitos/pseudoinversa)
- **14 e 17:** [Decomposição polar](/conceitos/decomposicao-polar)
- **20:** [Qual decomposição usar](/conceitos/qual-decomposicao-usar)
