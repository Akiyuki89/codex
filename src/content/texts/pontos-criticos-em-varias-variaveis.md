> [!definicao]
>
> Um **ponto crítico** de $f(x, y)$ é onde $\nabla f = (0, 0)$, ou onde alguma parcial não existe. Além de topo e vale, há um terceiro tipo, a **sela**: máximo em uma direção e mínimo em outra.

> [!analogia] A sela do cavalo
>
> Sente-se na sela. Para a frente e para trás, ela **sobe**: você não escorrega. Para os lados, **desce**: é por onde passam as pernas. O ponto em que você está é plano, mas não é o mais alto nem o mais baixo. Também é assim a passagem entre duas montanhas: o ponto mais **baixo** da crista e o mais **alto** da estrada.

```figura
titulo: Os três tipos de lugar plano
plano: -3.2 3.2 -2.2 3.6
altura: igual
eixos: nenhum
passo: Topo: desce para todos os lados.
superficie verde: 2-0.35*(x^2+y^2) -1.9 1.9 -1.9 1.9
ponto3 ambar: 0 0 2 | topo
passo: Vale: sobe para todos os lados.
superficie lilas: 0.35*(x^2+y^2) -1.9 1.9 -1.9 1.9
ponto3 ambar: 0 0 0
passo: Sela: sobe em uma direção, desce na outra.
superficie neutro: 0.8+0.4*x^2-0.4*y^2 -1.9 1.9 -1.9 1.9
curva3 verde: t 0 0.8+0.4*t^2 -1.9 1.9
curva3 erro: 0 t 0.8-0.4*t^2 -1.9 1.9
ponto3 ambar: 0 0 0.8
```

## Achar

**$f(x, y) = x^3 - 3x + y^2$.**

### 1. Parciais

$f_x = 3x^2 - 3$ e $f_y = 2y$

### 2. As duas iguais a zero

$x^2 = 1$ e $y = 0$

### 3. Combine

$(1, 0)$ e $(-1, 0)$

### 4. Classifique

Próximo passo: a [hessiana](/conceitos/teste-da-hessiana)

```conta
O sistema, resolvido
f_x = 3x^2 - 3 = 0 | em $x$: $x^3$ vira $3x^2$, $-3x$ vira $-3$, e $y^2$ some
3x^2 = 3 \Rightarrow x^2 = 1 | passe o 3 e divida por 3
x = 1 \quad \text{ou} \quad x = -1 | dois números têm quadrado igual a 1
f_y = 2y = 0 \Rightarrow y = 0 | em $y$ só há uma saída
(1, 0) \quad \text{e} \quad (-1, 0) | cada $x$ se junta com o único $y$
```

As alturas: $f(1, 0) = 1 - 3 = -2$ e $f(-1, 0) = -1 + 3 = 2$.

## Por que o gradiente zera no topo

```conta
Um topo liso, visto por dois cortes
g(x) = f(x, b) | corte o terreno em pé, com $y = b$ parado
g(x) \le g(a) | se $(a, b)$ é topo do terreno, também é topo deste corte
g'(a) = 0 \Rightarrow f_x(a, b) = 0 | topo de função de uma variável: a tangente é horizontal
f_y(a, b) = 0 | o mesmo argumento no outro corte, com $x = a$ parado
```

## Quando o sistema é misturado

**$f(x, y) = x^3 + y^3 - 3xy$.**

```conta
Uma equação dentro da outra
f_x = 3x^2 - 3y = 0 \Rightarrow y = x^2 | passe o $3y$ e divida por 3
f_y = 3y^2 - 3x = 0 \Rightarrow x = y^2 | o mesmo na segunda
x = (x^2)^2 = x^4 | ponha o $y$ da primeira dentro da segunda
x^4 - x = 0 \Rightarrow x(x^3 - 1) = 0 | passe tudo para um lado e ponha $x$ em evidência
x = 0 \quad \text{ou} \quad x^3 = 1 \Rightarrow x = 1 | produto zero: um dos fatores é zero
x = 0 \Rightarrow y = 0 \qquad x = 1 \Rightarrow y = 1 | volte em $y = x^2$: os pontos são $(0, 0)$ e $(1, 1)$
```

