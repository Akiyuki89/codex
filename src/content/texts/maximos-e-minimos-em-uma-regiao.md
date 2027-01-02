> [!definicao]
>
> Em uma região **fechada**, que inclui a borda, e **limitada**, que não vai ao infinito, toda função contínua tem máximo e mínimo globais. Eles estão no **interior**, na **borda** ou nos **cantos**.

> [!analogia] O ponto mais alto do parque
>
> O parque é cercado. Onde fica o ponto mais alto? Pode ser no alto de um morro, lá dentro. Mas também pode estar **encostado na cerca**, com o morro continuando do outro lado. Quem só procura topos no meio volta para casa com a resposta errada. É preciso andar pela cerca toda e olhar os cantos.

```figura
titulo: Três lugares para procurar
plano: -0.7 4.6 -0.7 3.7
altura: igual
marcas: 1 1
poligono neutro: 0 0 4 0 0 3
passo: 1. Dentro: onde o gradiente é zero.
ponto verde: 1 1 | dentro @ 1.05 1.35
passo: 2. Na borda: em cada lado, os críticos de uma variável.
ponto lilas: 2 0
ponto lilas: 0 1.5
ponto lilas: 2 1.5
texto lilas: 2.8 1.9 | borda
passo: 3. Nos cantos: sempre.
ponto ambar: 0 0
ponto ambar: 4 0
ponto ambar: 0 3
texto ambar: 0.75 3.2 | cantos
```

## O roteiro

**$f(x, y) = x^2 + y^2 - 2x$, no quadrado $0 \le x \le 3$, $0 \le y \le 2$.**

### 1. Dentro

$2x - 2 = 0$ e $2y = 0$: $(1, 0)$, na borda

### 2. Lados

Um por um, com uma variável

### 3. Cantos

Os quatro

### 4. Compare

Maior e menor valor

**Os quatro lados:**

| Lado | Função | Críticos |
| --- | --- | --- |
| $y = 0$ | $x^2 - 2x$ | $x = 1$ |
| $y = 2$ | $x^2 - 2x + 4$ | $x = 1$ |
| $x = 0$ | $y^2$ | $y = 0$ |
| $x = 3$ | $y^2 + 3$ | $y = 0$ |

**Os valores:**

| Ponto | $f$ |
| --- | --- |
| $(1, 0)$ | $\mathbf{-1}$ |
| $(1, 2)$ | $3$ |
| $(0, 0)$ | $0$ |
| $(3, 0)$ | $3$ |
| $(0, 2)$ | $4$ |
| $(3, 2)$ | $\mathbf{7}$ |

Mínimo $-1$ em $(1, 0)$. Máximo $7$ em $(3, 2)$, um **canto**.

De onde vieram as linhas das duas tabelas:

```conta
Dois lados, com a conta aberta
y = 2: \; f = x^2 + 2^2 - 2x = x^2 - 2x + 4 | no lado de cima, o $y$ vale sempre 2
(x^2 - 2x + 4)' = 2x - 2 = 0 \Rightarrow x = 1 | derivada igual a zero, como em uma variável
f(1, 2) = 1 + 4 - 2 = 3 | o valor no suspeito
x = 3: \; f = 9 + y^2 - 6 = y^2 + 3 | no lado direito, o $x$ vale sempre 3
(y^2 + 3)' = 2y = 0 \Rightarrow y = 0 | caiu em um canto, $(3, 0)$
f(3, 2) = 9 + 4 - 6 = 7 | o outro canto desse lado, e o campeão
```

> [!sim] Não classifique, compare
>
> Aqui não é preciso saber se cada um é topo, vale ou sela. O maior número ganha.

## Borda inclinada

**No triângulo de vértices $(0, 0)$, $(4, 0)$, $(0, 4)$**, o lado inclinado é $y = 4 - x$. Substitua: a função passa a ter só o $x$, de 0 a 4. É um problema de [Cálculo 1](/conceitos/maximos-e-minimos).

```conta
O lado inclinado para $f = x^2 + y^2 - 2x$
f = x^2 + (4 - x)^2 - 2x | troque $y$ por $4 - x$
= x^2 + 16 - 8x + x^2 - 2x | abra o quadrado da diferença
= 2x^2 - 10x + 16 | junte os termos parecidos
4x - 10 = 0 \Rightarrow x = 2,5 | derivada igual a zero; então $y = 4 - 2,5 = 1,5$
f(2,5;\ 1,5) = 6,25 + 2,25 - 5 = 3,5 | o menor valor deste lado
f(4, 0) = 8 \qquad f(0, 4) = 16 | as pontas do lado: os cantos do triângulo
```

O outro canto é $f(0, 0) = 0$, e no lado de baixo está $f(1, 0) = -1$. No triângulo, o mínimo é $-1$ e o máximo é 16.

