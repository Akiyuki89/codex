> [!analogia] As três balanças
>
> Você se pesa em três balanças: 70, 71 e 72 kg. Qual está certa? Provavelmente nenhuma. O melhor palpite é um número que **desagrade pouco** às três. Mínimos quadrados é essa diplomacia, feita com conta: erro grande pesa muito, erro pequeno pesa pouco.

```figura
titulo: Ache a reta que erra menos
plano: -0.4 3 -0.4 5
altura: 270
controle: b 0 3 1 0.25
leitura: inclinação {b}, soma dos quadrados {(1-7/3+b)^2+(2-7/3)^2+(4-7/3-b)^2}
curva verde: 7/3+b*(x-1)
segmento ambar: 0 1 0 7/3-b
segmento ambar: 1 2 1 7/3
segmento ambar: 2 4 2 7/3+b
ponto lilas: 0 1
ponto lilas: 1 2
ponto lilas: 2 4
```

## Fácil

**1.** Três medidas do mesmo número deram 2, 4 e 9. Qual é o melhor palpite, em mínimos quadrados?

> [!resposta] Ver a resolução
>
> A média: $\frac{15}{3} = 5$.

**2.** Ache a melhor solução de $x = 1$ e $3x = 5$ juntos.

> [!resposta] Ver a resolução
>
> $\frac{A^T\vec{b}}{A^TA} = \frac{1 \cdot 1 + 3 \cdot 5}{1 + 9} = 1,6$
>
> A segunda equação pesa mais.

**3.** $A$ é $20 \times 3$. De que tamanho é o sistema $A^TA\vec{x} = A^T\vec{b}$?

> [!resposta] Ver a resolução
>
> $3 \times 3$. Vinte equações viraram três.

**4.** Que reta **horizontal** melhor passa pelos pontos de alturas 3, 5 e 10?

> [!resposta] Ver a resolução
>
> $y = 6$, a média.

**5.** No fim de um ajuste, o vetor dos erros é perpendicular a quê?

> [!resposta] Ver a resolução
>
> A todas as **colunas** de $A$. Se não fosse, ainda daria para melhorar.

## Médio

**6.** Ache a melhor reta por $(0, 1)$, $(1, 2)$ e $(2, 4)$.

> [!resposta] Ver a resolução
>
> Médias: $\bar{x} = 1$ e $\bar{y} = \frac{7}{3}$.
>
> $b = \frac{(-1)(-\frac{4}{3}) + 0 + (1)(\frac{5}{3})}{2} = \frac{3}{2}$.
>
> $a = \frac{7}{3} - \frac{3}{2} = \frac{5}{6}$: $y = \frac{5}{6} + \frac{3}{2}x$.

**7.** Com essa reta, qual é a previsão em $x = 4$? Quanto somam os três erros?

> [!resposta] Ver a resolução
>
> $\frac{5}{6} + 6 \approx 6,83$.
>
> Erros: $\frac{1}{6}$, $-\frac{1}{3}$ e $\frac{1}{6}$. Somam **zero**, porque são perpendiculares à coluna de 1.

**8.** Ache o melhor $y = ax$ para $(1, 2)$, $(2, 3)$, $(3, 7)$.

> [!resposta] Ver a resolução
>
> $a = \frac{1 \cdot 2 + 2 \cdot 3 + 3 \cdot 7}{1 + 4 + 9} = \frac{29}{14} \approx 2,07$

**9.** Como ajustar $y = Ce^{kx}$ com mínimos quadrados? Use $(0, 2)$, $(1, 6)$, $(2, 18)$.

> [!resposta] Ver a resolução
>
> Tire logaritmo: $\ln y = \ln C + kx$, uma **reta**.
>
> Aqui cada passo triplica: $k = \ln 3$ e $C = 2$, sem erro nenhum.

**10.** $A = (3, 4)$ (uma coluna) e $\vec{b} = (5, 10)$. Ache $x$ sem e com regularização, $\lambda = 25$.

> [!resposta] Ver a resolução
>
> $A^T\vec{b} = 55$ e $A^TA = 25$: $x = 2,2$.
>
> Com $\lambda$: $\frac{55}{50} = 1,1$. O freio puxou a resposta para perto do zero.

## Difícil

**11.** Ajuste $y = a + bx^2$ a $(-1, 3)$, $(0, 1)$, $(1, 3)$, $(2, 8)$.

> [!resposta] Ver a resolução
>
> Colunas: 1 e $x^2$, que vale $1, 0, 1, 4$.
>
> $4a + 6b = 15$ e $6a + 18b = 38$.
>
> $b = \frac{31}{18} \approx 1,72$ e $a = \frac{7}{6} \approx 1,17$

**12.** Cinco salários: 1, 2, 3, 4 e 100 mil. Que valor sai por mínimos quadrados? E somando só os módulos dos erros?

> [!resposta] Ver a resolução
>
> Quadrados: a média, **22**.
>
> Módulos: a mediana, **3**.
>
> O quadrado faz um erro grande gritar. Com dados esquisitos, isso atrapalha.

