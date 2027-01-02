> [!definicao]
>
> **Boa ordenação:** todo conjunto **não vazio** de números naturais tem um **menor elemento**.

> [!analogia] A escada para o porão
>
> Uma escada que desce até o porão tem um último degrau. Não dá para descer para sempre: uma hora o pé bate no chão. Os naturais têm chão, o zero. Os inteiros negativos são uma escada sem porão, e as frações positivas são uma rampa que chega cada vez mais perto do chão e nunca pisa nele.

```figura
titulo: Naturais têm chão; frações, não
plano: -0.4 10 0 4.6
altura: 210
eixos: nenhum
segmento neutro: 0.4 3.2 9.4 3.2
ponto neutro: 0.8 3.2
ponto neutro: 2.2 3.2
ponto verde: 3.6 3.2 | menor
ponto neutro: 5 3.2
ponto verde: 6.4 3.2
ponto verde: 7.8 3.2
ponto neutro: 9.2 3.2
segmento neutro: 0.4 1.2 9.4 1.2
aberto erro: 0.8 1.2 | sem menor @ 1.9 1.9
ponto ambar: 8.8 1.2
ponto ambar: 4.8 1.2
ponto ambar: 2.8 1.2
ponto ambar: 1.8 1.2
ponto ambar: 1.3 1.2
```

## Onde falha

- **Inteiros:** $\{\dots, -3, -2, -1\}$ não tem menor.
- **Frações positivas:** $1, \frac{1}{2}, \frac{1}{4}, \frac{1}{8}\dots$ sempre há uma menor.

É uma propriedade especial dos naturais.

## O truque do menor contraexemplo

Para provar que algo vale para todo natural:

### 1. Suponha que não

existem contraexemplos.

### 2. Pegue o menor

chame de $m$. A boa ordenação garante que ele existe.

### 3. Ache outro ainda menor

ou mostre que $m$ não era contraexemplo. Absurdo.

**Exemplo: todo natural maior que 1 tem um divisor primo.** Suponha que não, e seja $m$ o menor sem divisor primo. $m$ não é primo (senão dividiria a si mesmo). Então $m = a \cdot b$, com $1 < a < m$. Como $a$ é menor que $m$, ele **tem** divisor primo, que também divide $m$. Absurdo. $\blacksquare$

```conta
Achar o divisor primo, descendo
60 = 4 \cdot 15 | o 60 não é primo: olhe um fator menor, o 4
4 = 2 \cdot 2 | o 4 também não é: olhe um fator menor, o 2
2 | é primo: a descida parou
60 = 2 \cdot 2 \cdot 15 = 2 \cdot 30 | o primo achado divide o número do começo
```

## Descida infinita

O mesmo golpe, em câmera lenta: “se existe uma solução, existe uma menor; e outra menor; e outra…”. Os naturais não descem para sempre. Logo, não existe solução.

**$a^2 = 2b^2$ não tem solução com naturais positivos.**

```conta
Uma solução daria outra menor
a^2 = 2b^2 | suponha que exista, com $a$ e $b$ positivos
a = 2c | $a^2$ é par, então $a$ é par
4c^2 = 2b^2 \Rightarrow b^2 = 2c^2 | ponha no lugar e divida por 2
(b, c) \text{ também é solução} | tem a mesma forma: um quadrado igual ao dobro do outro
b < a | porque $a^2 = 2b^2 > b^2$: é uma solução **menor**
```

Repita. A escada não tem porão. Absurdo.

> [!sim] Por que os programas param
>
> Um laço em que um contador natural **diminui** a cada volta tem de acabar. Quem garante isso é a boa ordenação.

> [!nao] Trocar uma pela outra
>
> Da boa ordenação sai a indução, e da indução sai a boa ordenação. Escolha a que deixar a prova mais curta.

## Treine

**1.** $\{12, 7, 30, 9\}$ tem menor elemento? E o conjunto dos múltiplos positivos de 6?

> [!resposta] Ver a resposta
>
> **7** e **6**.

**2.** Os reais maiores que 3 têm menor elemento?

> [!resposta] Ver a resposta
>
> **Não**. Dado um candidato $x > 3$, a média $\frac{x + 3}{2}$ é menor que ele e ainda passa de 3.
>
> Por exemplo: 3,1; 3,01; 3,001…

**3.** O algoritmo de Euclides troca $(a, b)$ por $(b, \text{resto})$. Por que ele para?

> [!resposta] Ver a resposta
>
> O resto é sempre menor que o divisor, e nunca é negativo.
>
> $(48, 18) \to (18, 12) \to (12, 6) \to (6, 0)$: os restos são $12, 6, 0$.
>
> Um natural que **diminui** a cada passo tem de chegar ao 0.
