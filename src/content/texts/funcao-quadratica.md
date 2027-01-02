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

Isso supõe que há raízes. **Completando o quadrado**, sai para qualquer parábola, e as duas fórmulas de uma vez:

```conta
O vértice, deduzido
a\left(x^2 + \frac{b}{a}x\right) + c | ponha o $a$ em evidência nos dois primeiros
a\left(x^2 + \frac{b}{a}x + \lilas{\frac{b^2}{4a^2}} - \lilas{\frac{b^2}{4a^2}}\right) + c | some e tire a metade do coeficiente, ao quadrado
a\left(x + \frac{b}{2a}\right)^2 - \frac{b^2}{4a} + c | feche o quadrado; o que saiu foi multiplicado por $a$
a\left(x + \frac{b}{2a}\right)^2 - \frac{b^2 - 4ac}{4a} | junte os dois últimos: apareceu o delta
x_v = -\frac{b}{2a} \qquad y_v = -\frac{\Delta}{4a} | o quadrado nunca fica abaixo de zero: o extremo é onde ele zera
```

```conta
Com números: $f(x) = x^2 - 6x + 5$
x_v = -\frac{-6}{2 \cdot 1} = 3 | o sinal do $b$ vai junto
y_v = f(3) = 9 - 18 + 5 = -4 | coloque na função
-\frac{\Delta}{4a} = -\frac{36 - 20}{4} = -4 | pela outra fórmula: igual
(3, -4) | como $a > 0$, é o ponto mais baixo
```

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

```conta
Trocar de roupa
1 + 5 = 6 \qquad 1 \cdot 5 = 5 | fatorada: dois números com soma 6 e produto 5
x^2 - 6x + 5 = (x - 1)(x - 5) | são as raízes, 1 e 5
x^2 - 6x + \lilas{9} - \lilas{9} + 5 | canônica: a metade de 6, ao quadrado, é 9
= (x - 3)^2 - 4 | feche o quadrado: vértice em $(3, -4)$
```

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
\text{receita} = \underbrace{(6 + x)}_{\text{preço}} \cdot \underbrace{(100 - 10x)}_{\text{pastéis}}
$$

```conta
Abrir o produto
6 \cdot 100 - 6 \cdot 10x + 100x - 10x^2 | cada um visita cada um
600 - 60x + 100x - 10x^2 | faça as contas
-10x^2 + 40x + 600 | junte e ponha em ordem
```

O $a$ é negativo: é um morro, e tem topo.

$$
x_v = -\frac{40}{2 \cdot (-10)} = \frac{40}{20} = 2
$$

O melhor preço é $6 + 2 = 8$ reais. São $100 - 20 = 80$ pastéis, e a receita vai de R\$ 600 para $8 \cdot 80 = 640$. Confira os vizinhos: a 7 reais, $7 \cdot 90 = 630$; a 9 reais, $9 \cdot 70 = 630$. Os dois perdem.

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

Com foco em $(0, p)$ e diretriz $y = -p$:

```conta
Da definição à fórmula
\sqrt{x^2 + (y - p)^2} = y + p | distância até o foco = distância até a reta
x^2 + (y - p)^2 = (y + p)^2 | eleve os dois lados ao quadrado
x^2 + y^2 - 2py + p^2 = y^2 + 2py + p^2 | abra os dois quadrados
x^2 = 4py | $y^2$ e $p^2$ se cancelam; passe o $-2py$
y = \frac{x^2}{4p} | com $p = 1$, é a curva da figura
```

Confira no ponto $(3;\ 2,25)$ da figura: até o foco, $\sqrt{9 + 1,25^2} = \sqrt{10,5625} = 3,25$. Até a reta, $2,25 + 1 = 3,25$.

Dessa propriedade sai a antena parabólica: tudo o que chega reto é refletido para o foco. No farol do carro é o contrário: a luz sai do foco e vai reta.

## Treine

**1.** Ache o vértice de $f(x) = 2x^2 - 8x + 3$. É máximo ou mínimo?

> [!resposta] Ver a resposta
>
> $x_v = -\frac{-8}{2 \cdot 2} = \frac{8}{4} = 2$.
>
> $y_v = f(2) = 2 \cdot 4 - 8 \cdot 2 + 3 = 8 - 16 + 3 = -5$.
>
> Vértice em **$(2, -5)$**. Como $a > 0$, é **mínimo**.

**2.** Uma bola segue $h(t) = -5t^2 + 20t$ metros. Qual é a altura máxima, e quando ela cai?

> [!resposta] Ver a resposta
>
> $t_v = -\frac{20}{2 \cdot (-5)} = 2$ s.
>
> $h(2) = -5 \cdot 4 + 20 \cdot 2 = -20 + 40$ = **20 m**.
>
> Cai quando $h = 0$: $-5t(t - 4) = 0$, então $t = 0$ (a saída) ou **$t = 4$ s**.

**3.** Escreva a parábola com raízes 1 e 4 que passa por $(0, 8)$.

> [!resposta] Ver a resposta
>
> Forma fatorada: $f(x) = a(x - 1)(x - 4)$.
>
> $f(0) = a \cdot (-1) \cdot (-4) = 4a = 8$, então $a = 2$.
>
> **$f(x) = 2(x - 1)(x - 4)$**, ou $2x^2 - 10x + 8$.
