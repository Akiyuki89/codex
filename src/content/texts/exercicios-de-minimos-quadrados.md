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

## Um exercício feito do começo ao fim

Um ajuste que não está na lista: **ache a melhor reta $y = a + bx$ pelos pontos $(0, 2)$, $(1, 3)$ e $(2, 7)$.** Não há reta que passe pelos três.

```conta
Montar e resolver as equações normais
A = \begin{pmatrix} 1 & 0 \\ 1 & 1 \\ 1 & 2 \end{pmatrix} | coluna de 1 para o $a$, coluna dos $x$ para o $b$
A^TA = \begin{pmatrix} 3 & 3 \\ 3 & 5 \end{pmatrix} | 3 pontos; soma dos $x$ é 3; soma dos quadrados é $0 + 1 + 4 = 5$
A^T\vec{b} = \begin{pmatrix} 12 \\ 17 \end{pmatrix} | soma dos $y$: $2 + 3 + 7$; soma de $x \cdot y$: $0 + 3 + 14$
3a + 3b = 12, \quad 3a + 5b = 17 | o sistema pequeno $A^TA\vec{x} = A^T\vec{b}$
2b = 5 \Rightarrow b = 2,5 | segunda menos a primeira: o $3a$ cancela
a = 4 - 2,5 = 1,5 | da primeira dividida por 3: $a + b = 4$
\text{erros: } 0,5;\ -1;\ 0,5 | pontos menos reta: $2 - 1,5$, $3 - 4$ e $7 - 6,5$; somam zero, como devem
y = 1,5 + 2,5x | a melhor reta
```

## Fácil

**1.** Três medidas do mesmo número deram 2, 4 e 9. Qual é o melhor palpite, em mínimos quadrados?

> [!resposta] Ver a resolução
>
> Procure o $x$ que deixa a soma dos quadrados dos erros a menor possível: $(x - 2)^2 + (x - 4)^2 + (x - 9)^2$.
>
> Derive e iguale a zero: $2(x - 2) + 2(x - 4) + 2(x - 9) = 0$. Divida por 2: $3x = 2 + 4 + 9$.
>
> $$
> x = \frac{15}{3} = 5
> $$
>
> É a **média**. Os erros são $-3$, $-1$ e $4$, e somam zero.

**2.** Ache a melhor solução de $x = 1$ e $3x = 5$ juntos.

> [!resposta] Ver a resolução
>
> Aqui $A$ é a coluna $(1, 3)$, e $\vec{b} = (1, 5)$. A equação normal é $A^TA\,x = A^T\vec{b}$.
>
> $A^TA = 1 + 9 = 10$. $\ A^T\vec{b} = 1 \cdot 1 + 3 \cdot 5 = 16$.
>
> $$
> x = \frac{16}{10} = 1,6
> $$
>
> A primeira pedia $x = 1$ e a segunda, $x = \frac{5}{3} \approx 1,67$. A resposta ficou perto da segunda, porque o 3 faz o erro dela pesar mais.

**3.** $A$ é $20 \times 3$. De que tamanho é o sistema $A^TA\vec{x} = A^T\vec{b}$?

> [!resposta] Ver a resolução
>
> $A^T$ é $3 \times 20$. No produto $(3 \times 20)(20 \times 3)$, os tamanhos do meio batem e sobram os de fora: $3 \times 3$.
>
> À direita, $(3 \times 20)(20 \times 1)$ dá $3 \times 1$.
>
> São 3 equações para 3 letras. Vinte equações viraram três.

**4.** Que reta **horizontal** melhor passa pelos pontos de alturas 3, 5 e 10?

> [!resposta] Ver a resolução
>
> Reta horizontal é $y = c$, uma letra só. Os três pontos pedem $c = 3$, $c = 5$ e $c = 10$.
>
> Em mínimos quadrados, o melhor número para várias medidas é a média:
>
> $$
> c = \frac{3 + 5 + 10}{3} = \frac{18}{3} = 6
> $$
>
> Erros: $-3$, $-1$ e $4$, que somam zero. A reta é $y = 6$.