Prova em $(1, 1)$: $3 \cdot 1 - 3 \cdot 1 = 0$ nas duas.

> [!nao] Dividir por x e perder uma solução
>
> De $x = x^4$, cortar o $x$ dá só $x = 1$. O ponto $(0, 0)$ some. **Fatore**, nunca corte uma letra que pode ser zero.

> [!nao] Zerar uma parcial só
>
> É preciso que as **duas** sejam zero **no mesmo ponto**. $f_x = 0$ sozinho é uma curva inteira.

## Olhar as direções

```conta
Dois caminhos pela origem em $f = x^3 + y^3 - 3xy$
y = x: \; f = x^3 + x^3 - 3x^2 = 2x^3 - 3x^2 | uma diagonal
x = 0,1: \; 0,002 - 0,03 = -0,028 < 0 | perto de zero o quadrado manda: **desce**
y = -x: \; f = x^3 - x^3 + 3x^2 = 3x^2 | a outra diagonal: os cubos se cancelam
x = 0,1: \; 3 \cdot 0,01 = 0,03 > 0 | **sobe**
f(0, 0) = 0 \Rightarrow \text{sela} | há vizinhos mais altos e vizinhos mais baixos
```

Isso serve de prova. Para mostrar que é sela, basta exibir **duas direções** que discordam.

## Reconhecer no mapa

| Curvas de nível em volta | Ponto |
| --- | --- |
| anéis, valores crescendo para dentro | topo |
| anéis, valores caindo para dentro | vale |
| um X | sela |

```figura
titulo: O mapa de x³ + y³ − 3xy
plano: -1.4 2.2 -1.4 2.2
altura: igual
marcas: 1 1
nivel neutro: x^3+y^3-3*x*y -0.9 -0.6 -0.3 0.3 0.8 1.6
nivel ambar: x^3+y^3-3*x*y 0
ponto lilas: 1 1 | vale @ 1 1.25
ponto erro: 0 0 | sela @ -0.35 0.3
```

> [!atencao] Bicos também contam
>
> $\sqrt{x^2 + y^2}$ não tem derivada na origem, e ali está o mínimo dela. Inclua os pontos em que uma parcial não existe.

## Indo mais fundo: em muitas dimensões, quase tudo é sela

Para um ponto crítico ser um **vale**, o terreno precisa subir em **todas** as direções. Com 2 variáveis, imagine sortear cada direção na moeda: sobe ou desce. A chance de as duas subirem é $\frac{1}{4}$. Com 10 variáveis, $\frac{1}{1024}$. Com um milhão, praticamente zero. A conta é grosseira, mas a conclusão vale: em dimensão alta, vale de verdade é raríssimo, e **sela** é a regra.

Isso mudou o jeito de pensar no treino de redes neurais. Por muito tempo, temia-se ficar preso em um vale ruim. Hoje se acredita que o obstáculo mais comum são as selas: lugares quase planos em que o progresso para, mas de onde **existe saída**, por alguma das muitas direções que descem. Um empurrãozinho aleatório costuma bastar para achá-la.

## Treine

**1.** Pontos críticos de $f = x^2 + y^2 - 4x + 6y$.

> [!resposta] Ver a resposta
>
> $f_x = 2x - 4 = 0$ dá $x = 2$.
>
> $f_y = 2y + 6 = 0$ dá $y = -3$.
>
> Um ponto só: **$(2, -3)$**.

**2.** Mostre que $(0, 0)$ é sela em $f = xy$.

> [!resposta] Ver a resposta
>
> É crítico: $f_x = y = 0$ e $f_y = x = 0$ na origem.
>
> Em $y = x$: $f = x \cdot x = x^2 > 0$, sobe.
>
> Em $y = -x$: $f = x \cdot (-x) = -x^2 < 0$, desce.
>
> Duas direções que discordam: **sela**.

**3.** Pontos críticos de $f = x^2 y - y$.

> [!resposta] Ver a resposta
>
> $f_y = x^2 - 1 = 0$ dá $x = 1$ ou $x = -1$.
>
> $f_x = 2xy = 0$: como $x$ não é zero, $y = 0$.
>
> **$(1, 0)$ e $(-1, 0)$**.
