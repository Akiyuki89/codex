> [!analogia] A mão direita
>
> Aponte os dedos no sentido do primeiro vetor e feche a mão na direção do segundo. O **polegar** mostra o produto vetorial. Trocou a ordem dos vetores? O polegar vira para baixo. Quase todo erro de sinal nestas contas some se você fizer o gesto antes.

```figura
titulo: O produto vetorial sai do plano dos dois
plano: -3.4 3.4 -2.2 3.4
altura: igual
eixos: nenhum
controle: g 10 170 90 10
leitura: ângulo de {g}°, área {4*sen(g*pi/180)}
seta3 verde: 0 0 0 2 0 0
seta3 ambar: 0 0 0 2*cos(g*pi/180) 2*sen(g*pi/180) 0
seta3 lilas: 0 0 0 0 0 4*sen(g*pi/180)*0.7
```

## Um exercício feito do começo ao fim

No produto vetorial, cada coordenada usa as **outras duas**. Para não errar o sinal, siga sempre a ordem $x \to y \to z \to x$. No fim, confira: o resultado tem de ser perpendicular aos dois.

Ache $\vec{u} \times \vec{v}$ com $\vec{u} = (1, 2, 2)$ e $\vec{v} = (4, 0, 3)$, e a área do paralelogramo deles.

```conta
Coordenada por coordenada
x: \; 2 \cdot 3 - 2 \cdot 0 = 6 | tape o $x$: $y$ do primeiro vezes $z$ do segundo, menos a cruz
y: \; 2 \cdot 4 - 1 \cdot 3 = 5 | tape o $y$: aqui começa pelo $z$ do primeiro
z: \; 1 \cdot 0 - 2 \cdot 4 = -8 | tape o $z$: $x$ do primeiro vezes $y$ do segundo, menos a cruz
\vec{u} \times \vec{v} = (6, 5, -8) | junte as três
(6, 5, -8) \cdot (1, 2, 2) = 6 + 10 - 16 = 0 | confira: perpendicular ao primeiro
(6, 5, -8) \cdot (4, 0, 3) = 24 - 24 = 0 | e ao segundo
\text{área} = \sqrt{36 + 25 + 64} = \sqrt{125} \approx 11,2 | a área é o tamanho do vetor
```

Outro caminho para a área: lado vezes lado vezes o seno. Os lados medem 3 e 5, e o produto escalar é $4 + 0 + 6 = 10$. Então $\cos\theta = \frac{10}{15}$, $\sen\theta = \frac{\sqrt{5}}{3}$, e $15 \cdot \frac{\sqrt{5}}{3} = 5\sqrt{5} \approx 11,2$.

## Fácil

**1.** Qual é a sombra de $(3, -2, 5)$ no chão, com o Sol a pino?

> [!resposta] Ver a resolução
>
> Com o Sol a pino, a luz desce na vertical. A sombra fica embaixo do ponto: mesmo $x$, mesmo $y$, e altura zero.
>
> $$
> (3, -2, 5) \to (3, -2, 0)
> $$
>
> O chão é o plano $z = 0$. Só a terceira coordenada mudou.

**2.** Que distância há da origem a $(1, 4, 8)$?

> [!resposta] Ver a resolução
>
> É Pitágoras com três parcelas, porque se anda em três direções:
>
> $$
> \sqrt{1^2 + 4^2 + 8^2} = \sqrt{1 + 16 + 64} = \sqrt{81} = 9
> $$
>
> A distância é **9**.
>
> Confira em duas etapas. No chão: $\sqrt{1 + 16} = \sqrt{17}$. Depois, subindo 8: $\sqrt{17 + 64} = 9$.

**3.** Calcule $(2, -1, 3) + 2(1, 0, -4)$.

> [!resposta] Ver a resolução
>
> Primeiro a multiplicação, nas três partes:
>
> $$
> 2(1, 0, -4) = (2, 0, -8)
> $$
>
> Depois some parte com parte:
>
> $$
> (2 + 2,\ -1 + 0,\ 3 - 8) = (4, -1, -5)
> $$
>
> O resultado é **$(4, -1, -5)$**.

