> [!definicao]
>
> A função **quadrática** tem a forma $f(x) = ax^2 + bx + c$, com $a \neq 0$. O gráfico dela é uma **parábola**, uma curva com um único ponto de virada: o **vértice**.

> [!analogia] O chafariz
>
> A água sobe, vai perdendo força, para por um instante no ponto mais alto e desce pelo mesmo caminho, do outro lado. O arco é uma parábola. O ponto em que a água “pensa” antes de descer é o **vértice**, e os dois lados são espelho um do outro.

```figura
titulo: O caminho da bola: altura = −x² + 6x
plano: -0.5 7 -2 11
altura: 270
passo: A bola sai do chão em x = 0 e volta ao chão em x = 6. São as raízes.
curva verde: -x^2+6*x 0 6
ponto ambar: 0 0
ponto ambar: 6 0
passo: Bem no meio das raízes, em x = 3, fica o eixo de simetria.
curva verde: -x^2+6*x 0 6
ponto ambar: 0 0
ponto ambar: 6 0
tracejado neutro: 3 -1.5 3 10.5
passo: Em cima dele está o vértice: altura máxima de 9.
curva verde: -x^2+6*x 0 6
tracejado neutro: 3 -1.5 3 10.5
ponto lilas: 3 9 | (3, 9) @ 3.9 9.6
passo: A mesma distância para cada lado dá a mesma altura: 5 em x = 1 e em x = 5.
curva verde: -x^2+6*x 0 6
tracejado neutro: 3 -1.5 3 10.5
ponto lilas: 3 9 | (3, 9) @ 3.9 9.6
ponto ambar: 1 5
ponto ambar: 5 5
segmento ambar: 1 5 5 5
```

## O que cada letra faz

$$
f(x) = \verde{a}x^2 + \lilas{b}x + \ambar{c}
$$

- **$\verde{a}$:** abre para cima se for positivo (tigela, tem **mínimo**) e para baixo se for negativo (morro, tem **máximo**). Quanto maior, mais fechada.
- **$\ambar{c}$:** a altura em que a curva cruza o eixo $y$, porque $f(0) = c$.
- **$\lilas{b}$:** junto com o $a$, decide para que lado fica o vértice.

```figura
titulo: Mexa em a, b e c
plano: -6 6 -8 8
altura: 280
controle: a -2 2 1 0.25
controle: b -6 6 -2 1
controle: c -6 6 -3 1
leitura: vértice em x = {-b/(2*a)}
curva verde: a*x^2+b*x+c
ponto lilas: -b/(2*a) c-b^2/(4*a)
ponto ambar: 0 c
```

## O vértice

$$
x_v = -\frac{b}{2a} \qquad\qquad y_v = f(x_v) = -\frac{\Delta}{4a}
$$

Não decore a segunda. Ache o $x_v$ e **coloque na função**.

**De onde sai o $-\frac{b}{2a}$?** Da fórmula de Bhaskara. As raízes são $\frac{-b}{2a}$ mais ou menos um mesmo pedaço, $\frac{\sqrt{\Delta}}{2a}$. O meio do caminho entre elas é justamente $\frac{-b}{2a}$.

## Três roupas para a mesma parábola

| Forma | Fórmula | Mostra logo |
| --- | --- | --- |
| geral | $ax^2 + bx + c$ | onde cruza o eixo $y$ |
| fatorada | $a(x - x_1)(x - x_2)$ | as raízes |
| canônica | $a(x - x_v)^2 + y_v$ | o vértice |

A mesma curva, vestida das três formas:

$$
x^2 - 6x + 5 \;=\; (x - 1)(x - 5) \;=\; (x - 3)^2 - 4
$$

## Desenhar em um minuto

1. Olhe o sinal de $a$: tigela ou morro?
2. Marque $c$ no eixo $y$.
3. Ache as raízes, se existirem.
4. Calcule o vértice.
5. Use a simetria para ganhar pontos de graça: o que existe de um lado existe do outro.

## Achar o máximo de verdade

**Uma lanchonete vende 100 pastéis por dia a R\$ 6. Cada R\$ 1 a mais espanta 10 clientes. Que preço traz mais dinheiro?**

Chame de $x$ os reais de aumento:

$$
\text{receita} = \underbrace{(6 + x)}_{\text{preço}} \cdot \underbrace{(100 - 10x)}_{\text{pastéis}} = -10x^2 + 40x + 600
$$

O $a$ é negativo: é um morro, e tem topo.

$$
x_v = -\frac{40}{2 \cdot (-10)} = 2
$$

O melhor preço é $6 + 2 = 8$ reais. A receita vai de R\$ 600 para $8 \cdot 80 = 640$.

> [!nao] Vértice e raiz respondem a perguntas diferentes
>
> “**Quando** a bola cai no chão?” é raiz. “**Qual** a altura máxima?” é o $y$ do vértice. “**Quando** ela chega lá?” é o $x$ do vértice. Leia a pergunta duas vezes.

## Indo mais fundo: a parábola que concentra

A parábola tem uma definição sem nenhuma fórmula: é o conjunto dos pontos que estão à **mesma distância** de um ponto, o **foco**, e de uma reta, a **diretriz**.

```figura
titulo: Mesma distância até o foco e até a reta
plano: -4 4 -2 5
altura: igual
curva verde: x^2/4
segmento neutro: -4 -1 4 -1 | diretriz @ -2.8 -1.5
ponto ambar: 0 1 | foco @ -0.9 1.2
segmento lilas: 0 1 3 2.25 | 3,25 @ 1.2 2.1
segmento lilas: 3 2.25 3 -1 | 3,25 @ 3.5 0.5
ponto lilas: 3 2.25
```

Com foco em $(0, p)$ e diretriz $y = -p$, a definição vira $\sqrt{x^2 + (y - p)^2} = y + p$. Eleve ao quadrado e quase tudo se cancela:

$$
x^2 + y^2 - 2py + p^2 = y^2 + 2py + p^2 \quad\Rightarrow\quad x^2 = 4py \quad\Rightarrow\quad y = \frac{x^2}{4p}
$$

Dessa propriedade sai a antena parabólica: tudo o que chega reto é refletido para o foco. No farol do carro é o contrário: a luz sai do foco e vai reta.

## Treine

**1.** Ache o vértice de $f(x) = 2x^2 - 8x + 3$. É máximo ou mínimo?

> [!resposta] Ver a resposta
>
> $x_v = \frac{8}{4} = 2$ e $f(2) = 8 - 16 + 3 = -5$. Como $a > 0$, é **mínimo**.

**2.** Uma bola segue $h(t) = -5t^2 + 20t$ metros. Qual é a altura máxima, e quando ela cai?

> [!resposta] Ver a resposta
>
> $t_v = 2$ s e $h(2) = 20$ m. Cai quando $h = 0$: em $t = 4$ s.

**3.** Escreva a parábola com raízes 1 e 4 que passa por $(0, 8)$.

> [!resposta] Ver a resposta
>
> $f(x) = a(x - 1)(x - 4)$ e $f(0) = 4a = 8$. Então $a = 2$ e $f(x) = 2(x - 1)(x - 4)$.
