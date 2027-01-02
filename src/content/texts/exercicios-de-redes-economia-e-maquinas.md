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

## Um exercício feito do começo ao fim

Um caso que não está na lista: **um setor de energia gasta 0,2 do que produz com ele mesmo e 0,5 por unidade de aço; o aço gasta 0,4 por unidade de energia e nada dele mesmo. O povo quer 4 de energia e 2 de aço. Quanto produzir?**

```conta
Produzir para o povo e para as próprias fábricas
x = 0,2x + 0,5y + 4 | energia: o que as fábricas gastam mais o que o povo quer
y = 0,4x + 2 | aço: o mesmo raciocínio
0,8x = 0,5y + 4 | passe o $0,2x$ para a esquerda
0,8x = 0,5(0,4x + 2) + 4 | troque o $y$ pela segunda equação
0,8x = 0,2x + 5 | abra o parêntese: $0,5 \cdot 2 + 4 = 5$
0,6x = 5 \Rightarrow x = \tfrac{25}{3} \approx 8,33 | junte os $x$ e divida
y = 0,4 \cdot \tfrac{25}{3} + 2 = \tfrac{16}{3} \approx 5,33 | volte à equação do aço
0,2 \cdot 8,33 + 0,5 \cdot 5,33 + 4 \approx 8,33 | prova real: a energia produzida cobre todos os gastos
```

## Fácil

**1.** Escreva a laplaciana de um triângulo.

> [!resposta] Ver a resolução
>
> Na diagonal vai o número de vizinhos. Fora dela, $-1$ se há ligação e 0 se não.
>
> No triângulo cada ponto se liga aos outros dois: diagonal 2, e $-1$ no resto.
>
> $$
> \begin{pmatrix} 2 & -1 & -1 \\ -1 & 2 & -1 \\ -1 & -1 & 2 \end{pmatrix}
> $$

**2.** Quanto soma cada linha de uma laplaciana?

> [!resposta] Ver a resolução
>
> A linha de um ponto tem o grau $d$ na diagonal e um $-1$ para cada um dos $d$ vizinhos.
>
> $$
> d - d = 0
> $$
>
> **Zero**, sempre. No triângulo: $2 - 1 - 1 = 0$. Por isso $(1, 1, \ldots, 1)$ está no núcleo.

**3.** Um braço de robô tem ossos de 5 e 3. Até onde alcança? E o ponto mais perto do ombro?

> [!resposta] Ver a resolução
>
> **Mais longe:** o braço esticado, com os ossos em linha: $5 + 3 = 8$.
>
> **Mais perto:** o segundo osso dobrado para trás sobre o primeiro: $5 - 3 = 2$.
>
> A mão alcança um anel, entre os raios 2 e 8.

**4.** Um setor gasta metade do que produz com ele mesmo e precisa entregar 10. Quanto produz?

> [!resposta] Ver a resolução
>
> O que se produz é o que se gasta mais o que se entrega: $x = 0,5x + 10$.
>
> Passe o $0,5x$: $0,5x = 10$, então $x = 20$.
>
> Prova real: 10 ficam com o setor, e $20 - 10 = 10$ saem.

**5.** Em um problema linear, em que lugar da região está o máximo?

> [!resposta] Ver a resolução
>
> Uma função linear cresce sempre no mesmo sentido. De dentro da região, dá para andar nesse sentido até bater em uma borda.
>
> Na borda, ainda dá para andar por ela, até um **canto**. Ali não há mais para onde melhorar.
>
> Se a borda é perpendicular ao sentido de crescer, ela inteira empata, com os dois cantos nas pontas.

## Médio

**6.** Dois setores: $A = \begin{pmatrix} 0,2 & 0,3 \\ 0,4 & 0,1 \end{pmatrix}$ e demanda $(6, 12)$. Ache a produção.

> [!resposta] Ver a resolução
>
> Produção = gasto + demanda: $\vec{x} = A\vec{x} + \vec{d}$, então $(I - A)\vec{x} = \vec{d}$.
>
> $$
> 0,8x - 0,3y = 6
> $$
>
> $$
> -0,4x + 0,9y = 12
> $$
>
> Dobre a segunda e some à primeira, para o $x$ sumir: $-0,3y + 1,8y = 6 + 24$, então $1,5y = 30$ e $y = 20$.
>
> Na primeira: $0,8x = 6 + 6 = 12$, e $x = 15$.
>
> Prova real na segunda: $-6 + 18 = 12$.

**7.** Ache os autovalores da laplaciana do triângulo.

