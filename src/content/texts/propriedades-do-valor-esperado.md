> [!definicao]
>
> As **propriedades do valor esperado** permitem calcular médias de contas sem voltar à tabela. A mais importante é a **linearidade**:

$$
E(aX + b) = a\,E(X) + b \qquad E(X + Y) = E(X) + E(Y)
$$

> [!analogia] A conta do restaurante
>
> Cada amigo gasta, em média, R\$ 40. São 6 amigos. A conta média da mesa é R\$ 240. Você não precisou saber se um influencia o outro, se dividem a sobremesa ou se o Caio só pede quando a Ana pede. A **média do total** é a soma das médias, e pronto.

```figura
titulo: Somar desloca, multiplicar estica
plano: -0.7 15.7 -0.1 0.42
altura: 240
eixos: x
marcas: 1 0
controle: a 0.5 2 1 0.5
controle: b 0 3 0 1
leitura: E({a}X + {b}) = {a} · 3,5 + {b} = {3.5*a+b}
ponto verde: a+b 0.17
ponto verde: 2*a+b 0.17
ponto verde: 3*a+b 0.17
ponto verde: 4*a+b 0.17
ponto verde: 5*a+b 0.17
ponto verde: 6*a+b 0.17
segmento ambar: 3.5*a+b 0 3.5*a+b 0.3
texto ambar: 3.5*a+b 0.36 | média
```

## A lista

**1. Constante:** $E(c) = c$.

**2. Escala e deslocamento:** $E(aX + b) = aE(X) + b$.

**3. Soma:** $E(X + Y) = E(X) + E(Y)$, **sempre**.

**4. Diferença:** $E(X - Y) = E(X) - E(Y)$.

**5. Ordem:** se $X \le Y$ sempre, então $E(X) \le E(Y)$.

**6. Produto:** $E(XY) = E(X)E(Y)$ **se** forem [independentes](/conceitos/variaveis-independentes).

## De onde elas vêm

Todas saem da definição: valor vezes chance, somado.

```conta
Escala e deslocamento
E(aX + b) = \sum_x (ax + b)\,p(x) | troque cada valor $x$ por $ax + b$; a chance é a mesma
= \sum_x ax\,p(x) + \sum_x b\,p(x) | distribua a chance nas duas parcelas
= a\sum_x x\,p(x) + b\sum_x p(x) | $a$ e $b$ não dependem de $x$: saem da soma
= a\,E(X) + b \cdot 1 | a primeira soma é a média; a segunda são todas as chances
```

```conta
A média da soma
E(X + Y) = \sum_{x, y} (x + y)\,p(x, y) | some sobre todos os **pares** possíveis
= \sum_{x, y} x\,p(x, y) + \sum_{x, y} y\,p(x, y) | separe em duas somas
= \sum_x x\,p_X(x) + \sum_y y\,p_Y(y) | somar os pares com o mesmo $x$ dá a chance de $x$ sozinho
= E(X) + E(Y) | em nenhum passo foi preciso independência
```

```conta
A média do produto, com independência
E(XY) = \sum_{x, y} xy \cdot p_X(x)\,p_Y(y) | aqui a independência entra: o par vira produto
= \left(\sum_x x\,p_X(x)\right)\left(\sum_y y\,p_Y(y)\right) | junte o que é de $x$ e o que é de $y$
= E(X)\,E(Y) | dois dados: $3,5 \cdot 3,5 = 12,25$
```

## Passo a passo

**O táxi cobra R\$ 5 mais R\$ 3 por km. As corridas têm média de 8 km.**

### 1. Escreva o preço

$Y = 3X + 5$

### 2. Aplique

$E(Y) = 3 \cdot 8 + 5 = 29$

**Dois dados:** $3{,}5 + 3{,}5 = 7$. **Cem dados:** $350$. Sem listar nada.

## O truque das indicadoras

Uma **indicadora** vale 1 se algo acontece e 0 se não. A média dela é a própria **probabilidade**:

$$
E(I) = 1 \cdot p + 0 \cdot (1 - p) = p
$$

**100 pessoas deixam o chapéu na entrada, e na saída os chapéus são devolvidos ao acaso. Quantas pegam o próprio, em média?**

### 1. Uma indicadora por pessoa

$I_1, I_2, \dots, I_{100}$

### 2. A média de cada uma

$\frac{1}{100}$

### 3. Some

$100 \cdot \frac{1}{100} = 1$

**Uma pessoa**, em média. Com 10 ou com 10 mil convidados, também 1! E as indicadoras **não são** independentes: se 99 acertaram, a última acertou. Não faz mal nenhum.

## O álbum de figurinhas

**Um álbum tem 50 figurinhas igualmente prováveis. Quantas comprar para completar, em média?** Quando faltam $k$, a espera média pela próxima nova é $\frac{50}{k}$. Some:

```conta
Somar as esperas
\text{faltam } k:\quad p = \frac{k}{50} | a chance de um pacote trazer uma figurinha nova
\text{espera} = \frac{1}{p} = \frac{50}{k} | quem tem chance $p$ espera em média $\frac{1}{p}$ tentativas
\frac{50}{50} + \frac{50}{49} + \cdots + \frac{50}{2} + \frac{50}{1} | a média da soma é a soma das médias
= 50\left(1 + \frac{1}{2} + \cdots + \frac{1}{50}\right) | ponha o 50 em evidência e inverta a ordem
\approx 50 \cdot 4,499 \approx 225 | a soma entre parênteses dá 4,499
```

A última figurinha sozinha custa 50 compras. Troque com os amigos.

> [!atencao] O que não vale
>
> $E(X^2) \ne E(X)^2$. No dado, $E(X^2) = \frac{91}{6} \approx 15{,}2$ e $3{,}5^2 = 12{,}25$. Também $E\left(\frac{1}{X}\right) \ne \frac{1}{E(X)}$. A linearidade serve para **somas** e **constantes**, e só.

```conta
Conferir no dado
\frac{1 + 4 + 9 + 16 + 25 + 36}{6} = \frac{91}{6} \approx 15,2 | a média dos quadrados
\left(\frac{21}{6}\right)^2 = 3,5^2 = 12,25 | o quadrado da média: outro número
```

> [!sim] A diferença tem nome
>
> $E(X^2) - E(X)^2$ é justamente a [variância](/conceitos/variancia-de-uma-variavel-aleatoria).

## Treine

**1.** $E(X) = 4$. Quanto é $E(10 - 2X)$?

> [!resposta] Ver a resposta
>
> Use $E(aX + b) = aE(X) + b$, com $a = -2$ e $b = 10$:
>
> $$
> -2 \cdot 4 + 10 = -8 + 10 = 2
> $$

**2.** Em uma prova de 40 questões de 5 alternativas, quem chuta tudo acerta quantas, em média?

> [!resposta] Ver a resposta
>
> Uma indicadora por questão, cada uma com média $\frac{1}{5}$.
>
> A média da soma é a soma das 40 médias:
>
> $$
> 40 \cdot \frac{1}{5} = 8
> $$

**3.** Em uma turma de 30, quantas duplas com o mesmo aniversário se espera?

> [!resposta] Ver a resposta
>
> Duplas: $\binom{30}{2} = \frac{30 \cdot 29}{2} = 435$.
>
> Cada dupla coincide com chance $\frac{1}{365}$. Uma indicadora por dupla, e some:
>
> $$
> 435 \cdot \frac{1}{365} \approx 1{,}19
> $$
