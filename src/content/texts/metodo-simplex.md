> [!definicao]
>
> O **simplex** resolve problemas de [programação linear](/conceitos/programacao-linear): maximizar uma conta linear respeitando limites lineares. Ele pula de **canto em canto** da região permitida, sempre melhorando.

> [!analogia] Subir a montanha pelas arestas
>
> A região é um cristal cheio de faces. Você está em um canto e só pode andar pelas arestas. Escolhe uma que **sobe** e vai até o próximo canto. Repete. Quando todas as arestas descem, você está no topo, e não só ali perto: em um cristal, topo local é topo de tudo.

```figura
titulo: De canto em canto
plano: -0.8 7.4 -0.8 6.4
altura: igual
passo: Começamos no canto (0, 0): lucro 0.
poligono verde: 0 0 4 0 4 2 2 4 0 4
ponto ambar: 0 0
passo: Aumente y, que rende mais. Bateu no limite: (0, 4), lucro 20.
poligono verde: 0 0 4 0 4 2 2 4 0 4
segmento ambar: 0 0 0 4
ponto ambar: 0 4 | 20 @ -0.4 4.5
passo: Agora aumente x: (2, 4), lucro 26.
poligono verde: 0 0 4 0 4 2 2 4 0 4
segmento ambar: 0 0 0 4
segmento ambar: 0 4 2 4
ponto ambar: 2 4 | 26 @ 2.4 4.6
passo: Os vizinhos (0, 4) e (4, 2) são piores. Acabou.
poligono verde: 0 0 4 0 4 2 2 4 0 4
segmento ambar: 0 0 0 4
segmento ambar: 0 4 2 4
segmento lilas: -0.8 5.68 7.4 0.76
ponto ambar: 2 4 | 26 @ 2.4 4.6
ponto neutro: 4 2 | 22 @ 4.6 2.4
```

## O problema

**Lucro $3x + 5y$, com $x \leq 4$, $y \leq 4$, $x + y \leq 6$, e nada negativo.**

## Variáveis de folga

Transforme cada limite em igualdade, com uma letra que mede **quanto sobrou**:

$$
\begin{cases} x + s_1 = 4 \\ y + s_2 = 4 \\ x + y + s_3 = 6 \end{cases}
$$

São 5 letras e 3 equações. Em cada **canto**, duas letras valem zero, e o resto sai do sistema. No canto $(0, 0)$, são $x$ e $y$ que valem zero.

## Passo a passo

### 1. Quem entra?

$y$: rende 5 por unidade, mais que $x$

### 2. Até onde?

$y \leq 4$ (de $s_2$) e $y \leq 6$ (de $s_3$): para em **4**, e $s_2$ vira zero

### 3. Reescreva o lucro

$y = 4 - s_2$, então $3x + 5(4 - s_2) = 20 + 3x - 5s_2$

### 4. De novo: entra x

$x \leq 4$ e $x \leq 6 - 4 = 2$: para em **2**, e $s_3$ vira zero

### 5. Reescreva

$x = 2 + s_2 - s_3$: lucro $= 26 - 2s_2 - 3s_3$

### 6. Pare

os dois coeficientes são negativos: aumentar $s_2$ ou $s_3$ só **piora**

O passo 5, com a conta inteira:

```conta
Reescrever o lucro com as folgas
x = 6 - y - s_3 | o terceiro limite, com o $x$ isolado
= 6 - (4 - s_2) - s_3 | troque $y$ por $4 - s_2$
= 2 + s_2 - s_3 | $6 - 4 = 2$; menos com menos dá mais
20 + 3(2 + s_2 - s_3) - 5s_2 | ponha no lucro do passo 3
= 26 + 3s_2 - 3s_3 - 5s_2 | $20 + 6 = 26$
= 26 - 2s_2 - 3s_3 | junte os $s_2$: $3 - 5 = -2$
```

O lucro máximo é **26**, em $(2, 4)$. A última linha é uma **prova**: como $s_2, s_3 \geq 0$, nenhum ponto passa de 26.

Cada troca é um pivô de [escalonamento](/conceitos/escalonamento). O simplex é escalonar com uma bússola.

> [!nao] O menor limite manda
>
> No passo 2, parar em 6 violaria $y \leq 4$. Entre os limites, vale sempre o **menor**. Errar isso leva para fora da região.

## Os preços escondidos

Leia de novo $26 - 2s_2 - 3s_3$. Se o terceiro limite passar de 6 para 7, o lucro sobe **3**. Se o segundo passar de 4 para 5, sobe **2**. O primeiro, com folga, não vale nada. São os **preços-sombra**: o máximo que compensa pagar por uma unidade a mais de cada recurso.

Eles resolvem um segundo problema, o **dual**: minimizar $4p_1 + 4p_2 + 6p_3$. Com $(0, 2, 3)$: $8 + 18 = 26$. O mesmo número. Que os dois sempre se encontram é um dos teoremas mais bonitos da área.

```conta
Por que o dual dá um teto para o lucro
p_1 + p_3 \geq 3, \quad p_2 + p_3 \geq 5 | os preços precisam cobrir o que $x$ e $y$ rendem
3x + 5y \leq (p_1 + p_3)x + (p_2 + p_3)y | troque 3 e 5 por números maiores ou iguais
= p_1x + p_2y + p_3(x + y) | arrume por preço
\leq 4p_1 + 4p_2 + 6p_3 | use os três limites: $x \leq 4$, $y \leq 4$, $x + y \leq 6$
(0, 2, 3):\; 0 + 8 + 18 = 26 | $0 + 3 = 3$ e $2 + 3 = 5$: esses preços servem
\text{lucro} \leq 26 | nenhum plano passa disso, e $(2, 4)$ chega lá
```

## Situações estranhas

| O que acontece | Quer dizer |
| --- | --- |
| nada limita quem entra | lucro **infinito**: falta um limite |
| não há canto inicial | limites impossíveis juntos |
| coeficiente final zero | há **várias** soluções ótimas |

> [!sim] Por que é tão bom
>
> Com 50 letras e 100 limites pode haver trilhões de trilhões de cantos. O simplex costuma visitar algumas centenas. Existem casos feitos de propósito em que ele passa por todos, mas na vida real quase nunca aparecem.

## Quem usa

Companhias aéreas (que avião em que rota), refinarias (que mistura), hospitais (quem trabalha em que turno), entregas. George Dantzig o criou em 1947, para planejar abastecimento.

## Treine

**1.** Quantas letras de folga para 7 limites?

> [!resposta] Ver a resposta
>
> $7$.

**2.** Lucro $x + y$ na mesma região. Qual é o máximo e onde?

> [!resposta] Ver a resposta
>
> Entra $y$ até 4, e depois $x$ até 2: lucro $2 + 4 = 6$.
>
> Com as folgas, $x + y = 6 - s_3$. O $s_2$ nem aparece: o coeficiente dele é **zero**, sinal de várias soluções.
>
> Máximo **$6$**, em **todo** o lado entre $(2, 4)$ e $(4, 2)$.

**3.** Preço-sombra zero em um recurso. Compro mais dele?

> [!resposta] Ver a resposta
>
> **Não**. Preço zero quer dizer que há folga: o recurso está sobrando.
>
> No exemplo, em $(2, 4)$, $s_1 = 4 - 2 = 2$. Aumentar o limite de $x$ não muda nada.