**4.** $(2, 1, -3)$ e $(4, 1, 3)$ são perpendiculares?

> [!resposta] Ver a resolução
>
> São perpendiculares se o produto escalar é zero. Multiplique parte com parte e some:
>
> $$
> 2 \cdot 4 + 1 \cdot 1 + (-3) \cdot 3 = 8 + 1 - 9 = 0
> $$
>
> **Sim.**
>
> Em 3D o teste é o mesmo do plano, com uma parcela a mais.

**5.** Quanto é $(1, 0, 0) \times (0, 0, 1)$?

> [!resposta] Ver a resolução
>
> Cada coordenada usa as outras duas.
>
> $x$: $0 \cdot 1 - 0 \cdot 0 = 0$.
>
> $y$: $0 \cdot 0 - 1 \cdot 1 = -1$.
>
> $z$: $1 \cdot 0 - 0 \cdot 0 = 0$.
>
> $$
> (1, 0, 0) \times (0, 0, 1) = (0, -1, 0)
> $$
>
> O sinal negativo vem da ordem. Na sequência $x \to y \to z \to x$, o natural é $z$ vezes $x$, que dá $+y$. Aqui foi $x$ vezes $z$, ao contrário.
>
> Confira com a mão direita: dedos no $x$, fechando para cima, e o polegar aponta para o $-y$.

## Médio

**6.** Calcule $(2, 1, 0) \times (0, 3, 1)$ e confira.

> [!resposta] Ver a resolução
>
> Coordenada por coordenada, com $(2, 1, 0)$ e $(0, 3, 1)$:
>
> $x$: $1 \cdot 1 - 0 \cdot 3 = 1$.
>
> $y$: $0 \cdot 0 - 2 \cdot 1 = -2$.
>
> $z$: $2 \cdot 3 - 1 \cdot 0 = 6$.
>
> $$
> (1, -2, 6)
> $$
>
> **Confira.** Ele tem de ser perpendicular aos dois:
>
> $$
> (1, -2, 6) \cdot (2, 1, 0) = 2 - 2 + 0 = 0
> $$
>
> $$
> (1, -2, 6) \cdot (0, 3, 1) = 0 - 6 + 6 = 0
> $$
>
> Os dois deram zero: está certo.

**7.** Ache a área do triângulo $(1, 0, 0)$, $(3, 1, 0)$, $(1, 2, 2)$.

> [!resposta] Ver a resolução
>
> **Dois lados** saindo do mesmo canto, $(1, 0, 0)$:
>
> $$
> (3, 1, 0) - (1, 0, 0) = (2, 1, 0)
> $$
>
> $$
> (1, 2, 2) - (1, 0, 0) = (0, 2, 2)
> $$
>
> **O produto vetorial:**
>
> $x$: $1 \cdot 2 - 0 \cdot 2 = 2$. $y$: $0 \cdot 0 - 2 \cdot 2 = -4$. $z$: $2 \cdot 2 - 1 \cdot 0 = 4$.
>
> **O tamanho** de $(2, -4, 4)$ é a área do paralelogramo:
>
> $$
> \sqrt{4 + 16 + 16} = \sqrt{36} = 6
> $$
>
> O triângulo é a metade: **3**.
>
> Confira a perpendicularidade: $2 \cdot 2 - 4 \cdot 1 = 0$ e $-4 \cdot 2 + 4 \cdot 2 = 0$.

**8.** Que ângulo a diagonal de um cubo faz com uma aresta?

> [!resposta] Ver a resolução
>
> Ponha o cubo de lado 1 com um canto na origem. A diagonal vai até o canto oposto, $(1, 1, 1)$. Uma aresta é $(1, 0, 0)$.
>
> **O produto escalar:** $1 + 0 + 0 = 1$.
>
> **Os tamanhos:** $\sqrt{3}$ e 1.
>
> $$
> \cos\theta = \frac{1}{\sqrt{3}} \approx 0,577
> $$
>
> $$
> \theta \approx 54,7°
> $$
>
> O ângulo é o mesmo com as três arestas, e não depende do tamanho do cubo.
>
> Não é $45°$: esse é o ângulo da diagonal de uma **face**.

