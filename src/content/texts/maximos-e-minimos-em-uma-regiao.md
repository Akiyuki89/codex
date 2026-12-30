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

> [!sim] Não classifique, compare
>
> Aqui não é preciso saber se cada um é topo, vale ou sela. O maior número ganha.

## Borda inclinada

**No triângulo de vértices $(0, 0)$, $(4, 0)$, $(0, 4)$**, o lado inclinado é $y = 4 - x$. Substitua: a função passa a ter só o $x$, de 0 a 4. É um problema de [Cálculo 1](/conceitos/maximos-e-minimos).

## Borda redonda

**$f(x, y) = x^2 - y^2 + 1$, no disco $x^2 + y^2 \le 4$.** Dentro: $(0, 0)$, valor 1. Na borda, use $x = 2\cos t$, $y = 2\operatorname{sen} t$:

$$
4\cos^2 t - 4\operatorname{sen}^2 t + 1 = 4\cos 2t + 1
$$

Vai de $-3$ a $5$. Máximo 5 em $(\pm 2, 0)$, mínimo $-3$ em $(0, \pm 2)$. O ponto de dentro é uma sela e perdeu para os dois.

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

Isso é uma indústria. “Com 40 horas de máquina, 60 kg de matéria e estes lucros por produto, quanto fabricar de cada?” é uma função linear em um polígono, e a resposta está em um dos vértices. Com milhares de produtos e restrições, o polígono tem milhares de dimensões e um número absurdo de cantos. Em 1947, **George Dantzig** criou o método **simplex**, que caminha de canto em canto, sempre melhorando. Companhias aéreas, refinarias e entregas funcionam com ele todos os dias. Chama-se **programação linear**, e a semente dela é a observação de que não há topo no meio de um plano inclinado.

## Treine

**1.** Máximo de $x + 2y$ no quadrado $0 \le x, y \le 1$.

> [!resposta] Ver a resposta
>
> Canto $(1, 1)$: 3.

**2.** Extremos de $x^2 + y^2$ no disco $(x - 1)^2 + y^2 \le 4$.

> [!resposta] Ver a resposta
>
> Mínimo 0 na origem, que está dentro. Máximo 9 em $(3, 0)$, o ponto mais distante.

**3.** Quantos cantos e lados examinar em um triângulo?

> [!resposta] Ver a resposta
>
> Três de cada, além do interior.
