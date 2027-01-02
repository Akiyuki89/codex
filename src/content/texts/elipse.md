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

**$4x^2 + 9y^2 = 36$.** Do outro lado tem de ser **1**.

```conta
Dividir tudo por 36
\frac{4x^2}{36} + \frac{9y^2}{36} = \frac{36}{36} | divida **cada** termo
\frac{x^2}{9} + \frac{y^2}{4} = 1 | $\frac{4}{36} = \frac{1}{9}$ e $\frac{9}{36} = \frac{1}{4}$
a = \sqrt{9} = 3 \qquad b = \sqrt{4} = 2 | as raízes dos números de baixo
```

O 4 e o 9 **trocaram de lugar**: quem tinha o coeficiente maior ficou com o eixo menor.

## É um círculo esticado

Pegue o círculo de raio 1 e estique 5 vezes na horizontal e 3 na vertical. Pronto: é esta elipse. Isso explica três coisas de uma vez:

- se $a = b$, volta a ser [circunferência](/conceitos/equacao-reduzida-da-circunferencia);
- a área é $\pi a b$, porque a área $\pi$ foi multiplicada por 5 e por 3;
- para percorrê-la: $x = a\cos t$, $y = b\operatorname{sen} t$.

```conta
Do círculo de raio 1 para a elipse
X^2 + Y^2 = 1 | o círculo
x = 5X \qquad y = 3Y | cada ponto foi esticado: 5 vezes de lado, 3 vezes para cima
X = \frac{x}{5} \qquad Y = \frac{y}{3} | vire, para voltar ao ponto antigo
\left(\frac{x}{5}\right)^2 + \left(\frac{y}{3}\right)^2 = 1 | ponha no círculo
\frac{x^2}{25} + \frac{y^2}{9} = 1 | os quadrados de baixo: é a elipse do desenho
\text{Área} = \pi \cdot 5 \cdot 3 = 15\pi \approx 47,1 | a área $\pi$ foi multiplicada por 5 e por 3
```

> [!atencao] E o perímetro?
>
> Não tem fórmula fechada. O comprimento da elipse deu origem a uma família nova de integrais, as **elípticas**. Na prática se usa uma aproximação ou uma [série](/conceitos/usos-das-series).

## Está na curva?

Troque e compare com 1. Em $\frac{x^2}{25} + \frac{y^2}{9} = 1$:

- $(4;\; 1,8)$: $\frac{16}{25} + \frac{3,24}{9} = 0,64 + 0,36 = 1$. **Em cima.**
- $(3, 1)$: $0,36 + 0,11 = 0,47$. Menor que 1: **dentro**.

## Achar a equação

**Centro na origem, passa por $(6, 0)$ e $(0, 2)$.** Então $a = 6$ e $b = 2$: $\frac{x^2}{36} + \frac{y^2}{4} = 1$.

**Passa por $(4, 0)$ e $(2, 3)$.**

```conta
Achar os dois números de baixo
\frac{16}{a^2} + 0 = 1 \;\Rightarrow\; a^2 = 16 | o ponto $(4, 0)$ tem de caber
\frac{4}{16} + \frac{9}{b^2} = 1 | agora o ponto $(2, 3)$, com $a^2 = 16$
\frac{9}{b^2} = 1 - \frac{1}{4} = \frac{3}{4} | $\frac{4}{16} = \frac{1}{4}$; passe para o outro lado
b^2 = 9 \cdot \frac{4}{3} = 12 | inverta as duas frações e multiplique por 9
\frac{x^2}{16} + \frac{y^2}{12} = 1 | a elipse pedida
```

## Do barbante à equação

Com focos em $(\pm c, 0)$ e barbante de comprimento $2a$, a regra é

$$
\sqrt{(x + c)^2 + y^2} + \sqrt{(x - c)^2 + y^2} = 2a
$$

São duas raízes, e cada uma sai com um quadrado. Para caber, chame de $R$ a segunda: $R = \sqrt{(x - c)^2 + y^2}$.

```conta
Primeiro quadrado
\sqrt{(x + c)^2 + y^2} = 2a - R | passe a segunda raiz para a direita
(x + c)^2 + y^2 = 4a^2 - 4aR + R^2 | eleve os dois lados ao quadrado
(x + c)^2 + y^2 = 4a^2 - 4aR + (x - c)^2 + y^2 | $R^2$ é o que estava dentro da raiz
2cx = 4a^2 - 4aR - 2cx | abra os parênteses: $x^2$, $c^2$ e $y^2$ cancelam
4aR = 4a^2 - 4cx | deixe a raiz sozinha
aR = a^2 - cx | divida tudo por 4
```

```conta
Segundo quadrado
a^2R^2 = (a^2 - cx)^2 | eleve ao quadrado de novo
a^2(x^2 - 2cx + c^2 + y^2) = a^4 - 2a^2cx + c^2x^2 | abra os dois lados
a^2x^2 + a^2c^2 + a^2y^2 = a^4 + c^2x^2 | $-2a^2cx$ está dos dois lados: cancela
(a^2 - c^2)x^2 + a^2y^2 = a^2(a^2 - c^2) | junte os $x^2$ à esquerda, e $a^2$ em evidência à direita
b^2x^2 + a^2y^2 = a^2b^2 | chame $a^2 - c^2$ de $b^2$
\frac{x^2}{a^2} + \frac{y^2}{b^2} = 1 | divida tudo por $a^2b^2$
```

Com números, focos em $(\pm 4, 0)$ e barbante 10: $a = 5$, $c = 4$ e $b^2 = 25 - 16 = 9$. O ponto $(3;\; 2,4)$ tem de dar 10 no barbante:

```conta
Medir o barbante em $(3;\; 2,4)$
\frac{9}{25} + \frac{5,76}{9} = 0,36 + 0,64 = 1 | o ponto está na elipse; $2,4^2 = 5,76$
\sqrt{(3 + 4)^2 + 2,4^2} = \sqrt{54,76} = 7,4 | até o foco da esquerda
\sqrt{(3 - 4)^2 + 2,4^2} = \sqrt{6,76} = 2,6 | até o foco da direita
7,4 + 2,6 = 10 | o barbante inteiro
```

O que são $a$, $b$ e $c$ no desenho é assunto de [focos e eixos](/conceitos/focos-e-eixos-da-elipse).

## Treine

**1.** Até onde vai $\frac{x^2}{49} + \frac{y^2}{16} = 1$?

> [!resposta] Ver a resposta
>
> $a = \sqrt{49} = 7$ e $b = \sqrt{16} = 4$.
>
> De **$-7$ a $7$** na horizontal e de **$-4$ a $4$** na vertical.

**2.** Arrume $x^2 + 25y^2 = 25$.

> [!resposta] Ver a resposta
>
> Divida tudo por 25: $\frac{x^2}{25} + \frac{25y^2}{25} = 1$.
>
> $$
> \frac{x^2}{25} + \frac{y^2}{1} = 1
> $$
>
> $a = 5$ e $b = 1$: bem achatada.

**3.** Qual é a área dela?

> [!resposta] Ver a resposta
>
> A área é $\pi a b = \pi \cdot 5 \cdot 1$.
>
> **$5\pi \approx 15,7$**.