**9.** Ache o volume da caixa inclinada de $(1, 1, 0)$, $(0, 1, 2)$ e $(3, 0, 1)$.

> [!resposta] Ver a resolução
>
> O volume é o produto misto: o determinante com os três vetores nas linhas.
>
> $$
> \begin{vmatrix} 1 & 1 & 0 \\ 0 & 1 & 2 \\ 3 & 0 & 1 \end{vmatrix}
> $$
>
> Abra pela primeira linha, com os sinais $+, -, +$:
>
> $1 \cdot (1 \cdot 1 - 2 \cdot 0) = 1$.
>
> $-1 \cdot (0 \cdot 1 - 2 \cdot 3) = -1 \cdot (-6) = 6$.
>
> $+0$.
>
> $$
> 1 + 6 + 0 = 7
> $$
>
> O volume é **7**. Se desse negativo, valeria o tamanho, sem o sinal.

**10.** Ache o vetor de tamanho 14 na direção de $(2, -3, 6)$.

> [!resposta] Ver a resolução
>
> O tamanho do vetor dado:
>
> $$
> \sqrt{2^2 + (-3)^2 + 6^2} = \sqrt{4 + 9 + 36} = \sqrt{49} = 7
> $$
>
> Queremos 14, que é o **dobro**. Multiplique tudo por 2:
>
> $$
> 2(2, -3, 6) = (4, -6, 12)
> $$
>
> Confira: $\sqrt{16 + 36 + 144} = \sqrt{196} = 14$.

## Difícil

**11.** Ache os vetores de tamanho 1 perpendiculares a $(1, 1, 0)$ e a $(0, 1, 1)$ ao mesmo tempo.

> [!resposta] Ver a resolução
>
> O produto vetorial já dá um vetor perpendicular aos dois.
>
> Com $(1, 1, 0)$ e $(0, 1, 1)$:
>
> $x$: $1 \cdot 1 - 0 \cdot 1 = 1$. $y$: $0 \cdot 0 - 1 \cdot 1 = -1$. $z$: $1 \cdot 1 - 1 \cdot 0 = 1$.
>
> $$
> (1, -1, 1)
> $$
>
> **Tamanho 1.** Ele mede $\sqrt{1 + 1 + 1} = \sqrt{3}$. Divida:
>
> $$
> \frac{(1, -1, 1)}{\sqrt{3}}
> $$
>
> **O outro lado.** O vetor oposto também é perpendicular aos dois. São duas respostas:
>
> $$
> \pm\frac{(1, -1, 1)}{\sqrt{3}}
> $$
>
> Confira: $(1, -1, 1) \cdot (1, 1, 0) = 0$ e $(1, -1, 1) \cdot (0, 1, 1) = 0$.

**12.** Ache $k$ para $(0, 0, 0)$, $(1, 2, 1)$, $(3, 1, 2)$ e $(1, k, 3)$ ficarem no mesmo plano.

> [!resposta] Ver a resolução
>
> Um dos pontos é a origem. Então os outros três já são os vetores que saem dela. Os quatro estão no mesmo plano se a caixa desses vetores é achatada: **volume zero**.
>
> $$
> \begin{vmatrix} 1 & 2 & 1 \\ 3 & 1 & 2 \\ 1 & k & 3 \end{vmatrix} = 0
> $$
>
> Abra pela primeira linha:
>
> $1 \cdot (1 \cdot 3 - 2k) = 3 - 2k$.
>
> $-2 \cdot (3 \cdot 3 - 2 \cdot 1) = -14$.
>
> $+1 \cdot (3k - 1) = 3k - 1$.
>
> Some:
>
> $$
> 3 - 2k - 14 + 3k - 1 = k - 12 = 0
> $$
>
> $$
> k = 12
> $$
>
> Confira achando a mistura: $(1, 12, 3) = 7(1, 2, 1) - 2(3, 1, 2)$. De fato, $7 - 6 = 1$, $14 - 2 = 12$ e $7 - 4 = 3$.

