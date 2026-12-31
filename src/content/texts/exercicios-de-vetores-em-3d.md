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

## Fácil

**1.** Qual é a sombra de $(3, -2, 5)$ no chão, com o Sol a pino?

> [!resposta] Ver a resolução
>
> O chão é $z = 0$: $(3, -2, 0)$.

**2.** Que distância há da origem a $(1, 4, 8)$?

> [!resposta] Ver a resolução
>
> $\sqrt{1 + 16 + 64} = \sqrt{81} = 9$

**3.** Calcule $(2, -1, 3) + 2(1, 0, -4)$.

> [!resposta] Ver a resolução
>
> $(2 + 2,\ -1 + 0,\ 3 - 8) = (4, -1, -5)$

**4.** $(2, 1, -3)$ e $(4, 1, 3)$ são perpendiculares?

> [!resposta] Ver a resolução
>
> $8 + 1 - 9 = 0$. **Sim.**

**5.** Quanto é $(1, 0, 0) \times (0, 0, 1)$?

> [!resposta] Ver a resolução
>
> $(0 \cdot 1 - 0 \cdot 0,\ 0 \cdot 0 - 1 \cdot 1,\ 0) = (0, -1, 0)$.
>
> O sinal é negativo, porque a ordem certa seria $\vec{k} \times \vec{\imath}$.

## Médio

**6.** Calcule $(2, 1, 0) \times (0, 3, 1)$ e confira.

> [!resposta] Ver a resolução
>
> $(1 \cdot 1 - 0 \cdot 3,\ 0 \cdot 0 - 2 \cdot 1,\ 2 \cdot 3 - 1 \cdot 0) = (1, -2, 6)$
>
> Confira: $(1, -2, 6) \cdot (2, 1, 0) = 0$ e $(1, -2, 6) \cdot (0, 3, 1) = 0$.

**7.** Ache a área do triângulo $(1, 0, 0)$, $(3, 1, 0)$, $(1, 2, 2)$.

> [!resposta] Ver a resolução
>
> Lados: $(2, 1, 0)$ e $(0, 2, 2)$.
>
> Produto vetorial: $(2, -4, 4)$, de tamanho 6.
>
> Metade: **3**.

**8.** Que ângulo a diagonal de um cubo faz com uma aresta?

> [!resposta] Ver a resolução
>
> $(1, 1, 1)$ e $(1, 0, 0)$: $\cos\theta = \frac{1}{\sqrt{3}}$.
>
> $\theta \approx 54,7°$

**9.** Ache o volume da caixa inclinada de $(1, 1, 0)$, $(0, 1, 2)$ e $(3, 0, 1)$.

> [!resposta] Ver a resolução
>
> $\begin{vmatrix} 1 & 1 & 0 \\ 0 & 1 & 2 \\ 3 & 0 & 1 \end{vmatrix} = 1(1 - 0) - 1(0 - 6) + 0 = 7$

**10.** Ache o vetor de tamanho 14 na direção de $(2, -3, 6)$.

> [!resposta] Ver a resolução
>
> O tamanho dele é $\sqrt{4 + 9 + 36} = 7$.
>
> Dobre: $(4, -6, 12)$.

## Difícil

**11.** Ache os vetores de tamanho 1 perpendiculares a $(1, 1, 0)$ e a $(0, 1, 1)$ ao mesmo tempo.

> [!resposta] Ver a resolução
>
> $(1, 1, 0) \times (0, 1, 1) = (1, -1, 1)$, de tamanho $\sqrt{3}$.
>
> São dois: $\pm\frac{(1, -1, 1)}{\sqrt{3}}$.

**12.** Ache $k$ para $(0, 0, 0)$, $(1, 2, 1)$, $(3, 1, 2)$ e $(1, k, 3)$ ficarem no mesmo plano.

> [!resposta] Ver a resolução
>
> O volume tem de ser zero: $\begin{vmatrix} 1 & 2 & 1 \\ 3 & 1 & 2 \\ 1 & k & 3 \end{vmatrix} = (3 - 2k) - 14 + (3k - 1) = k - 12$.
>
> $k = 12$

**13.** Na caixa do exercício 9, qual é a altura, se a base são os dois primeiros vetores?

> [!resposta] Ver a resolução
>
> Base: $(1, 1, 0) \times (0, 1, 2) = (2, -2, 1)$, área 3.
>
> Volume é base vezes altura: $\frac{7}{3} \approx 2,33$.

**14.** Você aperta um parafuso com uma chave de 30 cm, fazendo 20 N a $60°$ do cabo. Qual é o torque? E a $90°$?

