> [!definicao]
>
> A distância do ponto $P = (x_0, y_0)$ à reta $ax + by + c = 0$ é

$$
d = \frac{|a x_0 + b y_0 + c|}{\sqrt{a^2 + b^2}}
$$

> [!analogia] Do quintal até a rua
>
> Você está no quintal e quer chegar à rua o mais rápido possível. Ninguém vai em diagonal: vai **de frente**, em ângulo reto. A distância até a rua é a desse caminho. Todos os outros são mais longos, mesmo que cheguem à mesma rua.

```figura
titulo: O caminho de frente é o mais curto
plano: -1 9 -1 7
altura: igual
controle: t 0 8 1 0.25
leitura: por aqui: {raiz((6-t)^2+(6-(0.5*t+0.5))^2)}   de frente: {raiz(1.25)*2}
curva neutro: 0.5*x+0.5
ponto verde: 6 6 | P @ 6.4 6.4
tracejado neutro: 6 6 7 4
segmento ambar: 6 6 t 0.5*t+0.5
ponto ambar: t 0.5*t+0.5
```

Procure o menor valor. Ele aparece em $t = 7$, quando o caminho âmbar cobre o tracejado, em ângulo reto.

## Passo a passo

**De $(5, 2)$ até $3x - 4y + 8 = 0$.**

### 1. Troque na equação

$15 - 8 + 8 = 15$

### 2. Tire o sinal

$|15| = 15$

### 3. Tamanho do normal

$\sqrt{9 + 16} = 5$

### 4. Divida

$d = 3$

> [!nao] Forma geral primeiro
>
> Com $y = 2x + 1$ não dá para sair trocando. Escreva $2x - y + 1 = 0$: $a = 2$, $b = -1$, $c = 1$. O $b$ é $-1$, e não 1.

## De onde vem

A seta $\vec{n} = (a, b)$ aponta de frente para a reta. Pegue um ponto $Q$ **qualquer** da reta e ligue até $P$. A distância é a [sombra](/conceitos/projecao-de-um-vetor-em-outro) dessa seta na direção do normal:

$$
d = \frac{|\overrightarrow{QP} \cdot \vec{n}|}{\lVert \vec{n} \rVert}
$$

Abra o numerador: $a x_0 + b y_0 - (a x_Q + b y_Q)$. Como $Q$ está na reta, o parêntese vale $-c$. Aparece $a x_0 + b y_0 + c$. O $Q$ some, e por isso podia ser qualquer um.

## O jeito longo, para comparar

Sem a fórmula, seriam três passos: achar a [perpendicular](/conceitos/retas-perpendiculares) por $P$, achar o cruzamento e medir a distância até ele. Dá o mesmo número, com o triplo de chances de errar. Use o jeito longo só quando pedirem **o ponto** mais próximo.

## A altura de um triângulo

**$A = (0, 0)$, $B = (8, 6)$, $C = (1, 7)$. Qual é a altura que sai de $C$?**

A base está na reta $AB$: $3x - 4y = 0$. A altura é a distância de $C$ até ela:

$$
h = \frac{|3 - 28|}{5} = 5
$$

A base mede 10, então a área é $\frac{10 \cdot 5}{2} = 25$. Confira com o xis: $\frac{|8 \cdot 7 - 6 \cdot 1|}{2} = 25$.

> [!sim] Sem as barras, o sinal informa o lado
>
> Dois pontos com sinais iguais estão do **mesmo lado** da reta. Sinais contrários: a reta passa entre eles. Um programa usa isso para saber se você cruzou a linha.

## Ao contrário

**Que pontos do eixo $x$ ficam a 2 da reta $3x + 4y - 6 = 0$?**

Com $(k, 0)$: $\frac{|3k - 6|}{5} = 2$, então $3k - 6 = \pm 10$. São dois: $k = \frac{16}{3}$ e $k = -\frac{4}{3}$, um de cada lado.

## Onde aparece

O corredor saiu da faixa? O corte da chapa está na tolerância? O dado está longe da linha de tendência? Todas são distâncias de ponto a reta. E o desenho simplificado de uma estrada no mapa também: tira-se o ponto que fica quase em cima da linha entre os vizinhos, porque ninguém nota a falta.

## Treine

**1.** De $(0, 0)$ a $3x + 4y - 20 = 0$.

> [!resposta] Ver a resposta
>
> $\frac{20}{5} = 4$.

**2.** De $(1, 5)$ a $y = 2x - 2$.

> [!resposta] Ver a resposta
>
> $2x - y - 2 = 0$: $\frac{|2 - 5 - 2|}{\sqrt{5}} = \sqrt{5} \approx 2,24$.

**3.** De $(7, 3)$ a $x = 2$.

> [!resposta] Ver a resposta
>
> $5$. De olho: é só o quanto anda de lado.
