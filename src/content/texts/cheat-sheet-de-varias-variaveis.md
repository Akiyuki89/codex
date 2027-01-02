> [!definicao]
>
> Uma página de **consulta** para o Cálculo em várias variáveis. Cada bloco leva ao tópico que explica o porquê.

> [!analogia] A mochila da trilha
>
> Na mochila vai só o que resolve problema no caminho: mapa, bússola, lanterna. Aqui, o mapa são as curvas de nível, a bússola é o gradiente, e a lanterna é a hessiana, que mostra se o lugar plano é topo, vale ou sela.

```figura
titulo: O mapa, a bússola e a trilha
plano: -3.2 3.2 -2.4 2.4
altura: igual
nivel neutro: 3-0.4*x^2-0.8*y^2 -1 0 1 2 2.7
passo: Curvas de nível: mesma altura.
circulo neutro: 0 0 0.05
texto neutro: 0 0.35 | topo
passo: Gradiente: a maior subida, em ângulo reto com a curva.
seta verde: 2 0.7746 1.2 0.155
ponto ambar: 2 0.7746
passo: Trilha obrigatória: o melhor ponto é onde ela só encosta.
curva lilas: 1.9365-0.5*x -0.8 3.1
ponto ambar: 1.291 1.291
```

## Derivadas

| Nome | Fórmula |
| --- | --- |
| [parcial](/conceitos/derivadas-parciais) | derive em $x$, com $y$ parado |
| [Schwarz](/conceitos/derivadas-parciais-de-segunda-ordem) | $f_{xy} = f_{yx}$ |
| [gradiente](/conceitos/gradiente-de-uma-funcao) | $\nabla f = (f_x, f_y)$ |
| [direcional](/conceitos/derivada-direcional) | $\nabla f \cdot \vec{u}$, com $\lVert \vec{u} \rVert = 1$ |
| [cadeia](/conceitos/regra-da-cadeia-em-varias-variaveis) | $f_x x' + f_y y'$ |
| [implícita](/conceitos/teorema-da-funcao-implicita) | $\frac{dy}{dx} = -\frac{F_x}{F_y}$ |
| [diferencial](/conceitos/diferencial-total) | $dz = f_x\, dx + f_y\, dy$ |

**[Plano tangente](/conceitos/plano-tangente):**

$$
z = f(a, b) + f_x(x - a) + f_y(y - b)
$$

## O que o gradiente diz

- Direção: a da **maior subida**.
- Tamanho: a inclinação nessa direção.
- Perpendicular às curvas de nível.
- Zero: ponto crítico.

## Classificar

$$
D = f_{xx}f_{yy} - f_{xy}^2
$$

| $D$ | $f_{xx}$ | Ponto |
| --- | --- | --- |
| $+$ | $+$ | mínimo |
| $+$ | $-$ | máximo |
| $-$ | – | sela |
| $0$ | – | não decide |

[Região fechada](/conceitos/maximos-e-minimos-em-uma-regiao): dentro, borda e cantos. Compare.

[Lagrange](/conceitos/multiplicadores-de-lagrange): $\nabla f = \lambda\nabla g$, junto com $g = c$.

## Limites

- Dois [caminhos](/conceitos/limites-em-varias-variaveis) que discordam: não existe.
- Para provar que existe: polares ou confronto.

## Integrais

| Coordenadas | $dA$ ou $dV$ |
| --- | --- |
| cartesianas | $dx\, dy\, dz$ |
| [polares](/conceitos/integrais-duplas-em-coordenadas-polares) | $r\, dr\, d\theta$ |
| [cilíndricas](/conceitos/coordenadas-cilindricas-e-esfericas) | $r\, dz\, dr\, d\theta$ |
| [esféricas](/conceitos/coordenadas-cilindricas-e-esfericas) | $\rho^2\operatorname{sen}\varphi\, d\rho\, d\varphi\, d\theta$ |
| [outras](/conceitos/jacobiano) | $\lvert J \rvert\, du\, dv$ |

| Quero | Integro |
| --- | --- |
| área ou volume | $1$ |
| massa | $\rho$ |
| centro de massa | $x\rho$, sobre a massa |
| inércia | $d^2\rho$ |
| média | $f$, sobre a área |

## Os erros mais caros

> [!nao] Leia antes de entregar
>
> O primeiro aparece em quase toda prova.

- Esquecer o $r$ ou o $\rho^2\operatorname{sen}\varphi$.
- Direcional com vetor que não mede 1.
- Trocar $dx\, dy$ sem redesenhar a região.
- Letra sobrando no limite de fora.
- Esquecer os cantos da região.
- Concluir limite testando só retas.

## Treine

**1.** Gradiente de $x^2 + 3xy$ em $(1, 1)$.

> [!resposta] Ver a resposta
>
> $f_x = 2x + 3y = 2 + 3 = 5$.
>
> $f_y = 3x = 3$.
>
> **$(5, 3)$**.

**2.** Classifique $(0, 0)$ em $x^2 - y^2$.

> [!resposta] Ver a resposta
>
> $f_{xx} = 2$, $f_{yy} = -2$ e $f_{xy} = 0$.
>
> $D = 2 \cdot (-2) - 0^2 = -4$.
>
> Negativo: **sela**.

**3.** $\iint e^{x^2 + y^2}\, dA$ no disco de raio 1.

> [!resposta] Ver a resposta
>
> Em polares, $e^{r^2}$, com o $r$ da área: $\int_0^1 e^{r^2} r\, dr$.
>
> Com $u = r^2$ e $r\, dr = \frac{du}{2}$:
>
> $$
> \frac{1}{2}\int_0^1 e^u\, du = \frac{e - 1}{2}
> $$
>
> Vezes $2\pi$: **$\pi(e - 1)$**, perto de 5,4.