> [!resposta] Ver a resolução
>
> Teste $(1, 1, 1)$: cada linha soma zero, então dá $(0, 0, 0)$. Autovalor **0**.
>
> Teste $(1, -1, 0)$: $2 + 1 = 3$, $\ -1 - 2 = -3$ e $-1 + 1 = 0$. Saiu $3(1, -1, 0)$: autovalor **3**.
>
> $(1, 0, -1)$, pela simetria, também dá 3.
>
> São três independentes: autovalores $0, 3, 3$. Prova real: a soma é 6, igual ao traço.

**8.** Ossos 3 e 2, ombro a $90°$ e cotovelo a $-90°$. Onde está a mão?

> [!resposta] Ver a resolução
>
> **Primeiro osso:** tamanho 3, a $90°$: $(3\cos 90°,\ 3\operatorname{sen} 90°) = (0, 3)$.
>
> **Segundo:** o ângulo do cotovelo se soma ao do ombro: $90° - 90° = 0°$. Ele aponta para a direita: $(2, 0)$.
>
> A mão: $(0, 3) + (2, 0) = (2, 3)$.

**9.** Na fila $1 - 2 - 3$, calcule $\vec{x}^{\,T}L\vec{x}$ para $\vec{x} = (0, 1, 3)$.

> [!resposta] Ver a resolução
>
> A forma da laplaciana soma, em cada ligação, o quadrado da diferença dos valores.
>
> Ligação $1 - 2$: $(1 - 0)^2 = 1$. Ligação $2 - 3$: $(3 - 1)^2 = 4$. Total: **5**.
>
> **Pela matriz:** $L\vec{x} = (0 - 1,\ -0 + 2 - 3,\ -1 + 3) = (-1, -1, 2)$. Vezes $\vec{x}$: $0 - 1 + 6 = 5$.

**10.** Maximize $3x + 2y$ com $x + y \le 4$, $x + 3y \le 6$, $x \le 3$ e $x, y \ge 0$.

> [!resposta] Ver a resolução
>
> O máximo está em um canto. Ache os cantos, cruzando as bordas e vendo quais pontos cumprem tudo.
>
> $x = 3$ com $y = 0$: $(3, 0)$. $\ x = 3$ com $x + y = 4$: $(3, 1)$, e $3 + 3 = 6$ cumpre a outra. $\ x = 0$ com $x + 3y = 6$: $(0, 2)$. E a origem.
>
> Calcule $3x + 2y$ em cada um: $0$; $\ 9$; $\ 9 + 2 = 11$; $\ 4$.
>
> O maior é **11**, em $(3, 1)$.

## Difícil

**11.** Comece o simplex desse problema em $(0, 0)$, aumentando $x$. Até onde dá, e quem impede?

> [!resposta] Ver a resolução
>
> Em $(0, 0)$, aumente $x$, que rende 3 por unidade. Com $y = 0$, as regras pedem $x \le 4$, $x \le 6$ e $x \le 3$.
>
> Quem impede primeiro é a menor, 3, da **terceira** regra. Vá para $(3, 0)$, com valor 9.
>
> Dali, $x$ não pode subir. Aumente $y$: a primeira regra deixa $y \le 1$, e a segunda, $3y \le 3$, também $y \le 1$.
>
> Vá para $(3, 1)$, com valor 11. Dali, aumentar qualquer uma quebra uma regra, e diminuir perde lucro. Acabou, em dois passos.

**12.** Um quadrado com uma diagonal tem 5 ligações. De quantos jeitos dá para tirar ligações e deixar uma árvore ligando os 4 pontos?

> [!resposta] Ver a resolução
>
> O teorema de Kirchhoff: apague uma linha e a coluna dela na laplaciana, e o determinante conta as árvores.
>
> Sejam 1, 2, 3, 4 em roda, com a diagonal $1 - 3$. Os graus são $3, 2, 3, 2$. Apague o ponto 1:
>
> $$
> \begin{vmatrix} 2 & -1 & 0 \\ -1 & 3 & -1 \\ 0 & -1 & 2 \end{vmatrix}
> $$
>
> Abra pela primeira linha: $2(6 - 1) + 1(-2 - 0) = 10 - 2 = 8$.
>
> **Conte na mão.** Uma árvore tem 3 das 5 ligações: são 10 escolhas. Duas delas são os triângulos $1,2,3$ e $1,3,4$, que fecham volta. $10 - 2 = 8$.

**13.** Os ossos medem 5 e 5, e a mão precisa chegar a $(8, 0)$. Que ângulo faz o cotovelo? Quantas respostas há?