**13.** Na caixa do exercício 9, qual é a altura, se a base são os dois primeiros vetores?

> [!resposta] Ver a resolução
>
> Volume é base vezes altura. O volume já é conhecido: 7. Falta a base.
>
> **A área da base** é o tamanho do produto vetorial dos dois primeiros:
>
> $x$: $1 \cdot 2 - 0 \cdot 1 = 2$. $y$: $0 \cdot 0 - 1 \cdot 2 = -2$. $z$: $1 \cdot 1 - 1 \cdot 0 = 1$.
>
> $$
> \sqrt{4 + 4 + 1} = 3
> $$
>
> **A altura:**
>
> $$
> 7 = 3h \quad \Rightarrow \quad h = \frac{7}{3} \approx 2,33
> $$
>
> Confira pela sombra do terceiro vetor na direção perpendicular à base: $\frac{(3, 0, 1) \cdot (2, -2, 1)}{3} = \frac{7}{3}$.

**14.** Você aperta um parafuso com uma chave de 30 cm, fazendo 20 N a $60°$ do cabo. Qual é o torque? E a $90°$?

> [!resposta] Ver a resolução
>
> Torque é o tamanho de $\vec{r} \times \vec{F}$, e o tamanho de um produto vetorial é lado vezes lado vezes o seno. Passe os 30 cm para metros:
>
> $$
> 0,3 \cdot 20 \cdot \sen 60° = 6 \cdot 0,866 \approx 5,2 \text{ N·m}
> $$
>
> **A $90°$**, o seno é 1:
>
> $$
> 6 \cdot 1 = 6 \text{ N·m}
> $$
>
> É o máximo possível com essa chave e essa força.
>
> Só ajuda a parte da força que é perpendicular ao cabo. A $0°$, puxando na direção do cabo, o torque seria zero.

**15.** Se $\vec{u} \times \vec{v} = \vec{u} \times \vec{w}$, com $\vec{u} \ne \vec{0}$, dá para concluir que $\vec{v} = \vec{w}$?

> [!resposta] Ver a resolução
>
> Passe tudo para um lado. O produto vetorial distribui:
>
> $$
> \vec{u} \times \vec{v} - \vec{u} \times \vec{w} = \vec{u} \times (\vec{v} - \vec{w}) = \vec{0}
> $$
>
> **Quando o produto vetorial é zero?** Quando os dois são **paralelos**, ou um deles é zero. Então só se sabe que $\vec{v} - \vec{w}$ é múltiplo de $\vec{u}$. Não precisa ser zero.
>
> **Não** dá para concluir.
>
> Um contraexemplo: $\vec{u} = (1, 0, 0)$, $\vec{v} = (0, 1, 0)$ e $\vec{w} = (5, 1, 0)$. Os dois produtos dão $(0, 0, 1)$, e $\vec{v} \ne \vec{w}$.
>
> No desenho: os dois paralelogramos têm a mesma base e a mesma altura, e por isso a mesma área.

## Muito difícil

**16.** $\lVert \vec{u} \rVert = 2$, $\lVert \vec{v} \rVert = 3$ e o ângulo entre eles é $30°$. Quanto mede $(\vec{u} + 2\vec{v}) \times (3\vec{u} - \vec{v})$?

> [!resposta] Ver a resolução
>
> Distribua como um produto comum, mas **sem trocar a ordem**:
>
> $$
> 3\,\vec{u} \times \vec{u} - \vec{u} \times \vec{v} + 6\,\vec{v} \times \vec{u} - 2\,\vec{v} \times \vec{v}
> $$
>
> **Um vetor vezes ele mesmo dá zero**, porque não há área. Somem o primeiro e o último.
>
> **Trocar a ordem troca o sinal:** $\vec{v} \times \vec{u} = -\vec{u} \times \vec{v}$.
>
> $$
> -\vec{u} \times \vec{v} - 6\,\vec{u} \times \vec{v} = -7\,\vec{u} \times \vec{v}
> $$
>
> **O tamanho** não liga para o sinal:
>
> $$
> 7 \cdot \lVert\vec{u}\rVert\lVert\vec{v}\rVert\sen 30° = 7 \cdot 2 \cdot 3 \cdot \frac{1}{2} = 21
> $$
>
> Mede **21**.
>
> Confira com vetores de verdade: $\vec{u} = (2, 0)$ e $\vec{v} = (3\cos 30°;\ 1,5)$. Então $\vec{u} \times \vec{v} = 2 \cdot 1,5 = 3$, e $7 \cdot 3 = 21$.

