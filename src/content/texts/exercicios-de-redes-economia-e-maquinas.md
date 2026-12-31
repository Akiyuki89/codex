> [!analogia] O país dentro da planilha
>
> Para fazer pão é preciso energia; para fazer energia, aço; para fazer aço, energia de novo. Tudo depende de tudo. Parece um nó sem ponta, mas é um **sistema linear**: escreva quanto cada um gasta dos outros e resolva de uma vez. O nó se desfaz em uma conta.

```figura
titulo: O braço de dois ossos
plano: -5.4 5.4 -3 5.4
altura: igual
controle: a 0 180 60 10
leitura: ombro a {a}°, cotovelo a −40°
circulo neutro: 0 0 5
segmento verde: 0 0 3*cos(a*pi/180) 3*sen(a*pi/180)
segmento ambar: 3*cos(a*pi/180) 3*sen(a*pi/180) 3*cos(a*pi/180)+2*cos((a-40)*pi/180) 3*sen(a*pi/180)+2*sen((a-40)*pi/180)
ponto verde: 3*cos(a*pi/180) 3*sen(a*pi/180)
ponto lilas: 3*cos(a*pi/180)+2*cos((a-40)*pi/180) 3*sen(a*pi/180)+2*sen((a-40)*pi/180)
```

## Fácil

**1.** Escreva a laplaciana de um triângulo.

> [!resposta] Ver a resolução
>
> Cada ponto tem 2 vizinhos: $\begin{pmatrix} 2 & -1 & -1 \\ -1 & 2 & -1 \\ -1 & -1 & 2 \end{pmatrix}$

**2.** Quanto soma cada linha de uma laplaciana?

> [!resposta] Ver a resolução
>
> **Zero**: o grau menos um para cada vizinho.

**3.** Um braço de robô tem ossos de 5 e 3. Até onde alcança? E o ponto mais perto do ombro?

> [!resposta] Ver a resolução
>
> Esticado: $5 + 3 = 8$. Dobrado: $5 - 3 = 2$.

**4.** Um setor gasta metade do que produz com ele mesmo e precisa entregar 10. Quanto produz?

> [!resposta] Ver a resolução
>
> $x = 0,5x + 10$: **20**.

**5.** Em um problema linear, em que lugar da região está o máximo?

> [!resposta] Ver a resolução
>
> Em um **canto** (às vezes, em um lado inteiro entre dois cantos).

## Médio

**6.** Dois setores: $A = \begin{pmatrix} 0,2 & 0,3 \\ 0,4 & 0,1 \end{pmatrix}$ e demanda $(6, 12)$. Ache a produção.

> [!resposta] Ver a resolução
>
> $(I - A)\vec{x} = \vec{d}$: $0,8x - 0,3y = 6$ e $-0,4x + 0,9y = 12$.
>
> $x = 15$ e $y = 20$

**7.** Ache os autovalores da laplaciana do triângulo.

> [!resposta] Ver a resolução
>
> $(1, 1, 1)$ dá 0.
>
> $(1, -1, 0)$ dá 3, e $(1, 0, -1)$ também.
>
> $0, 3, 3$. O traço confere: 6.

**8.** Ossos 3 e 2, ombro a $90°$ e cotovelo a $-90°$. Onde está a mão?

> [!resposta] Ver a resolução
>
> Primeiro osso: $(0, 3)$. O segundo aponta a $90° - 90° = 0°$: mais $(2, 0)$.
>
> $(2, 3)$

**9.** Na fila $1 - 2 - 3$, calcule $\vec{x}^{\,T}L\vec{x}$ para $\vec{x} = (0, 1, 3)$.

> [!resposta] Ver a resolução
>
> É a soma dos quadrados das diferenças nas ligações: $1^2 + 2^2 = 5$.

**10.** Maximize $3x + 2y$ com $x + y \le 4$, $x + 3y \le 6$, $x \le 3$ e $x, y \ge 0$.

> [!resposta] Ver a resolução
>
> Cantos: $(0, 0)$, $(3, 0)$, $(3, 1)$ e $(0, 2)$.
>
> Valores: 0, 9, **11** e 4.

## Difícil

**11.** Comece o simplex desse problema em $(0, 0)$, aumentando $x$. Até onde dá, e quem impede?

> [!resposta] Ver a resolução
>
> As folgas: $4 - x$, $\ 6 - x$ e $3 - x$. A menor razão é 3, da **terceira** regra.
>
> Vá para $(3, 0)$. Dali só $y$ melhora, até a primeira regra: $(3, 1)$. Dois passos.

**12.** Um quadrado com uma diagonal tem 5 ligações. De quantos jeitos dá para tirar ligações e deixar uma árvore ligando os 4 pontos?

> [!resposta] Ver a resolução
>
> Apague uma linha e a coluna dela na laplaciana (a de um ponto de grau 3) e ache o determinante.
>
> $\begin{vmatrix} 2 & -1 & 0 \\ -1 & 3 & -1 \\ 0 & -1 & 2 \end{vmatrix} = 2 \cdot 5 - 2 = 8$.
>
> **8** árvores. É o teorema de Kirchhoff.

