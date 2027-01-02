> [!definicao]
>
> Uma página de **consulta** para o Cálculo Vetorial, com o link de cada assunto.

> [!analogia] O painel do piloto
>
> O piloto não relê o manual no meio do voo: olha o painel. Aqui estão os quatro instrumentos: para onde o vento empurra, se o ar se espalha, se ele gira e quanto atravessa a asa.

```figura
titulo: Ao longo ou através?
plano: -3 3 -2 2
altura: igual
campo neutro: 1 0.25*x 0.75
passo: Trabalho: o campo na direção do caminho.
parametrica ambar: t 0.5*sen(t) -2.4 2.4
seta verde: 0 0 0.95 0.45
passo: Fluxo: o campo que atravessa.
parametrica ambar: 0.35*sen(t) t -1.7 1.7
seta lilas: 0 0 1.05 -0.35
```

## As integrais

| Nome | Fórmula |
| --- | --- |
| [de linha, função](/conceitos/integral-de-linha-de-um-campo-escalar) | $\int f\, \lVert \vec{r}\,' \rVert\, dt$ |
| [trabalho](/conceitos/integral-de-linha-de-um-campo-vetorial) | $\int \vec{F} \cdot \vec{r}\,'\, dt$ |
| [de superfície](/conceitos/integrais-de-superficie) | $\iint f\, dS$ |
| [fluxo](/conceitos/fluxo-de-um-campo) | $\iint \vec{F} \cdot \vec{n}\, dS$ |

$$
dS = \lVert \vec{r}_u \times \vec{r}_v \rVert\, du\, dv \qquad \vec{n}\, dS = (\vec{r}_u \times \vec{r}_v)\, du\, dv
$$

## As derivadas

| Nome | Fórmula | Mede |
| --- | --- | --- |
| [gradiente](/conceitos/gradiente-de-uma-funcao) | $(f_x, f_y, f_z)$ | subida |
| [divergente](/conceitos/divergente) | $P_x + Q_y + R_z$ | espalhar |
| [laplaciano](/conceitos/propriedades-do-operador-nabla) | $f_{xx} + f_{yy} + f_{zz}$ | vizinhos |

**[Rotacional](/conceitos/rotacional),** que mede o giro:

$$
(R_y - Q_z,\;\; P_z - R_x,\;\; Q_x - P_y)
$$

**Sempre zero:** $\nabla \times \nabla f$ e $\nabla \cdot (\nabla \times \vec{F})$.

## Os teoremas

| Teorema | Troca |
| --- | --- |
| [de linha](/conceitos/teorema-fundamental-das-integrais-de-linha) | $\int \nabla f \cdot d\vec{r}$ por $f(B) - f(A)$ |
| [Green](/conceitos/teorema-de-green) | volta no plano por $\iint (Q_x - P_y)$ |
| [Stokes](/conceitos/teorema-de-stokes) | volta no espaço por fluxo do rotacional |
| [Gauss](/conceitos/teorema-de-gauss) | fluxo fechado por $\iiint \operatorname{div}$ |

## Conservativo?

- **Teste:** $Q_x = P_y$ no plano, ou rotacional zero no espaço, em região sem furos.
- **Potencial:** integre $P$ em $x$, derive em $y$, compare com $Q$.
- **Consequência:** não depende do caminho, e curva fechada dá zero.

## Percursos prontos

| Curva ou casca | Parametrização |
| --- | --- |
| segmento | $A + t(B - A)$ |
| círculo | $(R\cos t, R\operatorname{sen} t)$ |
| cilindro | $(R\cos u, R\operatorname{sen} u, v)$ |
| gráfico | $(u, v, g(u, v))$ |

Esfera: $dS = R^2\operatorname{sen}\varphi\, d\varphi\, d\theta$, com normal $\frac{(x, y, z)}{R}$.

## Os erros mais caros

> [!nao] Leia antes de entregar
>
> Metade deles é de sinal.

- Trocar $Q_x - P_y$ por $P_y - Q_x$.
- Não conferir o sentido da curva ou da normal.
- Usar Green, Stokes ou Gauss com um ponto ruim dentro.
- Aplicar Gauss em superfície aberta.
- Usar o potencial em campo que não é conservativo.
- Esquecer $\lVert \vec{r}\,' \rVert$ na integral de uma função.

## Treine

**1.** Divergente e rotacional de $(x, -y, 0)$.

> [!resposta] Ver a resposta
>
> Divergente: $1 - 1 + 0$ = **0**.
>
> Rotacional: $R_y - Q_z = 0$, $P_z - R_x = 0$ e $Q_x - P_y = 0 - 0 = 0$: **$(0, 0, 0)$**.

**2.** $\oint x\, dy$ em uma curva que cerca área 7.

> [!resposta] Ver a resposta
>
> $P = 0$ e $Q = x$: $Q_x - P_y = 1$.
>
> Por Green, $\iint 1\, dA$ é a área: **7**, no sentido anti-horário.

**3.** Fluxo de $(5x, 0, 0)$ para fora de um cubo de lado 2.

> [!resposta] Ver a resposta
>
> Divergente: $5 + 0 + 0 = 5$. Volume: $2^3 = 8$.
>
> Por Gauss, $5 \cdot 8$ = **40**.
