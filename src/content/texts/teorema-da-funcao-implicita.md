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

$$
F_x + F_y\frac{dy}{dx} = 0
$$

Isole. Aí está o motivo da condição: é preciso **dividir por $F_y$**.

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

**$x^2 + y^2 + z^2 = 9$, em $(1, 2, 2)$:** $\frac{\partial z}{\partial x} = -\frac{2}{4} = -\frac{1}{2}$ e $\frac{\partial z}{\partial y} = -\frac{4}{4} = -1$.

## O que o teorema promete, e o que não

- **Promete** que a função existe perto do ponto, que é derivável e quanto vale a derivada.
- **Não promete** uma fórmula para ela. $y^5 + y = x$ define $y$ para todo $x$, e ninguém consegue isolá-lo com raízes.

Se $F_y = 0$, o teorema se **cala**. Pode ser que ainda haja função, pode ser que não. Muitas vezes, vale trocar os papéis: se $F_x \neq 0$, então $x$ é função de $y$.

## O gradiente explica tudo

A curva $F = 0$ é uma [curva de nível](/conceitos/curvas-de-nivel), e $\nabla F = (F_x, F_y)$ é perpendicular a ela. A direção **ao longo** da curva é $(F_y, -F_x)$, e a inclinação dessa direção é $-\frac{F_x}{F_y}$. A fórmula inteira, em um desenho.

E $F_y = 0$ quer dizer que o gradiente está deitado. Logo, a curva está **em pé**.

## Indo mais fundo: o relatório de sensibilidade

Um banco usa um modelo com uma equação que liga a taxa de juros $r$, o preço de um título $P$ e o prazo $T$: $F(r, P, T) = 0$. Ninguém consegue isolar $r$. Mas a pergunta do dia é: *se o preço cair um real, quanto muda a taxa?* A resposta é $-\frac{F_P}{F_r}$. Uma divisão.

Essa é a força do teorema. Em economia, engenharia e aprendizado de máquina, muitas quantidades são definidas como “o número que resolve esta equação enorme”. Achar o número pode exigir horas de computador. Saber como ele **reage** a cada parâmetro sai quase de graça, com as parciais no ponto já encontrado. Chama-se análise de **sensibilidade**, e muitas vezes ela vale mais que a própria resposta.

## Treine

**1.** $\frac{dy}{dx}$ em $x^2 y + y^3 = 2$, no ponto $(1, 1)$.

> [!resposta] Ver a resposta
>
> $-\frac{2xy}{x^2 + 3y^2} = -\frac{2}{4} = -\frac{1}{2}$.

**2.** Em que pontos de $x^2 + 4y^2 = 4$ o teorema não garante $y$ como função de $x$?

> [!resposta] Ver a resposta
>
> $F_y = 8y = 0$: em $(\pm 2, 0)$.

**3.** $\frac{\partial z}{\partial x}$ em $xyz = 8$, no ponto $(2, 2, 2)$.

> [!resposta] Ver a resposta
>
> $-\frac{yz}{xy} = -1$.