**5.** No fim de um ajuste, o vetor dos erros é perpendicular a quê?

> [!resposta] Ver a resolução
>
> A equação normal é $A^TA\vec{x} = A^T\vec{b}$. Passe tudo para um lado:
>
> $$
> A^T(\vec{b} - A\vec{x}) = \vec{0}
> $$
>
> O parêntese é o vetor dos erros. Cada linha de $A^T$ é uma coluna de $A$, então o erro é perpendicular a todas as **colunas** de $A$.
>
> Se não fosse, ele ainda teria uma sombra no espaço coluna, e daria para melhorar.

## Médio

**6.** Ache a melhor reta por $(0, 1)$, $(1, 2)$ e $(2, 4)$.

> [!resposta] Ver a resolução
>
> Médias: $\bar{x} = \frac{0 + 1 + 2}{3} = 1$ e $\bar{y} = \frac{1 + 2 + 4}{3} = \frac{7}{3}$.
>
> Distâncias até a média. Em $x$: $-1, 0, 1$. Em $y$: $-\frac{4}{3}, -\frac{1}{3}, \frac{5}{3}$.
>
> A inclinação é a soma dos produtos dividida pela soma dos quadrados em $x$:
>
> $$
> b = \frac{\frac{4}{3} + 0 + \frac{5}{3}}{1 + 0 + 1} = \frac{3}{2}
> $$
>
> A reta passa pelo ponto médio: $a = \frac{7}{3} - \frac{3}{2} \cdot 1 = \frac{14 - 9}{6} = \frac{5}{6}$.
>
> $$
> y = \frac{5}{6} + \frac{3}{2}x
> $$
>
> Prova real: $3a + 3b = \frac{5}{2} + \frac{9}{2} = 7$, que é a soma dos $y$.

**7.** Com essa reta, qual é a previsão em $x = 4$? Quanto somam os três erros?

> [!resposta] Ver a resolução
>
> Troque $x$ por 4: $\frac{5}{6} + \frac{3}{2} \cdot 4 = \frac{5}{6} + 6 \approx 6,83$.
>
> Erros, ponto menos reta. Em $x = 0$: $1 - \frac{5}{6} = \frac{1}{6}$. Em $x = 1$: $2 - \frac{14}{6} = -\frac{1}{3}$. Em $x = 2$: $4 - \frac{23}{6} = \frac{1}{6}$.
>
> Soma: $\frac{1}{6} - \frac{2}{6} + \frac{1}{6} = 0$.
>
> Dá **zero** sempre que a reta tem termo $a$: o erro é perpendicular à coluna de 1, e isso é a soma dele.

**8.** Ache o melhor $y = ax$ para $(1, 2)$, $(2, 3)$, $(3, 7)$.

> [!resposta] Ver a resolução
>
> Há uma coluna só, a dos $x$: $(1, 2, 3)$. A equação normal dá $a = \frac{A^T\vec{b}}{A^TA}$.
>
> Em cima, $x$ vezes $y$: $1 \cdot 2 + 2 \cdot 3 + 3 \cdot 7 = 2 + 6 + 21 = 29$.
>
> Embaixo, $x$ ao quadrado: $1 + 4 + 9 = 14$.
>
> $$
> a = \frac{29}{14} \approx 2,07
> $$

**9.** Como ajustar $y = Ce^{kx}$ com mínimos quadrados? Use $(0, 2)$, $(1, 6)$, $(2, 18)$.

> [!resposta] Ver a resolução
>
> O $k$ está no expoente, e a conta não é linear. Tire o logaritmo dos dois lados:
>
> $$
> \ln y = \ln C + kx
> $$
>
> Chame $\ln y$ de $Y$ e $\ln C$ de $a$: $Y = a + kx$, uma **reta**, e o método de sempre serve.
>
> Os pontos $(x, Y)$ são $(0, \ln 2)$, $(1, \ln 6)$ e $(2, \ln 18)$. De um para o outro, $\ln 6 - \ln 2 = \ln 3$ e $\ln 18 - \ln 6 = \ln 3$.
>
> O aumento é sempre o mesmo, então a reta passa por todos: $k = \ln 3 \approx 1,1$ e $a = \ln 2$, ou seja, $C = 2$.
>
> Prova real: $y = 2 \cdot 3^x$ dá $2$, $6$ e $18$, sem erro nenhum.

