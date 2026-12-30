> [!definicao]
>
> Uma **função de várias variáveis** recebe dois ou mais números e devolve **um**. Com duas entradas, escreve-se $z = f(x, y)$: para cada ponto $(x, y)$ do chão, uma altura $z$.

> [!analogia] O mapa da temperatura
>
> “Que temperatura faz agora?” Depende de **onde**: da latitude e da longitude. Duas informações entram, uma sai. Imagine o mapa do Brasil deitado na mesa e, sobre cada cidade, uma vareta com a altura da temperatura. O pano esticado por cima das varetas é o gráfico da função.

```figura
titulo: Para cada ponto do chão, uma altura
plano: -3.4 3.4 -2 3.6
altura: igual
eixos: nenhum
vista: giro 25
controle: giro 0 90 35 5
controle: x -1.8 1.8 1 0.2
controle: y -1.8 1.8 0.6 0.2
leitura: f({x}; {y}) = {2.4*exp(-(x^2+y^2)/3)}
eixos3 neutro: 2.6 2.6 2.9 | x y z
superficie lilas: 2.4*exp(-(x^2+y^2)/3) -2 2 -2 2
tracejado3 ambar: x y 0 x y 2.4*exp(-(x^2+y^2)/3)
ponto3 neutro: x y 0
ponto3 ambar: x y 2.4*exp(-(x^2+y^2)/3)
```

## Você já usa

| Função | Entradas |
| --- | --- |
| área do retângulo, $A = xy$ | base e altura |
| IMC, $\frac{p}{h^2}$ | peso e altura |
| juros, $C(1 + i)^t$ | capital, taxa, tempo |
| distância até a origem, $\sqrt{x^2 + y^2}$ | duas posições |

## Calcular

**$f(x, y) = x^2 y + 3y$, em $(2, 5)$.** Troque cada letra pelo seu número: $4 \cdot 5 + 15 = 35$.

> [!nao] A ordem importa
>
> $f(2, 5)$ é $x = 2$ e $y = 5$. $f(5, 2)$ é outra conta: $50 + 6 = 56$.

## Domínio: um pedaço do chão

As proibições são as mesmas de [sempre](/conceitos/dominio-contradominio-e-imagem): dividir por zero, raiz par de negativo, logaritmo de zero ou negativo. O que muda é a resposta, que agora é uma **região**.

**$f(x, y) = \sqrt{9 - x^2 - y^2}$.**

### 1. A condição

$9 - x^2 - y^2 \ge 0$

### 2. Arrume

$x^2 + y^2 \le 9$

### 3. Reconheça

Um **disco** de raio 3, com a borda

### 4. A imagem

De $0$ a $3$

```figura
titulo: Dois domínios, duas regiões
plano: -4 4 -4 4
altura: igual
marcas: 1 1
passo: √(9 − x² − y²): o disco, com a borda.
disco verde: 0 0 3
passo: ln(y − x): tudo acima da reta y = x, sem a reta.
entre lilas: 4 x -4 4
tracejado erro: -4 -4 4 4
```

## O truque de fixar uma variável

Congele $y$ em um valor. Sobra uma função de $x$ só, que você já conhece. É como cortar o terreno com uma faca em pé e olhar o perfil.

```figura
titulo: Corte o terreno e apareça uma curva comum
plano: -3.4 3.4 -2 3.6
altura: igual
eixos: nenhum
controle: y -1.8 1.8 -0.8 0.2
leitura: com y = {y} parado, z = {1.4+0.25*y^2} − 0,3x²
superficie neutro: 1.4-0.3*x^2+0.25*y^2 -2 2 -2 2
curva3 verde: t y 1.4-0.3*t^2+0.25*y^2 -2 2
```

Quase todo o Cálculo 3 usa esta ideia: **mexa em uma variável por vez**. As [derivadas parciais](/conceitos/derivadas-parciais) são isso, ao pé da letra.

## Três ou mais entradas

$f(x, y, z)$ é, por exemplo, a temperatura em cada ponto de uma **sala**. O gráfico precisaria de uma quarta dimensão, e ninguém desenha isso. Mas as contas são iguais. A geometria sai de cena, e a álgebra continua.

## Indo mais fundo: mil dimensões, sem susto

Uma imagem pequena, de 100 por 100 pontos, em cinza, são **10 mil** números. Uma função que recebe a foto e devolve “gato: 0,97” é uma função de 10 mil variáveis. O gráfico dela é uma superfície em um espaço de 10.001 dimensões.

Impossível de imaginar, mas as ferramentas dos próximos tópicos não pedem que você imagine. Gradiente, regra da cadeia e ponto crítico funcionam **do mesmo jeito** com 2 ou com 2 bilhões de variáveis. O desenho com duas serve para formar a intuição. Depois, você confia nela e na conta. Treinar uma rede neural é procurar o ponto mais baixo de um terreno assim.

## Treine

**1.** $f(x, y) = 3x - y^2$. Quanto é $f(4, -2)$?

> [!resposta] Ver a resposta
>
> $12 - 4 = 8$.

**2.** Domínio de $\frac{1}{x - y}$.

> [!resposta] Ver a resposta
>
> Todo o plano, menos a reta $y = x$.

**3.** Que forma tem o gráfico de $f(x, y) = 5$?

> [!resposta] Ver a resposta
>
> Um plano horizontal, na altura 5.
