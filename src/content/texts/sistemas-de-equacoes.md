> [!definicao]
>
> Um **sistema de equações** é um grupo de equações com as **mesmas incógnitas**. A solução são os valores que tornam **todas** verdadeiras ao mesmo tempo.

> [!analogia] Duas dicas sobre o mesmo lugar
>
> “Ela está na rua das Flores.” Ainda pode ser em qualquer ponto da rua. “E também na avenida Central.” Agora só há um lugar: a **esquina**. Cada equação é uma rua. Resolver o sistema é achar o cruzamento.

```figura
titulo: Cada equação é uma reta
plano: -1 8 -1 8
altura: 280
passo: x + y = 6: todos os pares que somam 6.
curva verde: 6-x | x + y = 6 @ 1.9 5.9
passo: x − y = 2: todos os pares com diferença 2.
curva verde: 6-x | x + y = 6 @ 1.9 5.9
curva lilas: x-2 | x − y = 2 @ 6.1 6.3
passo: Só um par obedece às duas: (4, 2).
curva verde: 6-x | x + y = 6 @ 1.9 5.9
curva lilas: x-2 | x − y = 2 @ 6.1 6.3
ponto ambar: 4 2 | (4, 2) @ 5.3 2
```

## Método 1: substituição

Isole uma letra e coloque no lugar dela, na **outra** equação.

$$
\begin{cases} y = 2x - 1 \\ 3x + y = 14 \end{cases}
$$

O $y$ já está sozinho. Troque na segunda:

```conta
Uma equação com uma letra só
3x + (2x - 1) = 14 | no lugar do $y$, o que ele vale
5x - 1 = 14 | junte os $x$
5x = 15 \Rightarrow x = 3 | some 1 e divida por 5
y = 2 \cdot 3 - 1 = 5 | volte à primeira
3 \cdot 3 + 5 = 14 | confira na **outra**: a solução é $(3, 5)$
```

> [!sim] Quando usar
>
> Quando uma letra já está sozinha ou tem coeficiente 1. Ponha parênteses na troca, principalmente se houver um menos na frente.

## Método 2: adição

Multiplique as equações para que uma letra fique com coeficientes **opostos**. Some, e ela some.

**2 cafés e 3 pães custam R\$ 19. 5 cafés e 2 pães custam R\$ 31. Quanto custa cada um?**

$$
\begin{cases} 2c + 3p = 19 \\ 5c + 2p = 31 \end{cases}
$$

### 1. Prepare

Para sumir com o $p$, os coeficientes 3 e 2 precisam virar $6$ e $-6$: a primeira vezes 2, a segunda vezes $-3$.

### 2. Escreva

$4c + 6p = 38$ e $-15c - 6p = -93$

### 3. Some

$(4 - 15)c + (6 - 6)p = 38 - 93$, ou $-11c = -55$, então $c = 5$

### 4. Volte

$2 \cdot 5 + 3p = 19$, então $3p = 9$ e $p = 3$. Confira na outra: $5 \cdot 5 + 2 \cdot 3 = 31$.

Café a R\$ 5 e pão a R\$ 3.

> [!nao] Multiplicar só um lado
>
> Ao multiplicar uma equação, multiplique **todos** os termos, inclusive o número depois do igual.

## Uma, nenhuma ou infinitas

```figura
titulo: As três possibilidades para duas retas
plano: -1 7 -1 7
altura: 260
passo: Inclinações diferentes: elas se cruzam uma vez. Uma solução.
curva verde: 0.5*x+1
curva lilas: 5-x
ponto ambar: 8/3 7/3
passo: Paralelas: nunca se cruzam. Nenhuma solução.
curva verde: 0.5*x+1
curva lilas: 0.5*x+3
passo: A mesma reta, escrita de dois jeitos: infinitas soluções.
curva verde: 0.5*x+1
tracejado lilas: -1 0.5 7 4.5
```

Na conta, as letras somem todas, e o que sobra conta a história:

- $0 = 7$: **impossível**. Nenhuma solução. Ex.: $x + y = 2$ e $x + y = 9$.
- $0 = 0$: **indeterminado**. A segunda equação não trouxe novidade. Ex.: $x + y = 2$ e $2x + 2y = 4$.

Para duas equações $a_1x + b_1y = c_1$ e $a_2x + b_2y = c_2$, há um teste rápido:

$$
a_1b_2 - a_2b_1 \neq 0 \quad\Leftrightarrow\quad \text{uma única solução}
$$

Esse número é o **determinante**. Ele zera quando as retas têm a mesma inclinação. No sistema dos cafés: $2 \cdot 2 - 5 \cdot 3 = -11$, uma solução. Em $x + y = 2$ e $2x + 2y = 4$: $1 \cdot 2 - 2 \cdot 1 = 0$.

## Três incógnitas: escalone

Com três letras, cada equação é um **plano**, e a solução é o canto em que eles se encontram, como no canto de uma sala. O método é fazer uma **escada**: elimine até a última equação ter uma letra só.

$$
\begin{cases} x + y + z = 6 \\ 2x + y - z = 1 \\ x - y + z = 2 \end{cases}
$$

**Elimine o $x$** de baixo: segunda menos 2 vezes a primeira, e terceira menos a primeira.

```conta
As duas subtrações
(2x + y - z) - 2(x + y + z) = 1 - 2 \cdot 6 | segunda menos o dobro da primeira
-y - 3z = -11 | $y - 2y$ e $-z - 2z$: o $x$ sumiu
(x - y + z) - (x + y + z) = 2 - 6 | terceira menos a primeira
-2y = -4 | sumiram o $x$ e o $z$
```