**10.** $A = (3, 4)$ (uma coluna) e $\vec{b} = (5, 10)$. Ache $x$ sem e com regularização, $\lambda = 25$.

> [!resposta] Ver a resolução
>
> $A^TA = 3^2 + 4^2 = 25$. $\ A^T\vec{b} = 3 \cdot 5 + 4 \cdot 10 = 55$.
>
> **Sem freio:** $x = \frac{55}{25} = 2,2$.
>
> **Com freio:** some $\lambda$ ao $A^TA$:
>
> $$
> x = \frac{55}{25 + 25} = \frac{55}{50} = 1,1
> $$
>
> A regularização cobra pelo tamanho de $x$, e puxou a resposta para perto do zero. Com $\lambda = A^TA$, ela caiu exatamente à metade.

## Difícil

**11.** Ajuste $y = a + bx^2$ a $(-1, 3)$, $(0, 1)$, $(1, 3)$, $(2, 8)$.

> [!resposta] Ver a resolução
>
> É linear em $a$ e $b$: a segunda coluna é $x^2$, que vale $1, 0, 1, 4$.
>
> Somas: quatro pontos, $\sum x^2 = 6$, $\ \sum (x^2)^2 = 1 + 0 + 1 + 16 = 18$, $\ \sum y = 15$ e $\sum x^2y = 3 + 0 + 3 + 32 = 38$.
>
> $$
> 4a + 6b = 15
> $$
>
> $$
> 6a + 18b = 38
> $$
>
> Multiplique a primeira por 3 e tire a segunda: $12a - 6a = 45 - 38$, então $6a = 7$ e $a = \frac{7}{6} \approx 1,17$.
>
> Volte: $6b = 15 - \frac{14}{3} = \frac{31}{3}$, então $b = \frac{31}{18} \approx 1,72$.
>
> Prova real na segunda: $7 + 31 = 38$.

**12.** Cinco salários: 1, 2, 3, 4 e 100 mil. Que valor sai por mínimos quadrados? E somando só os módulos dos erros?

> [!resposta] Ver a resolução
>
> **Quadrados:** o melhor é a média.
>
> $$
> \frac{1 + 2 + 3 + 4 + 100}{5} = \frac{110}{5} = 22
> $$
>
> **Módulos:** o melhor é a mediana, o do meio na fila: **3**.
>
> Por que a mediana? Ande um pouco para a direita de 3: você se afasta de 1, 2 e 3 e se aproxima de 4 e de 100. São 3 perdas contra 2 ganhos, e a soma aumenta. Para a esquerda acontece o mesmo.
>
> Quatro das cinco pessoas ganham até 4 mil, e o 22 não descreve ninguém. O quadrado faz um erro grande gritar.

**13.** Ajuste $z = a + bx + cy$ a $(0, 0) \to 1$, $(1, 0) \to 3$, $(0, 1) \to 2$, $(1, 1) \to 5$.

> [!resposta] Ver a resolução
>
> Os quatro pontos são os cantos de um quadrado, e isso deixa separar os efeitos.
>
> **$b$**, o efeito de $x$: os aumentos são $3 - 1 = 2$ (com $y = 0$) e $5 - 2 = 3$ (com $y = 1$). Média: $2,5$.
>
> **$c$**, o efeito de $y$: $2 - 1 = 1$ e $5 - 3 = 2$. Média: $1,5$.
>
> **$a$**: o plano passa pela média de tudo. As médias são $\bar{z} = \frac{11}{4} = 2,75$, $\bar{x} = 0,5$ e $\bar{y} = 0,5$. Então $a = 2,75 - 1,25 - 0,75 = 0,75$.
>
> $$
> z = 0,75 + 2,5x + 1,5y
> $$
>
> Erros: $0,25$; $-0,25$; $-0,25$; $0,25$. Somam zero, no total e em cada lado do quadrado, como a equação normal pede.

