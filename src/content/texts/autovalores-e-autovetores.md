> [!definicao]
>
> Um vetor $\vec{v} \neq \vec{0}$ é **autovetor** da matriz $A$ quando a matriz só o estica, encolhe ou vira:

$$
A\vec{v} = \lambda\vec{v}
$$

O número $\lambda$ (lambda) é o **autovalor**: o tanto que esticou.

> [!analogia] O globo que gira
>
> Gire um globo terrestre. Quase todo lugar do mapa anda. Mas há uma linha que fica no lugar: o **eixo**. Se você descobre o eixo, entende o giro inteiro. Autovetores são os eixos escondidos de uma matriz: as direções que ela respeita, no meio de tanta coisa que ela entorta.

```figura
titulo: Procure as direções que não entortam
plano: -4.4 4.4 -3.6 3.6
altura: igual
controle: g 0 180 20 5
leitura: v está a {g}°. As duas setas só se alinham em 45° e em 135°
segmento neutro: -4 -4 4 4
segmento neutro: -4 4 4 -4
seta verde: 0 0 cos(g*pi/180) sen(g*pi/180) | v
seta ambar: 0 0 2*cos(g*pi/180)+sen(g*pi/180) cos(g*pi/180)+2*sen(g*pi/180) | Av
circulo neutro: 0 0 1
```

A matriz da figura é $\begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$. A 45°, a seta sai **3 vezes** maior, na mesma direção. A 135°, sai igual. Em qualquer outro ângulo, entorta.

## Conferir é uma conta só

**$\vec{v} = (1, 1)$ é autovetor de $\begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$?**

### 1. Multiplique

$(2 + 1,\; 1 + 2) = (3, 3)$

### 2. É múltiplo de v?

$(3, 3) = 3(1, 1)$ ✓

### 3. Conclua

Sim, com $\lambda = 3$

E $(1, 0)$? Vira $(2, 1)$, que não é múltiplo. Não é autovetor.

## O que o número diz

| $\lambda$ | A seta |
| --- | --- |
| maior que 1 | cresce |
| igual a 1 | fica igual |
| entre 0 e 1 | encolhe |
| 0 | vira ponto |
| negativo | vira para trás |

## Lendo pelo desenho

- **[Espelho](/conceitos/escala-e-reflexao):** quem está na reta do espelho não muda ($\lambda = 1$); quem é perpendicular vira ($\lambda = -1$).
- **[Projeção](/conceitos/projecao-como-matriz):** quem está no plano fica ($1$); quem é perpendicular some ($0$).
- **[Giro](/conceitos/rotacao-com-matrizes) de 90°:** toda seta muda de direção. Não há autovetor **real**. Veja [autovalores complexos](/conceitos/autovalores-complexos).

> [!nao] O zero não conta como autovetor
>
> $A\vec{0} = \lambda\vec{0}$ vale para qualquer $\lambda$, e não diz nada. Por isso o vetor zero é excluído. Já o **autovalor** zero é permitido, e avisa que a matriz [esmaga](/conceitos/nucleo-e-imagem) alguma direção.

> [!sim] É uma direção, não uma seta
>
> Se $\vec{v}$ é autovetor, $5\vec{v}$ e $-\vec{v}$ também são, com o mesmo $\lambda$. Duas pessoas podem achar respostas diferentes e ambas certas.

## Por que todo mundo fala deles

Nas direções próprias, a matriz complicada vira **um número**. Aplicar cem vezes é $\lambda^{100}$. Com isso se responde: a população cresce ou some? O prédio balança em que ritmo? Que página da internet é a mais importante? A pergunta é sempre “o que acontece depois de muitas vezes”, e a resposta é sempre o maior autovalor.

## Treine

**1.** $(1, 2)$ é autovetor de $\begin{pmatrix} 1 & 2 \\ 4 & 3 \end{pmatrix}$?

> [!resposta] Ver a resposta
>
> $(5, 10) = 5(1, 2)$: **sim**, $\lambda = 5$.

**2.** Autovalores e autovetores de $\begin{pmatrix} 7 & 0 \\ 0 & -2 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $7$ em $(1, 0)$ e $-2$ em $(0, 1)$: a [diagonal](/conceitos/tipos-de-matrizes) mostra tudo.

**3.** $A\vec{v} = 3\vec{v}$. Quanto é $A^2\vec{v}$?

> [!resposta] Ver a resposta
>
> $9\vec{v}$.
