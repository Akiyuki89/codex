> [!definicao]
>
> Seja $U$ um [subespaço](/conceitos/subespacos-vetoriais) de $V$. No **espaço quociente** $V/U$, dois vetores contam como o **mesmo** quando a diferença entre eles está em $U$:

$$
\vec{v} \sim \vec{w} \iff \vec{v} - \vec{w} \in U
$$

> [!analogia] O andar do prédio
>
> O elevador só pergunta o **andar**. A sala 301 e a 312 são, para ele, o mesmo lugar: 3º. Ele ignora o corredor e a porta. Quem usa o elevador vive no quociente “prédio sobre corredores”. Cada ponto, ali, é um andar **inteiro**.

```figura
titulo: Cada reta vira um ponto
plano: -4.4 4.4 -3.4 3.4
altura: igual
controle: a -3 3 1.5 0.25
controle: b -2.5 2.5 2 0.25
leitura: a reta de (a, b) corta o eixo em {b-0.5*a}: é só isso que o quociente vê
curva verde: 0.5*x | U @ 3.9 1.5
curva neutro: 0.5*x+1
curva neutro: 0.5*x+2
curva neutro: 0.5*x-1
curva neutro: 0.5*x-2
curva lilas: 0.5*x+b-0.5*a
ponto ambar: a b
ponto lilas: 0 b-0.5*a
```

$U$ é a reta verde. Todas as paralelas são os **pontos** do quociente. Para dizer qual delas, basta um número: a altura no eixo. O plano, de dimensão 2, visto “a menos de $U$”, tem dimensão **1**.

## Contas entre retas

Para somar duas classes, pegue um representante de cada, some, e veja em que classe caiu:

$$
[\vec{v}] + [\vec{w}] = [\vec{v} + \vec{w}]
$$

### 1. Duas retas

alturas $1$ e $2$

### 2. Representantes quaisquer

$(2, 2)$, que tem altura $1$, e $(-2, 1)$, que tem altura $2$

### 3. Some

$(0, 3)$: altura $3$ ✓

### 4. Outros representantes

$(0, 1) + (4, 4) = (4, 5)$: altura $3$ ✓

O resultado não depende de quem você escolheu. É essa conferência que torna a definição honesta. O zero do quociente é a classe de $U$.

## A dimensão

$$
\dim(V/U) = \dim V - \dim U
$$

Faz sentido: você esqueceu $\dim U$ direções.

## Onde você já viu

- **[Integral](/conceitos/o-que-e-a-integral) indefinida:** “$x^2 + C$” é uma classe. Primitivas que diferem por uma constante contam como a mesma.
- **Horas:** 15h e 3h da tarde de amanhã são a mesma marca no relógio.
- **Potencial elétrico:** só a **diferença** importa; o zero é escolhido por você.
- **[Sistemas](/conceitos/sistemas-homogeneos):** as soluções de $A\vec{x} = \vec{b}$ são uma classe, a cópia deslocada do núcleo.

## O teorema que explica as transformações

Uma transformação $T$ não distingue vetores cuja diferença está no [núcleo](/conceitos/nucleo-e-imagem). Então, vista de $V/\operatorname{Nuc}T$, ela não confunde ninguém:

$$
V/\operatorname{Nuc}T \;\cong\; \operatorname{Im}T
$$

É o **primeiro teorema do isomorfismo**. Contando dimensões, sai o [teorema do núcleo e da imagem](/conceitos/teorema-do-nucleo-e-da-imagem).

> [!nao] Quociente não é complemento
>
> O complemento ortogonal é uma **reta** dentro do plano, feita de vetores. O quociente é o conjunto das **paralelas**. Têm a mesma dimensão, e dá para casar um com o outro, mas o quociente existe mesmo sem ângulo nenhum.

> [!nao] Não se divide por qualquer coisa
>
> $U$ tem de ser subespaço. Com um círculo no lugar da reta, a soma de classes dependeria do representante, e tudo desmorona.

> [!sim] Para que tanto cuidado?
>
> “Trate como iguais as coisas que só diferem no que não me interessa” é uma das ideias mais usadas da matemática moderna: em geometria, em códigos, em física. Aqui ela aparece na forma mais limpa.

## Treine

**1.** $V = \mathbb{R}^5$ e $\dim U = 3$. Dimensão do quociente?

> [!resposta] Ver a resposta
>
> $2$.

**2.** $U$ é o eixo $z$ no espaço. $(1, 2, 3)$ e $(1, 2, 9)$ são iguais em $V/U$?

> [!resposta] Ver a resposta
>
> **Sim**: a diferença é $(0, 0, -6)$.

**3.** O que é $V/V$?

> [!resposta] Ver a resposta
>
> Um ponto só: dimensão 0.
