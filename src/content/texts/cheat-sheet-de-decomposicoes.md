> [!definicao]
>
> Uma página de **consulta**: como desmontar uma matriz em peças fáceis.

> [!analogia] O relógio aberto na mesa
>
> Fechado, só se vê o ponteiro. Desmontado, cada engrenagem faz uma coisa simples. Decompor é abrir o relógio, e as peças são sempre as mesmas: giros, esticadas e escadas.

```figura
titulo: A SVD em uma imagem
plano: -3.4 3.4 -2.4 2.4
altura: igual
controle: a 0.2 3 2.6 0.1
controle: b 0 2 0.9 0.1
controle: g 0 180 30 5
leitura: σ₁ = {a}, σ₂ = {b}, giro final {g}°
circulo neutro: 0 0 1
parametrica verde: a*cos(t)*cos(g*pi/180)-b*sen(t)*sen(g*pi/180) a*cos(t)*sen(g*pi/180)+b*sen(t)*cos(g*pi/180) 0 6.2832
seta ambar: 0 0 a*cos(g*pi/180) a*sen(g*pi/180)
seta lilas: 0 0 -b*sen(g*pi/180) b*cos(g*pi/180)
```

## Formas quadráticas

$q = \vec{x}^{\,T}A\vec{x}$, com o termo $xy$ dividido em duas metades.

| Autovalores | Formato |
| --- | --- |
| $+ +$ | [tigela](/conceitos/matrizes-positivas-definidas), elipse |
| $+ -$ | [sela](/conceitos/formas-quadraticas), hipérbole |
| $- -$ | morro |
| um zero | calha |

- Positiva definida: cantos com $\det > 0$ (Sylvester).
- [Eixos](/conceitos/conicas-com-autovalores): autovetores. Semieixos: $\frac{1}{\sqrt{\lambda}}$.

## As decomposições

| | Forma | Para |
| --- | --- | --- |
| [LU](/conceitos/decomposicao-lu) | $LU$ | sistemas |
| [Cholesky](/conceitos/decomposicao-de-cholesky) | $LL^T$ | positivas |
| [QR](/conceitos/decomposicao-qr) | $QR$ | ajustes |
| [espectral](/conceitos/teorema-espectral) | $QDQ^T$ | simétricas |
| [SVD](/conceitos/decomposicao-em-valores-singulares) | $U\Sigma V^T$ | todas |
| [polar](/conceitos/decomposicao-polar) | $QP$ | separar o giro |

[Qual usar?](/conceitos/qual-decomposicao-usar)

## SVD na mão

$\sigma_i = \sqrt{\lambda_i(A^TA)}$, $\;\vec{v}_i$ os autovetores, $\;\vec{u}_i = \frac{A\vec{v}_i}{\sigma_i}$. [Exemplo](/conceitos/calcular-uma-svd).

| Quero | Leia |
| --- | --- |
| posto | quantos $\sigma > 0$ |
| maior esticão | $\sigma_1$ |
| $\lvert\det\rvert$ | produto dos $\sigma$ |
| soma dos quadrados das casas | $\sum\sigma_i^2$ |
| [melhor posto $k$](/conceitos/aproximacao-de-posto-baixo) | as $k$ primeiras camadas |

## Pseudoinversa

$A^+ = V\Sigma^+U^T$. [Impossível](/conceitos/pseudoinversa): dá mínimos quadrados. Infinitas: dá a menor.

- Colunas independentes: $(A^TA)^{-1}A^T$.
- Linhas independentes: $A^T(AA^T)^{-1}$.

## Os erros mais caros

> [!nao] Os cinco de sempre
>
> A SVD perdoa muito, mas não isto.

- Pôr o coeficiente de $xy$ inteiro nas duas casas.
- Testar positividade só com o determinante final.
- Usar Cholesky em matriz não simétrica.
- Achar $U$ e $V$ em separado e errar os sinais.
- Inverter um $\sigma$ que era só ruído.

## Treine

**1.** $x^2 + 2xy + 5y^2$ é positiva definida?

> [!resposta] Ver a resposta
>
> Matriz $\begin{pmatrix} 1 & 1 \\ 1 & 5 \end{pmatrix}$. Cantos: $1 > 0$ e $1 \cdot 5 - 1 \cdot 1 = 4 > 0$: **sim**.

**2.** $\sigma = 6, 2$. $|\det|$ e condição?

> [!resposta] Ver a resposta
>
> $\lvert\det\rvert = 6 \cdot 2 =$ **$12$**.
>
> Condição: $\frac{6}{2} =$ **$3$**.

**3.** Cholesky de $\begin{pmatrix} 1 & 2 \\ 2 & 8 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $p = \sqrt{1} = 1$; $q = \frac{2}{1} = 2$; $r = \sqrt{8 - 2^2} = 2$.
>
> $$
> \begin{pmatrix} 1 & 0 \\ 2 & 2 \end{pmatrix}
> $$
