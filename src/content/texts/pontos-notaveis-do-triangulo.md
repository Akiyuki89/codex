> [!definicao]
>
> Em todo triângulo, cada família de três retas se encontra em **um** ponto:

| Ponto | Cruzamento das |
| --- | --- |
| **baricentro** $G$ | medianas |
| **circuncentro** $O$ | mediatrizes |
| **incentro** $I$ | bissetrizes |
| **ortocentro** $H$ | alturas |

> [!analogia] Onde fica o centro da cidade?
>
> Depende do que você quer. Uma antena que alcance igualmente três bairros vai no **circuncentro**. Uma praça à mesma distância de três avenidas, no **incentro**. O ponto em que o mapa de papelão se equilibra no dedo é o **baricentro**. Não existe “o” centro: existe centro **para quê**.

```figura
titulo: Mova o canto de cima
plano: -1.4 7.4 -2.4 6.4
altura: igual
controle: a 0.5 5.5 1.5 0.5
controle: b 2 6 4.5 0.5
leitura: G, O e H ficam sempre na mesma reta
poligono neutro: 0 0 6 0 a b
segmento ambar: 3 (b*b+a*a-6*a)/(2*b) a a*(6-a)/b
ponto verde: (6+a)/3 b/3 | G
ponto lilas: 3 (b*b+a*a-6*a)/(2*b) | O
ponto erro: a a*(6-a)/b | H
```

## Calcular os quatro

**Triângulo $A(0, 0)$, $B(6, 0)$, $C(0, 8)$.** Lados: $a = BC = 10$, $b = CA = 8$, $c = AB = 6$.

### 1. Baricentro: a média

$G = \left(2, \frac{8}{3}\right)$

### 2. Circuncentro: duas mediatrizes

$x = 3$ e $y = 4$: $O = (3, 4)$

### 3. Ortocentro: duas alturas

os próprios catetos: $H = (0, 0)$

### 4. Incentro: média com pesos dos lados

$I = \frac{aA + bB + cC}{a + b + c} = \frac{(48, 48)}{24} = (2, 2)$

O incentro está a 2 dos três lados: é o centro do círculo **inscrito**, de raio 2. O circuncentro está a 5 dos três cantos: centro do **circunscrito**.

> [!nao] Os pesos são os lados opostos
>
> $A$ leva o peso $a$, que é o lado **em frente** a $A$. Trocar isso é o erro clássico.

## Onde cada um cai

| Triângulo | $G$ e $I$ | $O$ e $H$ |
| --- | --- | --- |
| todos agudos | dentro | dentro |
| retângulo | dentro | na borda |
| um obtuso | dentro | **fora** |

No retângulo, $O$ é o meio da hipotenusa e $H$ é o canto reto. No equilátero, os quatro são o **mesmo** ponto.

## A reta de Euler

Em todo triângulo que não é equilátero, $O$, $G$ e $H$ estão alinhados, com

$$
\overrightarrow{OH} = 3\,\overrightarrow{OG}
$$

No exemplo: $\overrightarrow{OG} = \left(-1, -\frac{4}{3}\right)$ e $\overrightarrow{OH} = (-3, -4)$ ✓. Ninguém tinha notado em dois mil anos de geometria, até Euler, em 1765, fazer as contas com **coordenadas**. O incentro, em geral, não entra nela.

## Por que três retas se cruzam em um ponto?

Duas sempre se cruzam. A terceira é a surpresa. Nas mediatrizes, veja: no cruzamento de duas, a distância a $A$ é igual à de $B$, e à de $C$. Então $A$ e $C$ também empatam, e o ponto está na **terceira**. Nas bissetrizes, a mesma frase, com lados no lugar de cantos.

> [!sim] As áreas contam o peso
>
> $G$ parte o triângulo em três de áreas iguais. $I$, em três proporcionais aos lados. Todos os “centros” são pesos nos cantos: [coordenadas baricêntricas](/conceitos/coordenadas-baricentricas).

## Treine

**1.** Circuncentro de $(0, 0)$, $(4, 0)$, $(0, 2)$.

> [!resposta] Ver a resposta
>
> Meio da hipotenusa: $(2, 1)$.

**2.** $O = (0, 0)$ e $G = (1, 2)$. Quem é $H$?

> [!resposta] Ver a resposta
>
> $(3, 6)$.

**3.** Onde pôr um poço à mesma distância de três casas?

> [!resposta] Ver a resposta
>
> No **circuncentro**.
