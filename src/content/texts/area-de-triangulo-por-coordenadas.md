> [!definicao]
>
> Dois lados que saem do mesmo vértice são $\vec{u} = (a, b)$ e $\vec{v} = (c, d)$. A área do triângulo é

$$
\text{Área} = \frac{|ad - bc|}{2}
$$

> [!analogia] Medir um terreno sem entrar nele
>
> O terreno é torto, tem mato e um cachorro bravo. Não dá para esticar a trena no meio dele e medir a altura. Mas o GPS dá o endereço das **estacas**, uma a uma, pelo lado de fora. Com os endereços e uma conta em xis, a área sai no papel.

```figura
titulo: Uma caixa, menos as sobras
plano: -0.6 7.2 -0.6 5.4
altura: igual
passo: O triângulo está torto: qual é a base? E a altura?
poligono verde: 0 0 6 2 2 5
passo: Ponha-o dentro de uma caixa de 6 por 5: área 30.
retangulo neutro: 0 0 6 5
poligono verde: 0 0 6 2 2 5
passo: Tire os três triângulos das sobras: 6, 6 e 5.
retangulo neutro: 0 0 6 5
poligono lilas: 0 0 6 0 6 2 | 6 @ 4.4 0.6
poligono lilas: 6 2 6 5 2 5 | 6 @ 4.8 4
poligono lilas: 0 0 0 5 2 5 | 5 @ 0.6 3.4
poligono verde: 0 0 6 2 2 5 | 13 @ 2.7 2.4
```

$30 - 6 - 6 - 5 = 13$. E a fórmula? $\frac{|6 \cdot 5 - 2 \cdot 2|}{2} = \frac{26}{2} = 13$. É a mesma coisa, mais depressa.

## Passo a passo

**$A = (1, 1)$, $B = (5, 2)$, $C = (3, 6)$.**

### 1. Escolha A e subtraia

$\vec{u} = B - A = (4, 1)$

### 2. O outro lado

$\vec{v} = C - A = (2, 5)$

### 3. Multiplique em xis

$4 \cdot 5 - 1 \cdot 2 = 18$

### 4. Metade

$\text{Área} = 9$

> [!nao] Não esqueça a metade
>
> $ad - bc$ é a área do **paralelogramo** que os dois lados formam. O triângulo é metade dele.

## O sinal conta uma história

Sem as barras de módulo, a conta pode dar negativa. O sinal diz o **sentido da volta** $A \to B \to C$:

- **positivo:** contrário ao do relógio;
- **negativo:** o do relógio;
- **zero:** os três estão [alinhados](/conceitos/tres-pontos-alinhados), e não há triângulo.

Programas gráficos usam esse sinal para saber se uma face está de frente ou de costas para você.

## O cadarço: qualquer polígono

Para um terreno com muitos cantos, escreva os vértices em coluna, **em ordem de volta**, e repita o primeiro no fim. Multiplique em xis, como quem amarra um sapato.

**Terreno: $(0, 0)$, $(6, 0)$, $(8, 4)$, $(3, 6)$.**

| De | Para | $x_1 y_2 - x_2 y_1$ |
| --- | --- | --- |
| $(0, 0)$ | $(6, 0)$ | $0$ |
| $(6, 0)$ | $(8, 4)$ | $24 - 0 = 24$ |
| $(8, 4)$ | $(3, 6)$ | $48 - 12 = 36$ |
| $(3, 6)$ | $(0, 0)$ | $0$ |

A soma é $60$, e a área é a metade: **30**.

```figura
titulo: O terreno partido em triângulos
plano: -0.6 9 -0.6 6.8
altura: igual
poligono verde: 0 0 6 0 8 4 | 12 @ 5 1.4
poligono lilas: 0 0 8 4 3 6 | 18 @ 3.8 3.6
ponto ambar: 0 0
ponto ambar: 6 0
ponto ambar: 8 4
ponto ambar: 3 6
```

Cada linha da tabela é o dobro da área de um triângulo com um vértice na origem. O cadarço soma todos, com sinal, e o que sobra para fora se cancela.

> [!sim] A ordem é a da volta
>
> Se você listar os vértices fora de ordem, o polígono se cruza como um laço e a área sai errada. Rabisque e siga a cerca.

## Usar a área para achar um valor

**$(0, 0)$, $(6, 0)$ e $(2, k)$ formam um triângulo de área 15. Quanto é $k$?**

$\frac{|6k - 0|}{2} = 15$, então $|6k| = 30$ e $k = 5$ **ou** $k = -5$. São dois triângulos: um para cima, outro para baixo.

## Indo mais fundo: por que o xis

A caixa que envolve o paralelogramo de lados $(a, b)$ e $(c, d)$ mede $(a + c)$ por $(b + d)$. Tirando as sobras e simplificando, tudo se cancela, menos $ad - bc$. Essa conta em xis tem nome: é um **determinante**. Ele volta em Álgebra Linear como [medidor de área](/conceitos/o-que-o-determinante-mede), e em 3D como medidor de volume.

## Treine

**1.** Área de $(0, 0)$, $(5, 0)$, $(0, 4)$.

> [!resposta] Ver a resposta
>
> $\frac{20}{2} = 10$.

**2.** Área de $(2, 1)$, $(6, 3)$, $(4, 8)$.

> [!resposta] Ver a resposta
>
> $\vec{u} = (4, 2)$, $\vec{v} = (2, 7)$. $\frac{28 - 4}{2} = 12$.

**3.** Área do quadrilátero $(0, 0)$, $(4, 0)$, $(5, 3)$, $(1, 3)$.

> [!resposta] Ver a resposta
>
> Cadarço: $0 + 12 + (15 - 3) + 0 = 24$. Área 12.