## Borda redonda

**$f(x, y) = x^2 - y^2 + 1$, no disco $x^2 + y^2 \le 4$.** Dentro: $2x = 0$ e $-2y = 0$ dão $(0, 0)$, valor 1. Na borda, use $x = 2\cos t$, $y = 2\operatorname{sen} t$:

```conta
Andar pela borda do disco
f = (2\cos t)^2 - (2\operatorname{sen} t)^2 + 1 | a função vista só na borda
= 4(\cos^2 t - \operatorname{sen}^2 t) + 1 | ponha o 4 em evidência
= 4\cos 2t + 1 | cosseno do arco dobro: $\cos^2 t - \operatorname{sen}^2 t = \cos 2t$
-1 \le \cos 2t \le 1 | o cosseno fica preso aí
-4 + 1 \le f \le 4 + 1 | multiplique por 4 e some 1: de $-3$ a 5
t = 0 \text{ ou } \pi: \; f = 5 | pontos $(2, 0)$ e $(-2, 0)$: **máximo**
t = \frac{\pi}{2} \text{ ou } \frac{3\pi}{2}: \; f = -3 | pontos $(0, 2)$ e $(0, -2)$: **mínimo**
```

O ponto de dentro é uma sela e perdeu para os dois.

Para bordas mais complicadas, há uma ferramenta própria: os [multiplicadores de Lagrange](/conceitos/multiplicadores-de-lagrange).

> [!nao] Esquecer os cantos
>
> Em cada lado, os cantos são as **pontas** do intervalo. Eles não aparecem como críticos, e costumam ser os vencedores.

> [!nao] Usar crítico de fora
>
> Se $\nabla f = 0$ em um ponto que não está na região, ignore-o. Confira sempre.

> [!atencao] Região aberta ou infinita
>
> Sem a borda, pode não haver máximo. $x + y$ no plano inteiro não tem. Estude o que acontece longe e perto da borda que falta.

## Indo mais fundo: por que a resposta gosta dos cantos

Se a função é **linear**, como $3x + 5y$, o gradiente é constante e nunca zero. Não há crítico em lugar nenhum. Sobre cada lado reto, ela também só sobe ou só desce. Conclusão: o máximo está sempre em um **canto**.

```conta
O máximo de $3x + 5y$ no triângulo $(0, 0)$, $(4, 0)$, $(0, 4)$
\nabla f = (3, 5) \ne (0, 0) | dentro, nenhum crítico
y = 4 - x: \; f = 3x + 20 - 5x = 20 - 2x | no lado inclinado, só desce quando $x$ cresce
f(0, 0) = 0 \quad f(4, 0) = 12 \quad f(0, 4) = 20 | sobram os cantos: o máximo é 20, em $(0, 4)$
```

Isso é uma indústria. “Com 40 horas de máquina, 60 kg de matéria e estes lucros por produto, quanto fabricar de cada?” é uma função linear em um polígono, e a resposta está em um dos vértices. Com milhares de produtos e restrições, o polígono tem milhares de dimensões e um número absurdo de cantos. Em 1947, **George Dantzig** criou o método **simplex**, que caminha de canto em canto, sempre melhorando. Companhias aéreas, refinarias e entregas funcionam com ele todos os dias. Chama-se **programação linear**, e a semente dela é a observação de que não há topo no meio de um plano inclinado.

## Treine

**1.** Máximo de $x + 2y$ no quadrado $0 \le x, y \le 1$.

> [!resposta] Ver a resposta
>
> A função é linear: o gradiente $(1, 2)$ nunca zera. Olhe só os cantos.
>
> $f(0, 0) = 0$, $f(1, 0) = 1$, $f(0, 1) = 2$, $f(1, 1) = 3$.
>
> Máximo **3**, em $(1, 1)$.

**2.** Extremos de $x^2 + y^2$ no disco $(x - 1)^2 + y^2 \le 4$.

> [!resposta] Ver a resposta
>
> Dentro: $2x = 0$ e $2y = 0$ dão $(0, 0)$. Está no disco, pois $(0 - 1)^2 + 0 = 1 \le 4$. Valor 0.
>
> Na borda: $x = 1 + 2\cos t$ e $y = 2\operatorname{sen} t$.
>
> $$
> 1 + 4\cos t + 4\cos^2 t + 4\operatorname{sen}^2 t = 5 + 4\cos t
> $$
>
> Vai de 1 a 9. O 9 é em $t = 0$, no ponto $(3, 0)$.
>
> **Mínimo 0** em $(0, 0)$, **máximo 9** em $(3, 0)$.

**3.** Quantos cantos e lados examinar em um triângulo?

> [!resposta] Ver a resposta
>
> O triângulo tem 3 vértices e 3 lados.
>
> **Três cantos e três lados**, além do interior.
