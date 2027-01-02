> [!definicao]
>
> A **correlação de Pearson** mede a força e a direção de uma relação **linear**:

$$
r = \frac{\sum(x_i - \bar{x})(y_i - \bar{y})}{\sqrt{\sum(x_i - \bar{x})^2}\sqrt{\sum(y_i - \bar{y})^2}}
$$

> [!analogia] Dois dançarinos
>
> Quando um vai para a direita, o outro também? $r$ perto de 1. Quando um vai, o outro vem? Perto de $-1$. Cada um dança a sua música? Perto de 0. O $r$ não diz quem **conduz**, nem se os dois só estão ouvindo a mesma banda.

```figura
titulo: De bagunça a reta
plano: -3.3 3.3 -3.3 3.3
altura: igual
marcas: 1 1
controle: r -1 1 0.7 0.1
leitura: r = {r}
ponto verde: 0.12 0.12*r+(1.09)*raiz(abs(1-r^2))
ponto verde: -1.88 -1.88*r+(0.70)*raiz(abs(1-r^2))
ponto verde: 0.18 0.18*r+(-1.38)*raiz(abs(1-r^2))
ponto verde: -0.57 -0.57*r+(1.37)*raiz(abs(1-r^2))
ponto verde: 0.76 0.76*r+(0.65)*raiz(abs(1-r^2))
ponto verde: -0.33 -0.33*r+(-2.02)*raiz(abs(1-r^2))
ponto verde: 0.33 0.33*r+(1.68)*raiz(abs(1-r^2))
ponto verde: 2.08 2.08*r+(0.37)*raiz(abs(1-r^2))
ponto verde: -0.71 -0.71*r+(2.07)*raiz(abs(1-r^2))
ponto verde: -0.77 -0.77*r+(-1.26)*raiz(abs(1-r^2))
ponto verde: -1.02 -1.02*r+(0.56)*raiz(abs(1-r^2))
ponto verde: -1.87 -1.87*r+(0.58)*raiz(abs(1-r^2))
ponto verde: -1.42 -1.42*r+(0.29)*raiz(abs(1-r^2))
ponto verde: 0.51 0.51*r+(-0.04)*raiz(abs(1-r^2))
ponto verde: -0.35 -0.35*r+(0.99)*raiz(abs(1-r^2))
ponto verde: -1.41 -1.41*r+(-1.43)*raiz(abs(1-r^2))
ponto verde: -1.08 -1.08*r+(-1.23)*raiz(abs(1-r^2))
ponto verde: 0.73 0.73*r+(-1.66)*raiz(abs(1-r^2))
ponto verde: -0.47 -0.47*r+(-0.63)*raiz(abs(1-r^2))
ponto verde: -0.12 -0.12*r+(-0.73)*raiz(abs(1-r^2))
ponto verde: 0.48 0.48*r+(0.16)*raiz(abs(1-r^2))
ponto verde: 1.37 1.37*r+(-0.07)*raiz(abs(1-r^2))
ponto verde: 1.87 1.87*r+(-0.39)*raiz(abs(1-r^2))
ponto verde: 1.09 1.09*r+(-0.99)*raiz(abs(1-r^2))
ponto verde: 0.32 0.32*r+(-0.63)*raiz(abs(1-r^2))
ponto verde: 0.36 0.36*r+(0.78)*raiz(abs(1-r^2))
ponto verde: 1.75 1.75*r+(0.37)*raiz(abs(1-r^2))
ponto verde: 1.43 1.43*r+(-0.25)*raiz(abs(1-r^2))
ponto verde: -0.07 -0.07*r+(-0.45)*raiz(abs(1-r^2))
ponto verde: 0.59 0.59*r+(1.35)*raiz(abs(1-r^2))
ponto verde: 0.44 0.44*r+(-0.81)*raiz(abs(1-r^2))
ponto verde: 0.24 0.24*r+(0.49)*raiz(abs(1-r^2))
ponto verde: -0.23 -0.23*r+(1.07)*raiz(abs(1-r^2))
ponto verde: -0.95 -0.95*r+(-0.26)*raiz(abs(1-r^2))
ponto verde: -0.26 -0.26*r+(0.74)*raiz(abs(1-r^2))
ponto verde: -1.13 -1.13*r+(-1.09)*raiz(abs(1-r^2))
```

## Passo a passo

**Horas 1, 2, 3, 4, 5 e notas 3, 5, 4, 8, 10.**

### 1. Médias

$\bar{x} = 3$ e $\bar{y} = 6$

### 2. Desvios

$x$: $-2, -1, 0, 1, 2$; $y$: $-3, -1, -2, 2, 4$

### 3. Multiplique em pares e some

$6 + 1 + 0 + 2 + 8 = 17$

### 4. Some os quadrados

$x$: $10$; $y$: $9 + 1 + 4 + 4 + 16 = 34$

### 5. Divida

$r = \frac{17}{\sqrt{10 \cdot 34}} \approx 0{,}92$

