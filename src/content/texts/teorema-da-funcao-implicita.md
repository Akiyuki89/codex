> [!definicao]
>
> Se $F(x, y) = 0$ e $\frac{\partial F}{\partial y} \neq 0$ em um ponto da curva, então, **perto dele**, $y$ é uma função de $x$, e:

$$
\frac{dy}{dx} = -\frac{F_x}{F_y}
$$

> [!analogia] O nó no fone de ouvido
>
> Olhe o fio embolado inteiro: não é possível dizer “em tal posição, a altura é tanto”, porque ele passa várias vezes pelo mesmo lugar. Agora olhe um **pedacinho** com uma lupa. Ali é só um fio liso, da esquerda para a direita. O teorema garante que, com a lupa, a bagunça vira função, menos nos pontos em que o fio está **em pé** ou se cruza.

```figura
titulo: No todo, não é função. De perto, é.
plano: -2.4 2.4 -2 2
altura: igual
marcas: 1 1
nivel neutro: x^2+y^2-2.25 0
passo: Neste ponto, a parcial em y não é zero: um pedaço bem-comportado.
curva verde: raiz(2.25-x^2) 0.3 1.2
ponto ambar: 0.8 1.269
passo: Aqui a curva fica em pé: F_y = 0. Nenhuma lupa resolve.
segmento erro: 1.5 -0.7 1.5 0.7
ponto erro: 1.5 0
```

## De onde vem a fórmula

Se $y$ é função de $x$, então $F(x, y(x)) = 0$ para todo $x$ ali perto. Derive com a [cadeia](/conceitos/regra-da-cadeia-em-varias-variaveis):

```conta
Da equação até $-\frac{F_x}{F_y}$
F(x,\, y(x)) = 0 | em cima da curva, $F$ vale sempre zero
F_x \cdot \frac{dx}{dx} + F_y \cdot \frac{dy}{dx} = 0 | derive em $x$: um caminho direto e um por dentro do $y$
F_x + F_y \frac{dy}{dx} = 0 | $\frac{dx}{dx} = 1$
F_y \frac{dy}{dx} = -F_x | passe $F_x$ para o outro lado
\frac{dy}{dx} = -\frac{F_x}{F_y} | divida por $F_y$: por isso ele **não pode ser zero**
```

Teste em algo conhecido, o círculo $x^2 + y^2 = 25$, em $(3, 4)$. Pela fórmula, $F_x = 6$, $F_y = 8$ e $-\frac{6}{8} = -0,75$. Isolando, $y = \sqrt{25 - x^2}$, cuja derivada é $-\frac{x}{\sqrt{25 - x^2}} = -\frac{3}{4}$. O mesmo.

## Usar

**$x^3 + y^3 = 6xy$, em $(3, 3)$.**

### 1. Tudo de um lado

$F = x^3 + y^3 - 6xy$

### 2. Parciais

$F_x = 3x^2 - 6y = 9$, $F_y = 3y^2 - 6x = 9$

### 3. Condição

$9 \neq 0$: vale

### 4. Derivada

$-\frac{9}{9} = -1$

```conta
As contas do meio
F = x^3 + y^3 - 6xy | passe o $6xy$ para a esquerda
F(3, 3) = 27 + 27 - 54 = 0 | o ponto está mesmo na curva
F_x = 3x^2 - 6y = 3 \cdot 9 - 6 \cdot 3 = 27 - 18 = 9 | com $y$ parado, $y^3$ some
F_y = 3y^2 - 6x = 3 \cdot 9 - 6 \cdot 3 = 27 - 18 = 9 | com $x$ parado, $x^3$ some
\frac{dy}{dx} = -\frac{9}{9} = -1 | desce 1 para cada 1 andado
```

É a mesma resposta da [derivação implícita](/conceitos/derivacao-implicita), sem precisar pôr $y'$ em cada termo e isolar depois. Compare as duas e use a que preferir.

> [!nao] Esquecer o sinal de menos
>
> $-\frac{F_x}{F_y}$. E a letra de **baixo** é a que virou função. Inverter dá $\frac{dx}{dy}$.

> [!nao] Não passar tudo para um lado
>
> $F$ tem de ser a equação **inteira** igual a zero. Usar só o lado esquerdo joga fora o $-6xy$.

## Com três variáveis

$F(x, y, z) = 0$ define $z$ como função de $x$ e $y$, se $F_z \neq 0$:

$$
\frac{\partial z}{\partial x} = -\frac{F_x}{F_z} \qquad\qquad \frac{\partial z}{\partial y} = -\frac{F_y}{F_z}
$$

