> [!definicao]
>
> A **elipse** reúne os pontos cuja **soma** das distâncias a dois pontos fixos, os **focos**, é constante. Centrada na origem:

$$
\frac{x^2}{a^2} + \frac{y^2}{b^2} = 1
$$

> [!analogia] Dois pregos e um barbante
>
> Pregue dois pregos em uma tábua. Amarre neles um barbante **mais comprido** que a distância entre os dois. Estique com o lápis e dê a volta. O barbante não muda de tamanho, então a soma “do prego 1 ao lápis, do lápis ao prego 2” é sempre a mesma. O jardineiro faz canteiros assim.

```figura
titulo: O barbante nunca muda de tamanho
plano: -6 6 -4.2 4.2
altura: igual
controle: g 0 360 60 5
leitura: {raiz((5*cos(g*pi/180)+4)^2+9*sen(g*pi/180)^2)} + {raiz((5*cos(g*pi/180)-4)^2+9*sen(g*pi/180)^2)} = 10
parametrica neutro: 5*cos(t) 3*sen(t) 0 2*pi
segmento verde: -4 0 5*cos(g*pi/180) 3*sen(g*pi/180)
segmento lilas: 4 0 5*cos(g*pi/180) 3*sen(g*pi/180)
ponto neutro: -4 0
ponto neutro: 4 0
ponto ambar: 5*cos(g*pi/180) 3*sen(g*pi/180)
```

## Desenhar

**$\frac{x^2}{25} + \frac{y^2}{9} = 1$.**

### 1. Raiz de baixo do x

$a = 5$

### 2. Raiz de baixo do y

$b = 3$

### 3. Marque quatro pontos

$(\pm 5, 0)$ e $(0, \pm 3)$

### 4. Ligue com curva

Sem bicos

Por que esses pontos? Com $y = 0$ sobra $\frac{x^2}{25} = 1$, e $x = \pm 5$. O mesmo com o outro.

> [!nao] É a raiz
>
> O 25 está ao quadrado. A elipse vai até **5**, e não até 25.

## Arrumar antes de ler

**$4x^2 + 9y^2 = 36$.** Do outro lado tem de ser **1**: divida tudo por 36.

$$
\frac{x^2}{9} + \frac{y^2}{4} = 1
$$

$a = 3$, $b = 2$. O 4 e o 9 **trocaram de lugar**: quem tinha o coeficiente maior ficou com o eixo menor.

## É um círculo esticado

Pegue o círculo de raio 1 e estique 5 vezes na horizontal e 3 na vertical. Pronto: é esta elipse. Isso explica três coisas de uma vez:

- se $a = b$, volta a ser [circunferência](/conceitos/equacao-reduzida-da-circunferencia);
- a área é $\pi a b$, porque a área $\pi$ foi multiplicada por 5 e por 3;
- para percorrê-la: $x = a\cos t$, $y = b\operatorname{sen} t$.

> [!atencao] E o perímetro?
>
> Não tem fórmula fechada. O comprimento da elipse deu origem a uma família nova de integrais, as **elípticas**. Na prática se usa uma aproximação ou uma [série](/conceitos/usos-das-series).

## Está na curva?

Troque e compare com 1. Em $\frac{x^2}{25} + \frac{y^2}{9} = 1$:

- $(4;\; 1,8)$: $\frac{16}{25} + \frac{3,24}{9} = 0,64 + 0,36 = 1$. **Em cima.**
- $(3, 1)$: $0,36 + 0,11 = 0,47$. Menor que 1: **dentro**.

## Achar a equação

**Centro na origem, passa por $(6, 0)$ e $(0, 2)$.** Então $a = 6$ e $b = 2$: $\frac{x^2}{36} + \frac{y^2}{4} = 1$.

**Passa por $(4, 0)$ e $(2, 3)$.** $a^2 = 16$. Ponha o segundo: $\frac{4}{16} + \frac{9}{b^2} = 1$, então $\frac{9}{b^2} = \frac{3}{4}$ e $b^2 = 12$.

## Do barbante à equação

Com focos em $(\pm c, 0)$ e barbante de comprimento $2a$, a regra é

$$
\sqrt{(x + c)^2 + y^2} + \sqrt{(x - c)^2 + y^2} = 2a
$$

Passe uma raiz para o outro lado, eleve ao quadrado, simplifique, eleve de novo. As raízes somem e sobra a equação limpa, com $b^2 = a^2 - c^2$. O que são $a$, $b$ e $c$ no desenho é assunto de [focos e eixos](/conceitos/focos-e-eixos-da-elipse).

## Treine

**1.** Até onde vai $\frac{x^2}{49} + \frac{y^2}{16} = 1$?

> [!resposta] Ver a resposta
>
> De $-7$ a $7$ na horizontal e de $-4$ a $4$ na vertical.

**2.** Arrume $x^2 + 25y^2 = 25$.

> [!resposta] Ver a resposta
>
> $\frac{x^2}{25} + \frac{y^2}{1} = 1$: $a = 5$, $b = 1$. Bem achatada.

**3.** Qual é a área dela?

> [!resposta] Ver a resposta
>
> $5\pi \approx 15,7$.