> [!resposta] Ver a resolução
>
> A distância do ombro à mão é 8. Pela lei dos cossenos, com o ângulo do cotovelo medido a partir do braço esticado:
>
> $$
> 8^2 = 5^2 + 5^2 + 2 \cdot 5 \cdot 5\cos\theta_2
> $$
>
> $64 = 50 + 50\cos\theta_2$. Tire 50 e divida: $\cos\theta_2 = \frac{14}{50} = 0,28$.
>
> $\theta_2 \approx \pm 73,7°$. O cosseno não distingue o sinal: são **duas** respostas, com o cotovelo para cima ou para baixo.
>
> Prova real nos extremos: com $\theta_2 = 0$ daria $\sqrt{100} = 10$, o braço esticado.

**14.** No modelo de Leontief, mostre que $\vec{x} = \vec{d} + A\vec{d} + A^2\vec{d} + \cdots$. O que é cada parcela, no exercício 6?

> [!resposta] Ver a resolução
>
> De $(I - A)\vec{x} = \vec{d}$ vem $\vec{x} = (I - A)^{-1}\vec{d}$. A inversa é a PG de matrizes, $I + A + A^2 + \cdots$, quando as potências somem.
>
> Distribua em $\vec{d}$: $\vec{x} = \vec{d} + A\vec{d} + A^2\vec{d} + \cdots$
>
> $\vec{d} = (6, 12)$: o que o povo quer.
>
> $A\vec{d} = (1,2 + 3,6;\ 2,4 + 1,2) = (4,8;\ 3,6)$: o que se gasta para fazer isso.
>
> $A^2\vec{d} = (0,96 + 1,08;\ 1,92 + 0,36) = (2,04;\ 2,28)$: o que se gasta para fazer o gasto.
>
> Somando só essas três: $(12,84;\ 17,88)$. As próximas completam $(15, 20)$. A soma para de crescer porque cada setor gasta menos do que vale.

**15.** Escreva o problema dual do exercício 10 e confira que dá o mesmo valor.

> [!resposta] Ver a resolução
>
> Dê um preço a cada regra: $u$ para $x + y \le 4$, $v$ para $x + 3y \le 6$ e $w$ para $x \le 3$.
>
> O custo total é $4u + 6v + 3w$: **minimize**. Os preços têm de cobrir o lucro de cada produto.
>
> Uma unidade de $x$ usa as três regras uma vez: $u + v + w \ge 3$. Uma de $y$ usa a primeira 1 vez e a segunda 3 vezes: $u + 3v \ge 2$.
>
> Tente $v = 0$. Então $u \ge 2$ e $u + w \ge 3$. O mais barato é $u = 2$ e $w = 1$:
>
> $$
> 4 \cdot 2 + 6 \cdot 0 + 3 \cdot 1 = 11
> $$
>
> É o mesmo valor do original, e isso prova que os dois são os melhores.
>
> O preço zero da segunda regra diz: em $(3, 1)$ ela também está no limite, mas afrouxá-la não aumenta o lucro.

## Muito difícil

**16.** Mostre que o número de autovalores zero da laplaciana é o número de pedaços separados da rede.

> [!resposta] Ver a resolução
>
> Na laplaciana, $\vec{x}^{\,T}L\vec{x} = \sum (x_i - x_j)^2$, com uma parcela por ligação. Nunca é negativo.
>
> Se $L\vec{x} = \vec{0}$, essa soma é zero, e cada parcela também: pontos ligados têm valores **iguais**.
>
> Andando de vizinho em vizinho, o valor é o mesmo no pedaço inteiro. Entre pedaços separados não há ligação, e os valores são livres.
>
> Há uma escolha livre por pedaço: a dimensão do núcleo, que conta os autovalores zero, é o **número de pedaços**.
>
> Exemplo: dois pares separados, $1 - 2$ e $3 - 4$. O núcleo tem $(1, 1, 0, 0)$ e $(0, 0, 1, 1)$: dois zeros, dois pedaços.

**17.** Uma fila de 4 amigos precisa virar dois grupos. O segundo menor autovalor da laplaciana é $2 - \sqrt{2}$, com autovetor $(1, b, -b, -1)$. Ache $b$ e leia os sinais.

> [!resposta] Ver a resolução
>
> Na fila, o ponto 1 tem um vizinho só. A primeira linha de $L$ é $(1, -1, 0, 0)$. Aplique no autovetor:
>
> $$
> 1 - b = \lambda \cdot 1 = 2 - \sqrt{2}
> $$
>
> Então $b = 1 - 2 + \sqrt{2} = \sqrt{2} - 1 \approx 0,41$.
>
> **Confira** na segunda linha, $(-1, 2, -1, 0)$: $-1 + 2b + b = 3b - 1 \approx 0,243$. E $\lambda b \approx 0,586 \cdot 0,414 \approx 0,243$.
>
> O autovetor é $(1;\ 0,41;\ -0,41;\ -1)$. Sinais $+, +, -, -$: corte **no meio**, entre 2 e 3.
>
> Em redes de milhões de pessoas, os mesmos sinais acham comunidades. É o vetor de Fiedler.

