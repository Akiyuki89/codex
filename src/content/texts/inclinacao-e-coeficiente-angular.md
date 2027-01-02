> [!definicao]
>
> O **coeficiente angular** $m$ diz quanto a reta **sobe** para cada **1** que anda para a direita. Com dois pontos da reta:

$$
m = \frac{\text{subiu}}{\text{andou}} = \frac{y_2 - y_1}{x_2 - x_1}
$$

> [!analogia] A placa da serra
>
> “Declive de 6%.” Quer dizer: a cada 100 metros para a frente, a estrada desce 6. A placa não informa onde a serra começa nem quanto ela mede. Informa só o quanto ela é **íngreme**, em um número. O coeficiente angular é a placa da reta.

```figura
titulo: Um passo para a direita, m para cima
plano: -4 4.6 -4 4.6
altura: igual
controle: m -3 3 1.5 0.25
leitura: m = {m}   ângulo = {atan(m)*180/pi}°
curva verde: m*x
segmento neutro: 0 0 1 0 | 1 @ 0.5 -0.35*sinal(m+0.01)
segmento ambar: 1 0 1 m | m @ 1.4 m/2
```

## Passo a passo

**Reta por $(1, 2)$ e $(4, 8)$.**

### 1. Quanto subiu

$8 - 2 = 6$

### 2. Quanto andou

$4 - 1 = 3$

### 3. Divida

$m = \frac{6}{3} = 2$

### 4. Leia

Sobe 2 a cada 1 de lado

> [!nao] A mesma ordem em cima e embaixo
>
> Se começou por $y_2$ em cima, comece por $x_2$ embaixo. $\frac{8 - 2}{1 - 4} = -2$ está errado: uma reta que sobe não pode ter $m$ negativo.

## O que o número diz

| $m$ | A reta |
| --- | --- |
| positivo | sobe |
| negativo | desce |
| zero | deitada |
| grande | íngreme |
| não existe | em pé |

Na reta **em pé**, todos os pontos têm o mesmo $x$. Andou zero, e dividir por zero não dá. Não é “inclinação infinita”: ela simplesmente **não tem** $m$.

> [!nao] Zero e “não existe” são opostos
>
> A deitada tem $m = 0$, que é um número normal. A em pé não tem $m$. Trocar as duas é o erro clássico.

## O ângulo

O triângulo do desenho tem cateto oposto $m$ e adjacente 1. Então

$$
m = \tan\theta
$$

com $\theta$ medido a partir do eixo $x$.

```conta
Por que a inclinação é a tangente
\tan\theta = \frac{\text{cateto oposto}}{\text{cateto adjacente}} | a definição de tangente em um triângulo retângulo
\tan\theta = \frac{y_2 - y_1}{x_2 - x_1} | o cateto em pé é a subida, e o deitado é o avanço
\tan\theta = m | é a mesma divisão que define $m$
```

```conta
Três ângulos, três inclinações
\theta = 45°: \quad m = \tan 45° = 1 | sobe o mesmo que anda
\theta = 60°: \quad m = \tan 60° = \sqrt{3} \approx 1,73 | mais íngreme: sobe 1,73 por passo
\theta = 135°: \quad m = \tan 135° = -1 | passou de 90°: a reta desce
```

Se a reta desce, o ângulo passa de 90° e a tangente é negativa.

> [!atencao] Dobro do número não é o dobro do ângulo
>
> $m = 1$ dá 45°. $m = 2$ dá 63°, e não 90°. Para chegar a 90°, $m$ teria de crescer sem parar.

## Tanto faz o par de pontos

Escolha **quaisquer** dois pontos da mesma reta: a divisão dá sempre o mesmo resultado. Veja na reta que passa por $(1, 2)$, $(4, 8)$ e $(6, 12)$:

```conta
Três pares, um resultado
\frac{8 - 2}{4 - 1} = \frac{6}{3} = 2 | do primeiro ao segundo ponto
\frac{12 - 8}{6 - 4} = \frac{4}{2} = 2 | do segundo ao terceiro
\frac{12 - 2}{6 - 1} = \frac{10}{5} = 2 | do primeiro ao terceiro: o mesmo 2
```

E trocar a ordem dos pontos também não muda nada: $\frac{2 - 8}{1 - 4} = \frac{-6}{-3} = 2$. O menos de cima cancela com o de baixo.

Os triângulos ficam maiores ou menores, mas são [semelhantes](/conceitos/triangulos-e-semelhanca). Essa é a definição do que é ser reta: a inclinação não muda no caminho. Em uma curva, ela muda, e aí nasce a [derivada](/conceitos/o-que-e-a-derivada).

## Com unidades, vira uma taxa

Uma corrida de 2 km custou 11 reais; uma de 7 km custou 26.

```conta
Quanto custa cada quilômetro
26 - 11 = 15 | a diferença no preço, em reais
7 - 2 = 5 | a diferença na distância, em quilômetros
m = \frac{15}{5} = 3 | reais divididos por quilômetros: 3 reais por km
11 - 3 \cdot 2 = 5 | tire os 2 km da primeira corrida: sobra a taxa fixa, 5 reais
```

O coeficiente angular é o “**por**” da frase: reais **por** quilômetro, litros **por** minuto, pontos **por** partida.

## Treine

**1.** $m$ da reta por $(-1, 5)$ e $(3, -3)$.

> [!resposta] Ver a resposta
>
> Subiu: $-3 - 5 = -8$. Andou: $3 - (-1) = 4$.
>
> $$
> m = \frac{-8}{4} = -2
> $$
>
> **$-2$**: ela desce 2 por passo.

**2.** $m$ da reta por $(2, 4)$ e $(9, 4)$.

> [!resposta] Ver a resposta
>
> Subiu: $4 - 4 = 0$. Andou: $9 - 2 = 7$.
>
> $\frac{0}{7} = 0$.
>
> **$m = 0$**: a reta é deitada.

**3.** Uma rampa de cadeira de rodas sobe 50 cm em 6 metros. Quanto é $m$, em porcentagem?

> [!resposta] Ver a resposta
>
> Use a mesma unidade: 50 cm são $0,5$ m.
>
> $$
> m = \frac{0,5}{6} \approx 0,083
> $$
>
> Vezes 100: **8,3%**.