**14.** Calcule a DFT de $(1, 0, 0, 0)$ e a de $(0, 1, 0, 0)$.

> [!resposta] Ver a resolução
>
> A fórmula é $X_k = \sum_n x_n(-i)^{kn}$, para 4 pontos.
>
> **$(1, 0, 0, 0)$:** só conta $n = 0$, e $(-i)^0 = 1$ para todo $k$. Resultado: $(1, 1, 1, 1)$. Um estalo tem **todas** as frequências, com a mesma força.
>
> **$(0, 1, 0, 0)$:** só conta $n = 1$, e $X_k = (-i)^k$. São $(-i)^0 = 1$, $(-i)^1 = -i$, $(-i)^2 = -1$ e $(-i)^3 = i$.
>
> Resultado: $(1, -i, -1, i)$. Todos têm tamanho 1, como antes. Atrasar o estalo só gira cada frequência.

**15.** Duas balanças deram 10 kg (erro típico de 1) e 13 kg (erro típico de 2). Qual é o melhor palpite?

> [!resposta] Ver a resolução
>
> São duas equações, $x = 10$ e $x = 13$. Divida cada uma pelo erro dela, para ficarem na mesma régua: $x = 10$ e $\frac{x}{2} = \frac{13}{2}$.
>
> Mínimos quadrados: $A = \left(1, \frac{1}{2}\right)$ e $\vec{b} = \left(10, \frac{13}{2}\right)$.
>
> $A^TA = 1 + \frac{1}{4} = 1,25$. $\ A^T\vec{b} = 10 + \frac{13}{4} = 13,25$.
>
> $$
> x = \frac{13,25}{1,25} = 10,6
> $$
>
> Os pesos são 1 e $\frac{1}{4}$: a balança boa manda mais, mas a ruim ainda conta. A média comum daria $11,5$.

## Muito difícil

**16.** Nos pontos do exercício 6, ajuste $x$ a partir de $y$. É a mesma reta?

> [!resposta] Ver a resolução
>
> Troque os papéis: agora divida pela soma dos quadrados em $y$.
>
> Soma dos produtos, a mesma do exercício 6: $\frac{4}{3} + 0 + \frac{5}{3} = 3$.
>
> Soma dos quadrados em $y$: $\frac{16}{9} + \frac{1}{9} + \frac{25}{9} = \frac{42}{9} = \frac{14}{3}$.
>
> $$
> 3 \div \frac{14}{3} = \frac{9}{14}
> $$
>
> Isso é quanto $x$ anda quando $y$ sobe 1. No gráfico de sempre, $y$ por $x$, a inclinação é o inverso: $\frac{14}{9} \approx 1,56$.
>
> A outra reta tinha $1,5$: **não** é a mesma. Uma erra menos na vertical, a outra, na horizontal. Só coincidem se os pontos estão alinhados.

**17.** $x + y = 2$ tem infinitas soluções. Qual delas a regularização escolhe, quando $\lambda \to 0$?

> [!resposta] Ver a resolução
>
> Aqui $A = (1\ \ 1)$, então $A^TA = \begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix}$ e $A^T\vec{b} = (2, 2)$. Some $\lambda$ na diagonal:
>
> $$
> \begin{pmatrix} 1+\lambda & 1 \\ 1 & 1+\lambda \end{pmatrix}\begin{pmatrix} x \\ y \end{pmatrix} = \begin{pmatrix} 2 \\ 2 \end{pmatrix}
> $$
>
> Subtraia as duas equações: $\lambda x - \lambda y = 0$. Como $\lambda \ne 0$, $x = y$.
>
> Troque na primeira: $(1 + \lambda)x + x = 2$, então $x = y = \frac{2}{2 + \lambda}$.
>
> Com $\lambda \to 0$, vai para $(1, 1)$. Entre todas as soluções de $x + y = 2$, é a **mais curta**: mede $\sqrt{2}$, e $(2, 0)$, por exemplo, mede 2.
>
> É a mesma que a pseudoinversa dá.