$$
\begin{cases} x + y + z = 6 \\ \phantom{x} -y - 3z = -11 \\ \phantom{x} -2y = -4 \end{cases}
$$

```conta
Subir a escada
-2y = -4 \Rightarrow y = 2 | a equação com uma letra só
-2 - 3z = -11 | troque o $y$ na segunda
-3z = -9 \Rightarrow z = 3 | some 2 e divida por $-3$
x + 2 + 3 = 6 \Rightarrow x = 1 | troque os dois na primeira
2 + 2 - 3 = 1 \qquad 1 - 2 + 3 = 2 | prova nas outras duas originais
```

Solução: $(1, 2, 3)$. É o **escalonamento**, ou eliminação de Gauss. Computadores resolvem sistemas com milhares de incógnitas com variações dele.

## Quando nem tudo é reta

Se uma das equações é curva, use a substituição.

$$
\begin{cases} y = x^2 - 2 \\ y = x \end{cases}
$$

```conta
Igualar e resolver
x^2 - 2 = x | as duas valem $y$
x^2 - x - 2 = 0 | tudo para um lado
(x - 2)(x + 1) = 0 | dois números com produto $-2$ e soma $-1$
x = 2 \Rightarrow y = 2 | pela reta, $y = x$
x = -1 \Rightarrow y = -1 | a segunda solução
2^2 - 2 = 2 \qquad (-1)^2 - 2 = -1 | prova na parábola
```

**Duas** soluções: $(2, 2)$ e $(-1, -1)$.

```figura
titulo: A reta corta a parábola em dois pontos
plano: -4 4 -3 5
altura: 260
curva verde: x^2-2
curva lilas: x
ponto ambar: 2 2 | (2, 2) @ 2.9 1.6
ponto ambar: -1 -1 | (−1, −1) @ -2.3 -1
```

> [!atencao] Forme os pares certos
>
> As respostas são $(2, 2)$ e $(-1, -1)$. Misturar, como em $(2, -1)$, dá um ponto que não está em nenhuma das duas.

## Montar o sistema a partir do texto

**Misturei café de R\$ 40 o quilo com café de R\$ 60 e fiz 10 kg a R\$ 46. Quanto usei de cada?**

Uma equação para a **quantidade** e outra para o **dinheiro**:

$$
\begin{cases} x + y = 10 \\ 40x + 60y = 460 \end{cases}
$$

```conta
Por substituição
x = 10 - y | isole na primeira
40(10 - y) + 60y = 460 | troque na segunda, com parênteses
400 - 40y + 60y = 460 | distribua
20y = 60 \Rightarrow y = 3 | junte, tire 400 e divida
x = 10 - 3 = 7 | volte
40 \cdot 7 + 60 \cdot 3 = 280 + 180 = 460 | prova
```

São 7 kg do barato e 3 kg do caro.

> [!sim] Quantas equações preciso?
>
> Para achar duas incógnitas, duas informações **independentes**. Se o problema parece ter só uma, releia: a outra costuma estar escondida em uma palavra como “total” ou “juntos”.

## Indo mais fundo: a fórmula pronta

Faça a eliminação com letras e sai a **regra de Cramer**, para $ax + by = e$ e $cx + dy = f$.

```conta
Sumir com o $y$
adx + bdy = ed | a primeira vezes $d$
bcx + bdy = bf | a segunda vezes $b$: os $y$ ficaram iguais
(ad - bc)x = ed - bf | subtraia: o $y$ some
x = \frac{ed - bf}{ad - bc} | divida, se o de baixo não for zero
```

Para o $y$, multiplique a primeira por $c$ e a segunda por $a$:

$$
x = \frac{ed - bf}{ad - bc} \qquad\qquad y = \frac{af - ec}{ad - bc}
$$

O denominador é o mesmo determinante de antes, e agora se vê por que ele não pode ser zero. Teste com os cafés: $\frac{19 \cdot 2 - 3 \cdot 31}{2 \cdot 2 - 3 \cdot 5} = \frac{-55}{-11} = 5$.

Ela é elegante, mas pouco usada em sistemas grandes: o trabalho cresce muito mais depressa que o do escalonamento. As tabelas de números por trás disso são as **matrizes**, assunto da Álgebra Linear.

## Treine

**1.** Resolva $\begin{cases} x + 2y = 7 \\ 3x - 2y = 5 \end{cases}$.

> [!resposta] Ver a resposta
>
> O $2y$ e o $-2y$ já são opostos: some as duas. $4x = 12$, então $x = 3$.
>
> Na primeira: $3 + 2y = 7$, então $y = 2$.
>
> **$(3, 2)$**. Prova na outra: $9 - 4 = 5$.

**2.** Para que valor de $k$ o sistema $\begin{cases} 2x + 3y = 5 \\ 4x + ky = 1 \end{cases}$ não tem solução?

> [!resposta] Ver a resposta
>
> Determinante zero: $2 \cdot k - 4 \cdot 3 = 0$, então $2k = 12$ e $k = 6$.
>
> Confira se é nenhuma ou infinitas: a primeira vezes 2 dá $4x + 6y = 10$, e a segunda diz $4x + 6y = 1$.
>
> Impossível: retas paralelas. **$k = 6$**.

**3.** Em um estacionamento há 20 veículos, entre carros e motos, e 64 rodas. Quantos carros?

> [!resposta] Ver a resposta
>
> Veículos: $c + m = 20$. Rodas: $4c + 2m = 64$.
>
> Divida a segunda por 2: $2c + m = 32$. Menos a primeira: $c = 12$.
>
> **12 carros** e 8 motos. Prova: $48 + 16 = 64$ rodas.
