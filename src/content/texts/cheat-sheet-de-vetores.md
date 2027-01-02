> [!definicao]
>
> Uma página de **consulta** para pontos e vetores no plano, com o link de cada assunto.

> [!analogia] A cola colada na capa do caderno
>
> Você já aprendeu cada item. Aqui ele aparece só com a fórmula, para achar em cinco segundos no meio de um exercício.

```figura
titulo: As quatro operações
plano: -0.8 7.4 -0.8 5.4
altura: igual
passo: Soma: ponta com cauda.
seta verde: 0 0 4 1
seta lilas: 4 1 6 4
seta ambar: 0 0 6 4
passo: Diferença: da ponta do segundo à ponta do primeiro.
seta verde: 0 0 5 2
seta lilas: 0 0 2 4
seta ambar: 2 4 5 2
passo: Número vezes vetor: a mesma linha, outro tamanho.
seta ambar: 0 0 6 4
seta verde: 0 0 3 2
passo: Projeção: a sombra.
seta verde: 0 0 2 4
seta neutro: 0 0 6 2
tracejado neutro: 2 4 3 1
seta ambar: 0 0 3 1
```

## Pontos

| O que | Fórmula |
| --- | --- |
| [distância](/conceitos/distancia-entre-dois-pontos) | $\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$ |
| [ponto médio](/conceitos/ponto-medio) | $\frac{A + B}{2}$ |
| [fração $t$ do caminho](/conceitos/dividir-um-segmento) | $A + t(B - A)$ |
| [baricentro](/conceitos/baricentro-de-um-triangulo) | $\frac{A + B + C}{3}$ |

Com $\vec{u} = B - A = (a, b)$ e $\vec{v} = C - A = (c, d)$:

- [área do triângulo](/conceitos/area-de-triangulo-por-coordenadas): $\frac{|ad - bc|}{2}$
- [alinhados](/conceitos/tres-pontos-alinhados): $ad - bc = 0$

## Vetores

| O que | Fórmula |
| --- | --- |
| [de $A$ a $B$](/conceitos/componentes-de-um-vetor) | $B - A$ |
| [com ângulo](/conceitos/componentes-de-um-vetor) | $r(\cos\theta, \operatorname{sen}\theta)$ |
| [soma](/conceitos/somar-e-subtrair-vetores) | $(a + c,\; b + d)$ |
| [escalar vezes vetor](/conceitos/multiplicar-vetor-por-numero) | $(ka,\; kb)$ |
| [módulo](/conceitos/modulo-de-um-vetor) | $\sqrt{a^2 + b^2}$ |
| [unitário](/conceitos/vetor-unitario) | $\frac{\vec{v}}{\lVert \vec{v} \rVert}$ |

## Produto escalar

$$
\vec{u} \cdot \vec{v} = ac + bd = \lVert \vec{u} \rVert \lVert \vec{v} \rVert \cos\theta
$$

| O que | Fórmula |
| --- | --- |
| [ângulo](/conceitos/angulo-entre-vetores) | $\cos\theta = \frac{\vec{u} \cdot \vec{v}}{\lVert \vec{u} \rVert \lVert \vec{v} \rVert}$ |
| [perpendiculares](/conceitos/vetores-paralelos-e-perpendiculares) | $ac + bd = 0$ |
| [paralelos](/conceitos/vetores-paralelos-e-perpendiculares) | $ad - bc = 0$ |
| [girar 90°](/conceitos/vetores-paralelos-e-perpendiculares) | $(-b, a)$ |
| [projeção em $\vec{v}$](/conceitos/projecao-de-um-vetor-em-outro) | $\frac{\vec{u} \cdot \vec{v}}{\vec{v} \cdot \vec{v}}\, \vec{v}$ |

## Regras que economizam conta

- $\vec{v} \cdot \vec{v} = \lVert \vec{v} \rVert^2$
- $\lVert k\vec{v} \rVert = |k| \lVert \vec{v} \rVert$
- $\lVert \vec{u} + \vec{v} \rVert^2 = \lVert \vec{u} \rVert^2 + 2\,\vec{u} \cdot \vec{v} + \lVert \vec{v} \rVert^2$
- $|\vec{u} \cdot \vec{v}| \leq \lVert \vec{u} \rVert \lVert \vec{v} \rVert$

## Que ferramenta usar

| A pergunta fala em… | Use |
| --- | --- |
| longe, perto, comprimento | módulo |
| meio, terço, razão | fração do caminho |
| ângulo, reto | produto escalar |
| mesma reta, área | conta em xis |
| sombra, “na direção de” | projeção |

## Os erros mais caros

> [!nao] Leia antes de entregar
>
> Todos já derrubaram gente que sabia a matéria.

- $4 - (-2) = 6$. Ponha parênteses.
- Tirar a raiz de cada parcela em vez da soma.
- Fazer $A - B$ quando se quer $\overrightarrow{AB}$.
- Esquecer a metade na área do triângulo.
- Trocar o teste de paralelo pelo de perpendicular.
- Medir o ângulo de um triângulo com setas que não saem do mesmo vértice.

## Treine

**1.** $A = (1, 2)$ e $B = (4, 6)$. Dê o vetor, o módulo e o ponto médio.

> [!resposta] Ver a resposta
>
> Vetor: $(4 - 1,\; 6 - 2) = (3, 4)$.
>
> Módulo: $\sqrt{9 + 16} = 5$.
>
> Meio: $\left(\frac{1 + 4}{2},\; \frac{2 + 6}{2}\right) = (2,5;\; 4)$.

**2.** $(4, -3)$ e $(6, 8)$: que ângulo formam?

> [!resposta] Ver a resposta
>
> $4 \cdot 6 + (-3) \cdot 8 = 24 - 24 = 0$.
>
> Produto escalar zero: **90°**.

**3.** Área do triângulo $(0, 0)$, $(4, 1)$, $(2, 5)$.

> [!resposta] Ver a resposta
>
> $\vec{u} = (4, 1)$ e $\vec{v} = (2, 5)$.
>
> $$
> \frac{|4 \cdot 5 - 1 \cdot 2|}{2} = \frac{20 - 2}{2} = \frac{18}{2}
> $$
>
> **9**.
