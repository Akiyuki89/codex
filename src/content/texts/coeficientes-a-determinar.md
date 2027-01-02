> [!definicao]
>
> Para resolver $ay'' + by' + cy = g(x)$, some duas partes:

$$
y = \underbrace{y_h}_{\text{resolve com zero}} + \underbrace{y_p}_{\text{resolve com } g}
$$

$y_p$ é achada por um **chute** com a mesma forma de $g$ e letras no lugar dos números.

> [!analogia] Copiar o sotaque
>
> Alguém fala com você cantando. A resposta mais natural sai no mesmo ritmo. Um sistema linear faz igual: empurrado por um seno, responde com seno. Por uma exponencial, com exponencial. O que não se sabe é a **intensidade** da resposta. São os coeficientes a determinar.

```figura
titulo: O começo depende da partida. O fim, só da força
plano: -0.5 14 -3 4
altura: 300
marcas: 2 1
controle: p -2.5 3.5 2 0.5
leitura: começa em {p}; depois, todas iguais
tracejado ambar: 0 0 14 0
curva neutro: 1.5*sen(x) 0 14
curva verde: 1.5*sen(x)+p*exp(-0.4*x) 0 14
ponto lilas: 0 p
```

```conta
Por que basta somar as duas partes
y = y_h + y_p | ponha a soma no lado esquerdo da equação
(ay_h'' + by_h' + cy_h) + (ay_p'' + by_p' + cy_p) | derivada de soma é soma de derivadas: separe
0 + g(x) = g(x) | a primeira parte dá zero, a segunda dá $g$
```

E $y_h$ traz as duas constantes, que se ajustam à partida.

## A tabela dos chutes

| $g(x)$ | Chute para $y_p$ |
| --- | --- |
| $5$ | $A$ |
| $4x$ | $Ax + B$ |
| $x^2$ | $Ax^2 + Bx + C$ |
| $e^{3x}$ | $Ae^{3x}$ |
| $\operatorname{sen} 2x$ ou $\cos 2x$ | $A\cos 2x + B\operatorname{sen} 2x$ |

Produto de dois tipos: produto dos chutes. Soma de dois tipos: faça **cada um** e some.

## O roteiro

**$y'' - 3y' + 2y = 4x$.**

### 1. Homogênea

$r = 1$ e $r = 2$: $y_h = C_1 e^x + C_2 e^{2x}$

### 2. Chute

$y_p = Ax + B$, $y_p' = A$, $y_p'' = 0$

### 3. Substitua

$-3A + 2Ax + 2B = 4x$

### 4. Compare

$2A = 4$ e $-3A + 2B = 0$: $A = 2$, $B = 3$

### 5. Some

$y = C_1 e^x + C_2 e^{2x} + 2x + 3$

```conta
Os passos, abertos
r^2 - 3r + 2 = (r - 1)(r - 2) = 0 | a característica da homogênea: $r = 1$ e $r = 2$
0 - 3A + 2(Ax + B) = 4x | ponha $y_p'' = 0$, $y_p' = A$ e $y_p = Ax + B$
\verde{2A}\,x + \lilas{(-3A + 2B)} = \verde{4}\,x + \lilas{0} | junte o que tem $x$ e o que não tem
\verde{2A = 4} \Rightarrow A = 2 | os números ao lado de $x$ têm de ser iguais
\lilas{-3 \cdot 2 + 2B = 0} \Rightarrow B = 3 | e os números soltos também
y_p = 2x + 3 | prova: $0 - 3 \cdot 2 + 2(2x + 3) = -6 + 4x + 6 = 4x$
```

> [!nao] Chutar só o termo que aparece
>
> Para $4x$, o chute é $Ax + B$, mesmo sem número solto. Para $\operatorname{sen}$, ponha **também** o cosseno: a derivada o traz.

## Com seno

**$y'' - 3y' + 2y = 10\operatorname{sen} x$.** Chute $y_p = A\cos x + B\operatorname{sen} x$.

```conta
Derivar e substituir
y_p' = -A\operatorname{sen} x + B\cos x | derivada do cosseno é menos seno
y_p'' = -A\cos x - B\operatorname{sen} x | derive de novo
\cos x: \; -A - 3B + 2A = A - 3B | o que sobra de cosseno em $y'' - 3y' + 2y$
\operatorname{sen} x: \; -B + 3A + 2B = 3A + B | o que sobra de seno
(A - 3B)\cos x + (3A + B)\operatorname{sen} x = 10\operatorname{sen} x | a equação inteira
```

```conta
Comparar
A - 3B = 0 \Rightarrow A = 3B | à direita não há cosseno
3 \cdot 3B + B = 10 \Rightarrow B = 1 | o seno: $3A + B = 10$, com $A = 3B$
A = 3 | volte
y_p = 3\cos x + \operatorname{sen} x | a resposta ao empurrão
```

## Quando o chute falha: multiplique por x