**18.** Como achar, com mínimos quadrados **lineares**, o círculo que melhor passa por uma nuvem de pontos? Teste em $(0, 0)$, $(2, 0)$, $(0, 2)$, $(2, 2)$.

> [!resposta] Ver a resolução
>
> Abra os quadrados de $(x - p)^2 + (y - q)^2 = r^2$ e deixe $x^2 + y^2$ sozinho:
>
> $$
> x^2 + y^2 = 2px + 2qy + (r^2 - p^2 - q^2)
> $$
>
> Dê nome: $a = 2p$, $b = 2q$ e $c = r^2 - p^2 - q^2$. Agora é $ax + by + c = x^2 + y^2$, **linear** em $a$, $b$ e $c$.
>
> **Teste.** $(0, 0)$: $c = 0$. $\ (2, 0)$: $2a = 4$, então $a = 2$. $\ (0, 2)$: $2b = 4$, então $b = 2$. $\ (2, 2)$: $4 + 4 = 8$, certo.
>
> Volte: $p = \frac{a}{2} = 1$, $q = \frac{b}{2} = 1$ e $r^2 = c + p^2 + q^2 = 2$, então $r = \sqrt{2}$.
>
> Prova real: de $(1, 1)$ a $(0, 0)$ são $\sqrt{1 + 1} = \sqrt{2}$. Escolher bem as letras tornou linear um problema curvo.

**19.** A média de 9 medidas é 20. Chega a décima, 30. Atualize sem refazer a soma. O que isso ensina?

> [!resposta] Ver a resolução
>
> A soma das 9 medidas está escondida na média: $9 \cdot 20 = 180$. Junte a décima:
>
> $$
> \frac{180 + 30}{10} = 21
> $$
>
> Agora escreva de outro jeito, separando o velho: $\frac{9 \cdot 20 + 30}{10} = \frac{10 \cdot 20 - 20 + 30}{10} = 20 + \frac{30 - 20}{10}$.
>
> Leia: **novo = velho + ganho × surpresa**. A surpresa é $30 - 20 = 10$, e o ganho é $\frac{1}{10}$.
>
> Só foi preciso guardar a média e quantas medidas houve. É a semente do **filtro de Kalman**, que guia celulares e foguetes: uma medida por vez, sem guardar o passado.

**20.** Calcule a DFT de $(0, 1, 0, -1)$ e confira que a energia se conserva.

> [!resposta] Ver a resolução
>
> Use $X_k = \sum_n x_n(-i)^{kn}$. Só contam $n = 1$ (valor 1) e $n = 3$ (valor $-1$): $X_k = (-i)^k - (-i)^{3k}$.
>
> $k = 0$: $1 - 1 = 0$.
>
> $k = 1$: $(-i) - (-i)^3 = -i - i = -2i$.
>
> $k = 2$: $(-i)^2 - (-i)^6 = -1 - (-1) = 0$.
>
> $k = 3$: $(-i)^3 - (-i)^9 = i - (-i) = 2i$.
>
> Só aparece a frequência 1 (e a gêmea dela, 3): a lista é um seno puro.
>
> **Energia.** Antes: $0^2 + 1^2 + 0^2 + (-1)^2 = 2$. Depois: soma dos tamanhos ao quadrado dividida por 4, $\frac{0 + 4 + 0 + 4}{4} = 2$. Conservou.

## Errou algum? Volte aqui

- **1, 2, 3, 5, 12, 15 e 19:** [Mínimos quadrados](/conceitos/minimos-quadrados)
- **4, 6, 7, 8, 13 e 16:** [Ajustar uma reta aos dados](/conceitos/ajustar-uma-reta-aos-dados)
- **9, 11 e 18:** [Ajustar outras curvas aos dados](/conceitos/ajustar-outras-curvas)
- **10 e 17:** [Regularização: segurar os coeficientes](/conceitos/regularizacao-de-minimos-quadrados)
- **14 e 20:** [Transformada discreta de Fourier](/conceitos/transformada-discreta-de-fourier)