**13.** Os ossos medem 5 e 5, e a mão precisa chegar a $(8, 0)$. Que ângulo faz o cotovelo? Quantas respostas há?

> [!resposta] Ver a resolução
>
> Lei dos cossenos: $64 = 50 + 50\cos\theta_2$, então $\cos\theta_2 = 0,28$.
>
> $\theta_2 \approx \pm 73,7°$: **duas**, com o cotovelo para cima ou para baixo.

**14.** No modelo de Leontief, mostre que $\vec{x} = \vec{d} + A\vec{d} + A^2\vec{d} + \cdots$. O que é cada parcela, no exercício 6?

> [!resposta] Ver a resolução
>
> É $(I - A)^{-1}$ como PG de matrizes.
>
> $\vec{d} = (6, 12)$: o que o povo quer. $A\vec{d} = (4,8;\ 3,6)$: o que se gasta para fazer isso. $A^2\vec{d}$: o que se gasta para fazer o gasto…
>
> Soma tudo: $(15, 20)$. Converge se cada setor gasta menos do que vale.

**15.** Escreva o problema dual do exercício 10 e confira que dá o mesmo valor.

> [!resposta] Ver a resolução
>
> Dê preço às regras: minimize $4u + 6v + 3w$ com $u + v + w \ge 3$ e $u + 3v \ge 2$.
>
> $u = 2$, $v = 0$, $w = 1$: $8 + 3 = 11$.
>
> Igual. A segunda regra tem preço zero: em $(3, 1)$ ela também está no limite, mas afrouxá-la não aumenta o lucro.

## Muito difícil

**16.** Mostre que o número de autovalores zero da laplaciana é o número de pedaços separados da rede.

> [!resposta] Ver a resolução
>
> $\vec{x}^{\,T}L\vec{x} = \sum (x_i - x_j)^2$, somando nas ligações.
>
> Dá zero só se vizinhos têm valores **iguais**: $\vec{x}$ é constante em cada pedaço.
>
> Uma escolha livre por pedaço: a dimensão do núcleo é o número de pedaços.

**17.** Uma fila de 4 amigos precisa virar dois grupos. O segundo menor autovalor da laplaciana é $2 - \sqrt{2}$, com autovetor $(1, b, -b, -1)$. Ache $b$ e leia os sinais.

> [!resposta] Ver a resolução
>
> Primeira linha: $1 - b = 2 - \sqrt{2}$, então $b = \sqrt{2} - 1 \approx 0,41$.
>
> Sinais $+, +, -, -$: corte **no meio**.
>
> Em redes de milhões de pessoas, os mesmos sinais acham comunidades. É o vetor de Fiedler.

**18.** Mostre que o braço perde força de manobra quando fica **esticado**.

> [!resposta] Ver a resolução
>
> $x = l_1\cos\theta_1 + l_2\cos(\theta_1 + \theta_2)$, e $y$ com senos. A jacobiana diz como os motores movem a mão.
>
> O determinante dela é $l_1l_2\operatorname{sen}\theta_2$.
>
> Com $\theta_2 = 0$, é zero: nenhum motor consegue empurrar a mão para fora nem para dentro. Os robôs fogem dessa posição.

**19.** Você acha um plano que lucra 11. Alguém diz que há melhor. Como provar que não, sem olhar todos os planos?

> [!resposta] Ver a resolução
>
> Use os preços do dual, $\vec{y} \ge 0$ com $A^T\vec{y} \ge \vec{c}$.
>
> Para qualquer plano: $\vec{c} \cdot \vec{x} \le (A^T\vec{y}) \cdot \vec{x} = \vec{y} \cdot A\vec{x} \le \vec{y} \cdot \vec{b}$.
>
> No exercício 10: $2(x + y) + 1(x) = 3x + 2y \le 8 + 3 = 11$. Duas linhas e acabou a discussão.

**20.** Um triângulo tem resistores de 1 ohm nos lados. Ache a resistência entre dois cantos com a laplaciana. Some as dos três lados: o que aparece?

> [!resposta] Ver a resolução
>
> $L\vec{v} = (1, 0, -1)$: entra 1 ampere em um canto e sai no outro. Como $(1, 0, -1)$ tem autovalor 3, $\vec{v} = \frac{1}{3}(1, 0, -1)$.
>
> Diferença: $\frac{2}{3}$ ohm.
>
> As três somam 2, que é o número de pontos menos 1. Isso vale em **qualquer** rede ligada (teorema de Foster).

## Errou algum? Volte aqui

- **1, 2, 7, 9, 12, 16, 17 e 20:** [Laplaciana de um grafo](/conceitos/laplaciana-de-um-grafo)
- **4, 6 e 14:** [Economia de Leontief: quem compra de quem](/conceitos/modelo-de-leontief)
- **5, 10, 11, 15 e 19:** [Método simplex](/conceitos/metodo-simplex)
- **3, 8, 13 e 18:** [Braço de robô com matrizes](/conceitos/braco-de-robo-com-matrizes)