```conta
Os produtos, um por um
(-2)(-3) = 6 \qquad (-1)(-1) = 1 | dois alunos abaixo da média nas duas medidas
0 \cdot (-2) = 0 | o de 3 horas está na média de $x$: não vota
1 \cdot 2 = 2 \qquad 2 \cdot 4 = 8 | dois alunos acima nas duas
6 + 1 + 0 + 2 + 8 = 17 | a soma: votação positiva
\sqrt{10} \cdot \sqrt{34} = \sqrt{340} \approx 18,4 | o maior valor que essa soma poderia ter
r = \frac{17}{18,4} \approx 0,92 | quanto do máximo foi alcançado
```

## Por que o produto funciona

O produto dos desvios é **positivo** quando os dois estão do mesmo lado da média (ambos acima ou ambos abaixo) e **negativo** quando estão em lados trocados. A soma é uma votação. O denominador só ajusta a escala, para o resultado caber entre $-1$ e $1$.

```conta
Por que nunca passa de 1
u_i = \frac{x_i - \bar{x}}{\sqrt{S_{xx}}} \qquad v_i = \frac{y_i - \bar{y}}{\sqrt{S_{yy}}} | $S_{xx}$ e $S_{yy}$ são as somas dos quadrados dos desvios
\sum u_i^2 = 1 \qquad \sum v_i^2 = 1 | cada lista foi dividida pelo próprio tamanho
\sum u_i v_i = r | é a fórmula do $r$
\sum(u_i - v_i)^2 = 1 - 2r + 1 \ge 0 | um quadrado nunca é negativo: abra e use as linhas de cima
r \le 1 | isole o $r$
\sum(u_i + v_i)^2 = 2 + 2r \ge 0 \Rightarrow r \ge -1 | o mesmo com a soma dá o outro lado
```

É o [cosseno do ângulo](/conceitos/angulo-entre-vetores) entre as duas listas de desvios. Por isso nunca passa de 1.

## Ler o tamanho

| Sem o sinal | Costuma-se dizer |
| --- | --- |
| até 0,3 | fraca |
| 0,3 a 0,7 | moderada |
| acima de 0,7 | forte |

Depende da área: na física, $0{,}9$ é ruim. Em psicologia, $0{,}4$ é notável.

## Propriedades

- Não tem unidade, e trocar cm por metros não muda nada.
- $r$ de $x$ com $y$ é igual ao de $y$ com $x$.
- $r = \pm 1$ só se todos os pontos estão em uma reta inclinada.
- O $r$ **não é** a inclinação da reta: uma reta quase deitada pode ter $r = 1$.

```conta
A unidade cancela
x \to 100x | de metros para centímetros
S_{xy} \to 100\,S_{xy} \qquad \sqrt{S_{xx}} \to 100\sqrt{S_{xx}} | os desvios também ficam 100 vezes maiores
r \to \frac{100\,S_{xy}}{100\sqrt{S_{xx}}\sqrt{S_{yy}}} = r | o 100 some
```

```conta
Reta quase deitada, $r = 1$
y = 0,01x | sobe um centésimo a cada passo
S_{xy} = 0,01\,S_{xx} \qquad S_{yy} = 0,0001\,S_{xx} | cada desvio de $y$ é 0,01 do de $x$
r = \frac{0,01\,S_{xx}}{\sqrt{0,0001}\,S_{xx}} = \frac{0,01}{0,01} = 1 | a inclinação sumiu da conta
```

> [!atencao] Zero não é “sem relação”
>
> $x = -2, -1, 0, 1, 2$ e $y = x^2$: $r = 0$, e $y$ é **totalmente** determinado por $x$. O $r$ só procura retas. Olhe a [nuvem](/conceitos/grafico-de-dispersao).

```conta
Abrir o zero da parábola
\bar{x} = 0 \qquad \bar{y} = \frac{4 + 1 + 0 + 1 + 4}{5} = 2 | as médias
-2, -1, 0, 1, 2 | os desvios de $x$
2, -1, -2, -1, 2 | os desvios de $y$
-4 + 1 + 0 - 1 + 4 = 0 | os produtos: o que um lado soma, o outro tira
```

> [!atencao] Um ponto faz a festa
>
> Vinte pontos sem relação e um lá longe, no canto: $r = 0{,}8$. Retire o ponto e refaça. Se o $r$ desaba, era ele.

> [!nao] Cortar a faixa enfraquece
>
> Entre todos os candidatos, a nota de entrada prevê bem o desempenho. Olhando só os **aprovados**, que têm notas parecidas, a correlação quase some. O dado foi cortado, e não a relação.

## Treine

**1.** $\sum$ dos produtos $= -24$, somas dos quadrados 16 e 64. Calcule $r$.

> [!resposta] Ver a resposta
>
> $\sqrt{16} = 4$ e $\sqrt{64} = 8$.
>
> $$
> r = \frac{-24}{4 \cdot 8} = \frac{-24}{32} = -0{,}75
> $$

**2.** Se todas as notas forem multiplicadas por 10, o que acontece com $r$?

> [!resposta] Ver a resposta
>
> **Nada.** Em cima, cada produto fica 10 vezes maior. Embaixo, $\sqrt{100\,S_{yy}} = 10\sqrt{S_{yy}}$. O 10 cancela.

**3.** $r = -0{,}9$ é mais fraca do que $r = 0{,}5$?

> [!resposta] Ver a resposta
>
> Não: é mais forte. O sinal só dá a direção.
