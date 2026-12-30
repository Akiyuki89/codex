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

> [!nao] Chutar só o termo que aparece
>
> Para $4x$, o chute é $Ax + B$, mesmo sem número solto. Para $\operatorname{sen}$, ponha **também** o cosseno: a derivada o traz.

## Com seno

**$y'' - 3y' + 2y = 10\operatorname{sen} x$.** Chute $A\cos x + B\operatorname{sen} x$. Substituindo e juntando:

$$
(A - 3B)\cos x + (3A + B)\operatorname{sen} x = 10\operatorname{sen} x
$$

$A = 3B$ e $3A + B = 10$: $B = 1$, $A = 3$. Resposta: $y_p = 3\cos x + \operatorname{sen} x$.

## Quando o chute falha: multiplique por x

**$y'' - 3y' + 2y = e^x$.** O chute $Ae^x$ dá $A - 3A + 2A = 0$. Impossível ser $e^x$. O motivo: $e^x$ **já resolve** a homogênea. Conserto: $y_p = Axe^x$.

$$
A(2 + x)e^x - 3A(1 + x)e^x + 2Axe^x = -Ae^x
$$

$A = -1$: $y_p = -xe^x$.

> [!sim] Regra do x
>
> Compare o chute com $y_h$. Se há repetição, multiplique por $x$. Se **ainda** há, por $x^2$. É o que acontece fisicamente na [ressonância](/conceitos/ressonancia).

## Condições iniciais: só no fim

Escreva $y = y_h + y_p$ **inteira**, e só então use $y(0)$ e $y'(0)$ para achar $C_1$ e $C_2$.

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
> $Ae^{2x}$: $4A + A = 3$, $A = \frac{3}{5}$.

**2.** Chute para $y'' + y = \cos x$.

> [!resposta] Ver a resposta
>
> $x(A\cos x + B\operatorname{sen} x)$, porque $\cos x$ já resolve a homogênea.

**3.** Particular de $y'' + 4y = 8$.

> [!resposta] Ver a resposta
>
> $y_p = 2$.