> [!resposta] Ver a resolução
>
> Torque é o tamanho de $\vec{r} \times \vec{F}$: $0,3 \cdot 20 \cdot \operatorname{sen} 60° \approx 5,2$ N·m.
>
> A $90°$: **6 N·m**, o máximo.

**15.** Se $\vec{u} \times \vec{v} = \vec{u} \times \vec{w}$, com $\vec{u} \ne \vec{0}$, dá para concluir que $\vec{v} = \vec{w}$?

> [!resposta] Ver a resolução
>
> Passe para um lado: $\vec{u} \times (\vec{v} - \vec{w}) = \vec{0}$.
>
> Isso diz só que $\vec{v} - \vec{w}$ é **paralelo** a $\vec{u}$.
>
> Não: não se “corta” no produto vetorial.

## Muito difícil

**16.** $\lVert \vec{u} \rVert = 2$, $\lVert \vec{v} \rVert = 3$ e o ângulo entre eles é $30°$. Quanto mede $(\vec{u} + 2\vec{v}) \times (3\vec{u} - \vec{v})$?

> [!resposta] Ver a resolução
>
> Distribua. $\vec{u} \times \vec{u}$ e $\vec{v} \times \vec{v}$ somem: $-\vec{u} \times \vec{v} + 6\,\vec{v} \times \vec{u} = -7\,\vec{u} \times \vec{v}$.
>
> $7 \cdot 2 \cdot 3 \cdot 0,5 = 21$

**17.** Se $\vec{a} + \vec{b} + \vec{c} = \vec{0}$, mostre que $\vec{a} \times \vec{b} = \vec{b} \times \vec{c} = \vec{c} \times \vec{a}$. Que lei famosa sai daí?

> [!resposta] Ver a resolução
>
> $\vec{c} = -\vec{a} - \vec{b}$. Então $\vec{b} \times \vec{c} = -\vec{b} \times \vec{a} = \vec{a} \times \vec{b}$. O outro é igual.
>
> Os três vetores fecham um triângulo. Os tamanhos: $ab\operatorname{sen} C = bc\operatorname{sen} A = ca\operatorname{sen} B$.
>
> Divida por $abc$: é a **lei dos senos**.

**18.** No metano, um carbono fica no centro e quatro hidrogênios, nos cantos de um tetraedro regular. Que ângulo há entre duas ligações?

> [!resposta] Ver a resolução
>
> Ponha o carbono na origem e os hidrogênios em $(1, 1, 1)$, $(1, -1, -1)$, $(-1, 1, -1)$, $(-1, -1, 1)$.
>
> $\cos\theta = \frac{1 - 1 - 1}{3} = -\frac{1}{3}$
>
> $\theta \approx 109,5°$, o número dos livros de Química.

**19.** Um tetraedro tem três faces em ângulo reto, com arestas $a$, $b$ e $c$ saindo do canto. Mostre que o quadrado da área da face inclinada é a soma dos quadrados das outras três áreas.

> [!resposta] Ver a resolução
>
> Lados da face: $(-a, b, 0)$ e $(-a, 0, c)$.
>
> Produto vetorial: $(bc, ac, ab)$. A área é metade do tamanho.
>
> $A^2 = \left(\frac{bc}{2}\right)^2 + \left(\frac{ac}{2}\right)^2 + \left(\frac{ab}{2}\right)^2$. É o **Pitágoras das áreas**.

**20.** Ache $\vec{x}$ em $\vec{x} + \vec{x} \times \vec{a} = \vec{b}$.

> [!resposta] Ver a resolução
>
> Multiplique (escalar) por $\vec{a}$: $\vec{x} \cdot \vec{a} = \vec{b} \cdot \vec{a}$.
>
> Multiplique (vetorial) por $\vec{a}$ e use $(\vec{x} \times \vec{a}) \times \vec{a} = (\vec{x} \cdot \vec{a})\vec{a} - \lVert \vec{a} \rVert^2\vec{x}$, com $\vec{x} \times \vec{a} = \vec{b} - \vec{x}$.
>
> $\vec{x} = \dfrac{\vec{b} + (\vec{a} \cdot \vec{b})\vec{a} - \vec{b} \times \vec{a}}{1 + \lVert \vec{a} \rVert^2}$
>
> Teste com $\vec{a} = (0, 0, 1)$ e $\vec{b} = (1, 0, 0)$: dá $\left(\frac{1}{2}, \frac{1}{2}, 0\right)$, que cumpre a equação.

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