**17.** Se $\vec{a} + \vec{b} + \vec{c} = \vec{0}$, mostre que $\vec{a} \times \vec{b} = \vec{b} \times \vec{c} = \vec{c} \times \vec{a}$. Que lei famosa sai daí?

> [!resposta] Ver a resolução
>
> Isole um deles: $\vec{c} = -\vec{a} - \vec{b}$. Troque no segundo produto:
>
> $$
> \vec{b} \times \vec{c} = \vec{b} \times (-\vec{a} - \vec{b}) = -\vec{b} \times \vec{a} - \vec{b} \times \vec{b}
> $$
>
> O último é zero. E trocar a ordem troca o sinal:
>
> $$
> -\vec{b} \times \vec{a} = \vec{a} \times \vec{b}
> $$
>
> Então $\vec{b} \times \vec{c} = \vec{a} \times \vec{b}$. Com $\vec{c} \times \vec{a}$ a conta é a mesma. Os três são iguais.
>
> **A lei.** Vetores que somam zero fecham um triângulo, com lados $a$, $b$ e $c$. O tamanho de cada produto é lado vezes lado vezes o seno do ângulo entre eles:
>
> $$
> ab\sen C = bc\sen A = ca\sen B
> $$
>
> Divida tudo por $abc$:
>
> $$
> \frac{\sen C}{c} = \frac{\sen A}{a} = \frac{\sen B}{b}
> $$
>
> É a **lei dos senos**.
>
> No desenho: cada produto é o dobro da área do mesmo triângulo. Por isso têm de ser iguais.

**18.** No metano, um carbono fica no centro e quatro hidrogênios, nos cantos de um tetraedro regular. Que ângulo há entre duas ligações?

> [!resposta] Ver a resolução
>
> Um tetraedro regular cabe dentro de um cubo, usando um canto sim e outro não. Com o carbono no centro do cubo:
>
> $$
> (1, 1, 1) \quad (1, -1, -1) \quad (-1, 1, -1) \quad (-1, -1, 1)
> $$
>
> Cada ligação é o vetor do centro até um deles. Pegue os dois primeiros.
>
> **O produto escalar:** $1 - 1 - 1 = -1$.
>
> **Os tamanhos:** os dois medem $\sqrt{3}$, e o produto deles é 3.
>
> $$
> \cos\theta = -\frac{1}{3}
> $$
>
> $$
> \theta \approx 109,5°
> $$
>
> É o número dos livros de Química.
>
> Confira que é regular: a distância entre os dois primeiros é $\sqrt{0 + 4 + 4} = \sqrt{8}$, e é a mesma entre quaisquer dois.

**19.** Um tetraedro tem três faces em ângulo reto, com arestas $a$, $b$ e $c$ saindo do canto. Mostre que o quadrado da área da face inclinada é a soma dos quadrados das outras três áreas.