**$y'' - 3y' + 2y = e^x$.** O chute $Ae^x$ dá $(A - 3A + 2A)e^x = 0$. Impossível ser $e^x$. O motivo: $e^x$ **já resolve** a homogênea. Conserto: $y_p = Axe^x$.

```conta
Com o $x$ a mais
y_p' = Ae^x + Axe^x = A(1 + x)e^x | regra do produto
y_p'' = Ae^x + A(1 + x)e^x = A(2 + x)e^x | produto de novo
A\,[(2 + x) - 3(1 + x) + 2x]\,e^x = e^x | substitua e ponha $Ae^x$ em evidência
A\,[2 - 3 + x - 3x + 2x] = A \cdot (-1) | os termos com $x$ somem; sobra um número
-A = 1 \Rightarrow A = -1 | compare com o lado direito
y_p = -xe^x | a particular
```

> [!sim] Regra do x
>
> Compare o chute com $y_h$. Se há repetição, multiplique por $x$. Se **ainda** há, por $x^2$. É o que acontece fisicamente na [ressonância](/conceitos/ressonancia).

## Condições iniciais: só no fim

Escreva $y = y_h + y_p$ **inteira**, e só então use $y(0)$ e $y'(0)$ para achar $C_1$ e $C_2$.

```conta
O primeiro exemplo, com $y(0) = 3$ e $y'(0) = 1$
y = C_1e^x + C_2e^{2x} + 2x + 3 | a soma inteira
y(0) = C_1 + C_2 + 3 = 3 \Rightarrow C_2 = -C_1 | a posição
y' = C_1e^x + 2C_2e^{2x} + 2 | derive tudo, até a particular
y'(0) = C_1 + 2C_2 + 2 = 1 \Rightarrow C_1 + 2C_2 = -1 | a velocidade
C_1 - 2C_1 = -1 \Rightarrow C_1 = 1,\; C_2 = -1 | use $C_2 = -C_1$
y = e^x - e^{2x} + 2x + 3 | prova: $y(0) = 1 - 1 + 3 = 3$ e $y'(0) = 1 - 2 + 2 = 1$
```

> [!nao] Usar as condições em $y_h$
>
> Quem vale $y(0)$ é a soma. Usar cedo demais é o erro mais caro deste método.

## Quando não serve

Só funciona se $g$ é feita de polinômio, exponencial, seno e cosseno. Essas famílias são **fechadas**: derivando, você não sai delas. Já $\frac{1}{x}$ ou $\tg x$ geram termos novos sem parar. Aí use [variação de parâmetros](/conceitos/variacao-de-parametros).

## Transiente e permanente

Com amortecimento, $y_h$ **some** com o tempo: é o **transiente**. $y_p$ fica: é o **regime permanente**. Um motor, ao ligar, treme de um jeito e depois assume o ritmo dele. O começo é $y_h$. O resto da vida é $y_p$.

## Indo mais fundo: por que um seno sai seno

Ponha uma nota pura em **qualquer** sistema linear: uma parede, um amplificador, uma sala. Sai a mesma nota. Muda o volume e o atraso, nunca a **frequência**. Só os senos, e as exponenciais, têm essa propriedade. Uma onda quadrada entra e sai deformada.

É por isso que caixas de som têm um gráfico de “resposta em frequência”: para cada nota, quanto ela aumenta ou abafa. São as constantes $A$ e $B$ deste método, medidas para milhares de senos. E, como todo som é uma [soma de senos](/conceitos/series-de-fourier), esse gráfico diz como a caixa responde a **qualquer** música. Um aparelho que cria notas que não estavam na entrada **não é** linear, e isso tem nome: distorção. Os guitarristas pagam caro por ela.

## Treine

**1.** Chute para $y'' + y = 3e^{2x}$. Ache o valor.

> [!resposta] Ver a resposta
>
> Chute $y_p = Ae^{2x}$, com $y_p'' = 4Ae^{2x}$.
>
> $4Ae^{2x} + Ae^{2x} = 3e^{2x}$, então $5A = 3$.
>
> $A = \frac{3}{5}$: **$y_p = \frac{3}{5}e^{2x}$**.

**2.** Chute para $y'' + y = \cos x$.

> [!resposta] Ver a resposta
>
> A homogênea $y'' + y = 0$ tem $r = \pm i$, com $y_h = C_1\cos x + C_2\operatorname{sen} x$.
>
> O chute normal repetiria $y_h$ e daria zero. Multiplique por $x$.
>
> **$y_p = x(A\cos x + B\operatorname{sen} x)$**. Fazendo a conta, $A = 0$ e $B = \frac{1}{2}$.

**3.** Particular de $y'' + 4y = 8$.

> [!resposta] Ver a resposta
>
> O lado direito é constante: chute $y_p = A$, com $y_p'' = 0$.
>
> $0 + 4A = 8$, então $A = 2$: **$y_p = 2$**.