**13.** Ajuste $z = a + bx + cy$ a $(0, 0) \to 1$, $(1, 0) \to 3$, $(0, 1) \to 2$, $(1, 1) \to 5$.

> [!resposta] Ver a resolução
>
> Pela simetria do quadrado, $b$ é a média dos dois aumentos em $x$: $\frac{2 + 3}{2} = 2,5$. $c$: $\frac{1 + 2}{2} = 1,5$.
>
> Passa pela média de tudo: $a = 2,75 - 1,25 - 0,75 = 0,75$.

**14.** Calcule a DFT de $(1, 0, 0, 0)$ e a de $(0, 1, 0, 0)$.

> [!resposta] Ver a resolução
>
> A primeira: $(1, 1, 1, 1)$. Um estalo tem **todas** as frequências.
>
> A segunda: $(1, -i, -1, i)$. Os mesmos tamanhos; atrasar só gira.

**15.** Duas balanças deram 10 kg (erro típico de 1) e 13 kg (erro típico de 2). Qual é o melhor palpite?

> [!resposta] Ver a resolução
>
> Divida cada equação pelo erro dela: pesos 1 e $\frac{1}{4}$.
>
> $\frac{10 + \frac{13}{4}}{1 + \frac{1}{4}} = \frac{13,25}{1,25} = 10,6$.
>
> A balança boa manda mais, mas a ruim ainda conta.

## Muito difícil

**16.** Nos pontos do exercício 6, ajuste $x$ a partir de $y$. É a mesma reta?

> [!resposta] Ver a resolução
>
> $\sum (y - \bar{y})^2 = \frac{16 + 1 + 25}{9} = \frac{14}{3}$. Inclinação de $x$ em $y$: $3 \div \frac{14}{3} = \frac{9}{14}$.
>
> Vista no mesmo gráfico: $\frac{14}{9} \approx 1,56$, contra $1,5$. **Não.**
>
> Uma erra menos na vertical, a outra, na horizontal. Só coincidem se os pontos estão alinhados.

**17.** $x + y = 2$ tem infinitas soluções. Qual delas a regularização escolhe, quando $\lambda \to 0$?

> [!resposta] Ver a resolução
>
> $\begin{pmatrix} 1+\lambda & 1 \\ 1 & 1+\lambda \end{pmatrix}\begin{pmatrix} x \\ y \end{pmatrix} = \begin{pmatrix} 2 \\ 2 \end{pmatrix}$ dá $x = y = \frac{2}{2 + \lambda}$.
>
> Vai para $(1, 1)$: a solução **mais curta**.
>
> É a mesma que a pseudoinversa dá.

**18.** Como achar, com mínimos quadrados **lineares**, o círculo que melhor passa por uma nuvem de pontos? Teste em $(0, 0)$, $(2, 0)$, $(0, 2)$, $(2, 2)$.

> [!resposta] Ver a resolução
>
> $(x - p)^2 + (y - q)^2 = r^2$ vira $x^2 + y^2 = 2px + 2qy + (r^2 - p^2 - q^2)$: linear em três letras.
>
> Os pontos dão $c = 0$, $2a = 4$ e $2b = 4$: $a = b = 2$.
>
> $p = q = 1$ e $r = \sqrt{2}$. Escolher bem as letras tornou linear um problema curvo.

**19.** A média de 9 medidas é 20. Chega a décima, 30. Atualize sem refazer a soma. O que isso ensina?

> [!resposta] Ver a resolução
>
> $\frac{9 \cdot 20 + 30}{10} = 21$, ou $20 + \frac{30 - 20}{10}$.
>
> “Novo = velho + ganho × surpresa”.
>
> É a semente do **filtro de Kalman**, que guia celulares e foguetes: uma medida por vez, sem guardar o passado.

**20.** Calcule a DFT de $(0, 1, 0, -1)$ e confira que a energia se conserva.

> [!resposta] Ver a resolução
>
> $X_0 = 0$ e $X_2 = 0$.
>
> $X_1 = 1 \cdot (-i) + (-1) \cdot (i) = -2i$ e $X_3 = 2i$.
>
> Só a frequência 1 (e a gêmea dela, 3): é um seno puro.
>
> Energia: $0 + 1 + 0 + 1 = 2$ e $\frac{4 + 4}{4} = 2$.

## Errou algum? Volte aqui

- **1, 2, 3, 5, 12, 15 e 19:** [Mínimos quadrados](/conceitos/minimos-quadrados)
- **4, 6, 7, 8, 13 e 16:** [Ajustar uma reta aos dados](/conceitos/ajustar-uma-reta-aos-dados)
- **9, 11 e 18:** [Ajustar outras curvas aos dados](/conceitos/ajustar-outras-curvas)
- **10 e 17:** [Regularização: segurar os coeficientes](/conceitos/regularizacao-de-minimos-quadrados)
- **14 e 20:** [Transformada discreta de Fourier](/conceitos/transformada-discreta-de-fourier)