> [!resposta] Ver a resolução
>
> Ponha o canto reto na origem, com as arestas nos eixos: $(a, 0, 0)$, $(0, b, 0)$ e $(0, 0, c)$.
>
> **A face inclinada.** Dois lados saindo de $(a, 0, 0)$:
>
> $$
> (-a, b, 0) \qquad (-a, 0, c)
> $$
>
> **O produto vetorial:**
>
> $x$: $b \cdot c - 0 = bc$. $y$: $0 \cdot (-a) - (-a) \cdot c = ac$. $z$: $0 + ab = ab$.
>
> **A área** é metade do tamanho de $(bc, ac, ab)$. Ao quadrado:
>
> $$
> A^2 = \frac{(bc)^2 + (ac)^2 + (ab)^2}{4}
> $$
>
> $$
> = \left(\frac{bc}{2}\right)^2 + \left(\frac{ac}{2}\right)^2 + \left(\frac{ab}{2}\right)^2
> $$
>
> As outras três faces são triângulos retângulos, com áreas $\frac{bc}{2}$, $\frac{ac}{2}$ e $\frac{ab}{2}$. Está mostrado.
>
> É o **Pitágoras das áreas**.
>
> Confira com $a = b = c = 1$. A soma é $\frac{3}{4}$. A face é um equilátero de lado $\sqrt{2}$, com área $\frac{\sqrt{3}}{2}$, e o quadrado dela é $\frac{3}{4}$.

**20.** Ache $\vec{x}$ em $\vec{x} + \vec{x} \times \vec{a} = \vec{b}$.

> [!resposta] Ver a resolução
>
> O $\vec{x}$ está dentro de um produto vetorial. Multiplique a equação por $\vec{a}$ de duas maneiras.
>
> **Escalar por $\vec{a}$.** $\vec{x} \times \vec{a}$ é perpendicular a $\vec{a}$, e esse produto some:
>
> $$
> \vec{x} \cdot \vec{a} = \vec{b} \cdot \vec{a}
> $$
>
> **Vetorial por $\vec{a}$:**
>
> $$
> \vec{x} \times \vec{a} + (\vec{x} \times \vec{a}) \times \vec{a} = \vec{b} \times \vec{a}
> $$
>
> Use a identidade do produto duplo:
>
> $$
> (\vec{x} \times \vec{a}) \times \vec{a} = (\vec{x} \cdot \vec{a})\vec{a} - \lVert\vec{a}\rVert^2\vec{x}
> $$
>
> E, da equação original, $\vec{x} \times \vec{a} = \vec{b} - \vec{x}$. Troque os dois, com $\vec{x} \cdot \vec{a} = \vec{a} \cdot \vec{b}$:
>
> $$
> \vec{b} - \vec{x} + (\vec{a} \cdot \vec{b})\vec{a} - \lVert\vec{a}\rVert^2\vec{x} = \vec{b} \times \vec{a}
> $$
>
> Junte os $\vec{x}$ e isole:
>
> $$
> \vec{x} = \frac{\vec{b} + (\vec{a} \cdot \vec{b})\vec{a} - \vec{b} \times \vec{a}}{1 + \lVert\vec{a}\rVert^2}
> $$
>
> **Teste** com $\vec{a} = (0, 0, 1)$ e $\vec{b} = (1, 0, 0)$. Aqui $\vec{a} \cdot \vec{b} = 0$ e $\vec{b} \times \vec{a} = (0, -1, 0)$:
>
> $$
> \vec{x} = \frac{(1, 1, 0)}{2} = \left(\frac{1}{2}, \frac{1}{2}, 0\right)
> $$
>
> Na equação: $\vec{x} \times \vec{a} = \left(\frac{1}{2}, -\frac{1}{2}, 0\right)$. Somado a $\vec{x}$, dá $(1, 0, 0)$, que é $\vec{b}$.

## Errou algum? Volte aqui

- **1:** [Coordenadas em 3D](/conceitos/coordenadas-em-3d)
- **2:** [Distância no espaço](/conceitos/distancia-no-espaco)
- **3, 4 e 10:** [Vetores em 3D](/conceitos/vetores-em-3d)
- **8 e 18:** [Ângulos diretores](/conceitos/angulos-diretores)
- **5, 6, 11 e 14:** [Produto vetorial](/conceitos/produto-vetorial)
- **15, 16 e 17:** [Propriedades do produto vetorial](/conceitos/propriedades-do-produto-vetorial)
- **7 e 19:** [Área com produto vetorial](/conceitos/area-com-produto-vetorial)
- **9, 12 e 13:** [Produto misto e volume](/conceitos/produto-misto-e-volume)
- **20:** [Duplo produto vetorial e identidades](/conceitos/duplo-produto-vetorial)