```conta
A esfera $x^2 + y^2 + z^2 = 9$ em $(1, 2, 2)$
F_x = 2x = 2 \qquad F_y = 2y = 4 \qquad F_z = 2z = 4 | três parciais, já no ponto
\frac{\partial z}{\partial x} = -\frac{F_x}{F_z} = -\frac{2}{4} = -\frac{1}{2} | andando em $x$, a esfera desce meio
\frac{\partial z}{\partial y} = -\frac{F_y}{F_z} = -\frac{4}{4} = -1 | andando em $y$, desce 1
```

## O que o teorema promete, e o que não

- **Promete** que a função existe perto do ponto, que é derivável e quanto vale a derivada.
- **Não promete** uma fórmula para ela. $y^5 + y = x$ define $y$ para todo $x$, e ninguém consegue isolá-lo com raízes.

```conta
Derivar $y^5 + y = x$ sem nunca achar o $y$
F = y^5 + y - x | tudo de um lado
F_x = -1 \qquad F_y = 5y^4 + 1 | $F_y$ é no mínimo 1: nunca zera
\frac{dy}{dx} = -\frac{-1}{5y^4 + 1} = \frac{1}{5y^4 + 1} | menos com menos dá mais
(2, 1): \; \frac{dy}{dx} = \frac{1}{5 + 1} = \frac{1}{6} | o ponto é da curva, pois $1 + 1 = 2$
```

Se $F_y = 0$, o teorema se **cala**. Pode ser que ainda haja função, pode ser que não. Muitas vezes, vale trocar os papéis: se $F_x \neq 0$, então $x$ é função de $y$.

## O gradiente explica tudo

A curva $F = 0$ é uma [curva de nível](/conceitos/curvas-de-nivel), e $\nabla F = (F_x, F_y)$ é perpendicular a ela. A direção **ao longo** da curva é $(F_y, -F_x)$: o produto escalar com o gradiente é $F_x F_y - F_y F_x = 0$, então ela é perpendicular a ele. A inclinação dessa direção é subida sobre avanço, $\frac{-F_x}{F_y}$. A fórmula inteira, em um desenho.

E $F_y = 0$ quer dizer que o gradiente está deitado. Logo, a curva está **em pé**.

## Indo mais fundo: o relatório de sensibilidade

Um banco usa um modelo com uma equação que liga a taxa de juros $r$, o preço de um título $P$ e o prazo $T$: $F(r, P, T) = 0$. Ninguém consegue isolar $r$. Mas a pergunta do dia é: *se o preço cair um real, quanto muda a taxa?* A resposta é $-\frac{F_P}{F_r}$. Uma divisão.

Essa é a força do teorema. Em economia, engenharia e aprendizado de máquina, muitas quantidades são definidas como “o número que resolve esta equação enorme”. Achar o número pode exigir horas de computador. Saber como ele **reage** a cada parâmetro sai quase de graça, com as parciais no ponto já encontrado. Chama-se análise de **sensibilidade**, e muitas vezes ela vale mais que a própria resposta.

## Treine

**1.** $\frac{dy}{dx}$ em $x^2 y + y^3 = 2$, no ponto $(1, 1)$.

> [!resposta] Ver a resposta
>
> $F = x^2y + y^3 - 2$.
>
> $F_x = 2xy = 2$ e $F_y = x^2 + 3y^2 = 1 + 3 = 4$.
>
> $$
> -\frac{F_x}{F_y} = -\frac{2}{4} = -\frac{1}{2}
> $$

**2.** Em que pontos de $x^2 + 4y^2 = 4$ o teorema não garante $y$ como função de $x$?

> [!resposta] Ver a resposta
>
> O problema aparece onde $F_y = 0$. Aqui, $F_y = 8y$, que zera em $y = 0$.
>
> Ponha $y = 0$ na curva: $x^2 = 4$, então $x = 2$ ou $x = -2$.
>
> Em **$(2, 0)$ e $(-2, 0)$**, as pontas da elipse, onde ela fica em pé.

**3.** $\frac{\partial z}{\partial x}$ em $xyz = 8$, no ponto $(2, 2, 2)$.

> [!resposta] Ver a resposta
>
> $F = xyz - 8$, com $F_x = yz = 4$ e $F_z = xy = 4$.
>
> $$
> -\frac{F_x}{F_z} = -\frac{4}{4} = -1
> $$
>
> Prova: $z = \frac{8}{xy}$, e com $y = 2$ fica $z = \frac{4}{x}$. A derivada é $-\frac{4}{x^2} = -1$ em $x = 2$.