**18.** Mostre que o braço perde força de manobra quando fica **esticado**.

> [!resposta] Ver a resolução
>
> A mão está em $x = l_1\cos\theta_1 + l_2\cos(\theta_1 + \theta_2)$ e $y = l_1\operatorname{sen}\theta_1 + l_2\operatorname{sen}(\theta_1 + \theta_2)$.
>
> Escreva $c_1, s_1$ para o primeiro ângulo e $c_{12}, s_{12}$ para a soma. A jacobiana é:
>
> $$
> \begin{pmatrix} -l_1s_1-l_2s_{12} & -l_2s_{12} \\ l_1c_1+l_2c_{12} & l_2c_{12} \end{pmatrix}
> $$
>
> Tire a segunda coluna da primeira, o que não muda o determinante. Sobra $-l_1s_1$ e $l_1c_1$ na primeira:
>
> $$
> \det = l_1l_2(c_1s_{12} - s_1c_{12}) = l_1l_2\operatorname{sen}\theta_2
> $$
>
> (O parêntese é o seno da diferença, $(\theta_1 + \theta_2) - \theta_1$.)
>
> Com o braço **esticado**, $\theta_2 = 0$, e o determinante é zero: os dois motores empurram a mão na mesma direção, de lado. Nenhum a leva para fora nem para dentro. Os robôs fogem dessa posição.

**19.** Você acha um plano que lucra 11. Alguém diz que há melhor. Como provar que não, sem olhar todos os planos?

> [!resposta] Ver a resolução
>
> Use os preços do dual, com $\vec{y} \ge \vec{0}$ e $A^T\vec{y} \ge \vec{c}$. Para qualquer plano permitido:
>
> $$
> \vec{c} \cdot \vec{x} \le (A^T\vec{y}) \cdot \vec{x} = \vec{y} \cdot A\vec{x} \le \vec{y} \cdot \vec{b}
> $$
>
> No primeiro passo, $\vec{x} \ge \vec{0}$ e $A^T\vec{y}$ é maior que $\vec{c}$. No último, $A\vec{x} \le \vec{b}$ e $\vec{y} \ge \vec{0}$. Então $\vec{y} \cdot \vec{b}$ é um **teto**.
>
> No exercício 10, some 2 vezes a primeira regra com 1 vez a terceira:
>
> $$
> 2(x + y) + x = 3x + 2y \le 2 \cdot 4 + 3 = 11
> $$
>
> Nenhum plano passa de 11. Quem duvida confere duas linhas, sem olhar todos os planos.

**20.** Um triângulo tem resistores de 1 ohm nos lados. Ache a resistência entre dois cantos com a laplaciana. Some as dos três lados: o que aparece?

> [!resposta] Ver a resolução
>
> Entra 1 ampere no canto 1 e sai no canto 3. As tensões cumprem $L\vec{v} = (1, 0, -1)$.
>
> Pelo exercício 7, $L(1, 0, -1) = 3(1, 0, -1)$. Então $\vec{v} = \frac{1}{3}(1, 0, -1)$ resolve.
>
> A resistência é a diferença de tensão, com corrente 1: $\frac{1}{3} - \left(-\frac{1}{3}\right) = \frac{2}{3}$ ohm.
>
> **Por outro caminho:** do canto 1 ao 3 há o lado direto, 1 ohm, em paralelo com os outros dois em fila, 2 ohms: $\frac{1 \cdot 2}{1 + 2} = \frac{2}{3}$.
>
> Os três lados são iguais: $3 \cdot \frac{2}{3} = 2$, que é o número de pontos menos 1. Isso vale em **qualquer** rede ligada com resistores de 1 ohm (teorema de Foster).

## Errou algum? Volte aqui

- **1, 2, 7, 9, 12, 16, 17 e 20:** [Laplaciana de um grafo](/conceitos/laplaciana-de-um-grafo)
- **4, 6 e 14:** [Economia de Leontief: quem compra de quem](/conceitos/modelo-de-leontief)
- **5, 10, 11, 15 e 19:** [Método simplex](/conceitos/metodo-simplex)
- **3, 8, 13 e 18:** [Braço de robô com matrizes](/conceitos/braco-de-robo-com-matrizes)
