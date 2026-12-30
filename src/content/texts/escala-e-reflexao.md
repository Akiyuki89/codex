> [!definicao]
>
> A **escala** multiplica cada coordenada por um fator. A **reflexão** espelha em uma reta.

$$
\underbrace{\begin{pmatrix} s_x & 0 \\ 0 & s_y \end{pmatrix}}_{\text{escala}} \qquad \underbrace{\begin{pmatrix} -1 & 0 \\ 0 & 1 \end{pmatrix}}_{\text{espelho no eixo } y}
$$

> [!analogia] A foto e o espelho
>
> Na tela do celular, afaste dois dedos: a foto cresce igual nos dois sentidos. Puxe só pela lateral, no editor: ela fica gorda. São escalas. Já a selfie aparece **invertida**, com a letra da camiseta ao contrário: isso nenhum estica-e-puxa faz. É um espelho.

```figura
titulo: Dois fatores, muitas formas
plano: -5 5 -3.6 3.8
altura: igual
controle: a -2 2 1.5 0.25
controle: b -1.5 1.5 1 0.25
leitura: escala {a} e {b}   determinante = {a*b}
poligono neutro: 0.4 0.4 2 0.4 2 1 1 1 1 1.4 1.7 1.4 1.7 2 0.4 2
poligono verde: 0.4*a 0.4*b 2*a 0.4*b 2*a b a b a 1.4*b 1.7*a 1.4*b 1.7*a 2*b 0.4*a 2*b
```

Passe o primeiro controle por zero: a figura **achata**, some, e reaparece do outro lado, espelhada.

## Escala

| Fatores | Efeito |
| --- | --- |
| $2$ e $2$ | dobra de tamanho, mesma forma |
| $2$ e $1$ | estica só na horizontal |
| $\frac{1}{2}$ e $\frac{1}{2}$ | encolhe à metade |
| $1$ e $0$ | achata no eixo $x$ |

O determinante é $s_x \cdot s_y$, o [quanto a área cresce](/conceitos/o-que-o-determinante-mede). Para desfazer, use $\frac{1}{s_x}$ e $\frac{1}{s_y}$.

> [!nao] Dobrar o tamanho quadruplica a área
>
> Escala $2, 2$ tem determinante 4. Uma foto com o dobro da largura e da altura ocupa quatro vezes mais espaço.

## Espelhos fáceis

| Espelho | Matriz |
| --- | --- |
| eixo $x$ | $\begin{pmatrix} 1 & 0 \\ 0 & -1 \end{pmatrix}$ |
| eixo $y$ | $\begin{pmatrix} -1 & 0 \\ 0 & 1 \end{pmatrix}$ |
| reta $y = x$ | $\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$ |
| origem | $\begin{pmatrix} -1 & 0 \\ 0 & -1 \end{pmatrix}$ |

O último, na verdade, é um **giro de 180°**: o determinante é $+1$. Dois espelhos dão um giro.

> [!nao] Espelhar no eixo x muda o y
>
> O eixo é o espelho, e ele fica parado. Quem troca de sinal é a **outra** coordenada.

## Espelho em uma reta qualquer

A reta pela origem faz ângulo $\theta$ com o eixo $x$:

$$
\begin{pmatrix} \cos 2\theta & \operatorname{sen} 2\theta \\ \operatorname{sen} 2\theta & -\cos 2\theta \end{pmatrix}
$$

```figura
titulo: O espelho gira, e a imagem gira o dobro
plano: -4 4 -3.2 3.4
altura: igual
controle: g 0 180 30 5
leitura: espelho a {g}°: (1, 0) vai para o ângulo {2*g}°
segmento neutro: -4*cos(g*pi/180) -4*sen(g*pi/180) 4*cos(g*pi/180) 4*sen(g*pi/180)
seta verde: 0 0 2.6 0
seta ambar: 0 0 2.6*cos(2*g*pi/180) 2.6*sen(2*g*pi/180)
tracejado neutro: 2.6 0 2.6*cos(2*g*pi/180) 2.6*sen(2*g*pi/180)
```

**Por que o dobro?** A seta $(1, 0)$ está a $\theta$ do espelho, de um lado. A imagem fica a $\theta$ do **outro** lado. Do eixo até ela são $2\theta$.

**Confira com $\theta = 45°$:** $\cos 90° = 0$ e $\operatorname{sen} 90° = 1$. Dá $\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$ ✓.

## Reta com vetor

Se a reta tem direção unitária $\vec{u}$, a imagem de $\vec{v}$ é

$$
2(\vec{v} \cdot \vec{u})\,\vec{u} - \vec{v}
$$

É “vá até a [projeção](/conceitos/projecao-de-um-vetor-em-outro) e continue o mesmo tanto”. Vale em qualquer dimensão, e é a conta do [quique](/conceitos/normal-de-uma-superficie), com o sinal ajustado.

**Espelhe $(5, 0)$ na reta de direção $(0,6;\; 0,8)$:** $\vec{v} \cdot \vec{u} = 3$, então $6(0,6;\; 0,8) - (5, 0) = (-1,4;\; 4,8)$. O tamanho continua 5.

## Como reconhecer

Uma reflexão tem três marcas: $\det = -1$; feita duas vezes, dá $I$; e não muda tamanhos. Seus [autovetores](/conceitos/autovalores-e-autovetores) são a própria reta, que fica, e a perpendicular, que inverte.

## Treine

**1.** Matriz que triplica na vertical e nada faz na horizontal.

> [!resposta] Ver a resposta
>
> $\begin{pmatrix} 1 & 0 \\ 0 & 3 \end{pmatrix}$.

**2.** Imagem de $(4, -1)$ no espelho $y = x$.

> [!resposta] Ver a resposta
>
> $(-1, 4)$.

**3.** Espelhar no eixo $x$ e depois no $y$: o que dá?

> [!resposta] Ver a resposta
>
> $-I$: giro de 180°.
