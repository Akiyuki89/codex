> [!definicao]
>
> Duas retas são **paralelas** quando têm a mesma [inclinação](/conceitos/inclinacao-e-coeficiente-angular) e nunca se tocam:

$$
m_1 = m_2 \quad\text{e}\quad n_1 \neq n_2
$$

> [!analogia] Duas corridas de aplicativo
>
> Os dois aplicativos cobram 2 reais por quilômetro. Um tem taxa fixa de 4 reais; o outro, de 7. Não importa a distância: a diferença é sempre **3 reais**. As duas retas sobem juntas, no mesmo ritmo, e nunca se encontram.

```figura
titulo: Mude só o n: a reta escorrega sem girar
plano: -5 5 -4.4 4.8
altura: igual
controle: n -4 4 3 0.5
leitura: y = 0,5x − 1   e   y = 0,5x + ({n})
curva neutro: 0.5*x-1
curva verde: 0.5*x+n
```

Em $n = -1$ as duas ficam uma em cima da outra: aí são a **mesma** reta.

## Achar a paralela por um ponto

**Paralela a $y = 3x - 1$ passando por $(2, 10)$.**

### 1. Copie o m

$m = 3$

### 2. Ponha o ponto

$10 = 3 \cdot 2 + n$

### 3. Resolva

$n = 4$

### 4. Resposta

$y = 3x + 4$

## Na forma geral

Copie $a$ e $b$; mude só o $c$. Paralela a $2x - 5y + 7 = 0$ por $(1, 3)$:

$$
2 \cdot 1 - 5 \cdot 3 + c = 0 \quad\Rightarrow\quad 2x - 5y + 13 = 0
$$

Faz sentido: $(a, b)$ é a seta [perpendicular](/conceitos/equacao-geral-da-reta) às duas. Se a seta é a mesma, a direção é a mesma.

## Paralela, igual ou concorrente?

| Comparação | As retas |
| --- | --- |
| $m$ diferentes | se cruzam em um ponto |
| $m$ iguais, $n$ diferentes | paralelas |
| $m$ iguais, $n$ iguais | são a mesma |

> [!nao] Arrume antes de comparar
>
> $2x + 4y = 6$ e $3x + 6y = 9$ parecem diferentes. Divida a primeira por 2 e a segunda por 3: as duas viram $x + 2y = 3$. São **a mesma** reta, e não paralelas.

## Retas em pé

$x = 2$ e $x = 9$ não têm $m$, então a regra não se aplica. Mas são paralelas, claro. Com a conta em xis não há exceção: $a_1 b_2 - a_2 b_1 = 0$ vale para todas.

## A distância entre duas paralelas

Como nunca se aproximam nem se afastam, a distância é **uma só**. Com $a$ e $b$ iguais nas duas equações:

$$
d = \frac{|c_1 - c_2|}{\sqrt{a^2 + b^2}}
$$

Entre $3x + 4y - 10 = 0$ e $3x + 4y + 15 = 0$: $\frac{25}{5} = 5$.

> [!nao] A diferença dos n não é a distância
>
> Entre $y = 0,5x + 3$ e $y = 0,5x - 1$ a diferença **na vertical** é 4. A distância de verdade, medida em ângulo reto, é $\frac{4}{\sqrt{1,25}} \approx 3,58$. Menor, porque o caminho mais curto é **atravessado**.

## Indo mais fundo: o postulado famoso

“Por um ponto fora de uma reta passa **uma única** paralela.” Euclides aceitou isso sem prova, por volta de 300 antes de Cristo. Por dois mil anos tentaram prová-lo, sem sucesso. No século XIX descobriu-se por quê: existem geometrias coerentes em que ele é **falso**. Na superfície de um globo, por exemplo, não há paralelas: dois meridianos saem do equador em ângulo reto, e se encontram no polo. No plano com coordenadas, ele vale: há um só $n$ que resolve.

## Treine

**1.** Paralela a $y = -2x + 1$ por $(3, 0)$.

> [!resposta] Ver a resposta
>
> $y = -2x + 6$.

**2.** $4x - 2y = 5$ e $y = 2x + 8$ são paralelas?

> [!resposta] Ver a resposta
>
> A primeira é $y = 2x - 2,5$. **Sim.**

**3.** Distância entre $6x + 8y = 10$ e $6x + 8y = 40$.

> [!resposta] Ver a resposta
>
> $\frac{30}{10} = 3$.
