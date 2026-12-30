> [!definicao]
>
> O **somatório**, escrito com a letra grega $\sum$ (sigma), é um jeito curto de escrever uma **soma com regra**. Ele diz onde começar, onde parar e o que somar em cada passo.

> [!analogia] A lista de compras do mês
>
> “Todo dia, do 1 ao 30, compre pão.” Você não escreve trinta vezes a palavra pão. Dá o **início**, o **fim** e **o que fazer** a cada dia. O $\sum$ é essa ordem, e o índice é o calendário na parede, virando de um em um.

```figura
titulo: O índice anda, e a soma cresce
plano: 0 6.5 0 34
altura: 260
marcas: 1 5
passo: k = 1: some 1² = 1. Total: 1.
retangulo verde: 0.7 0 0.6 1 | 1 @ 1 3
passo: k = 2: some 2² = 4. Total: 5.
retangulo neutro: 0.7 0 0.6 1 | 1 @ 1 3
retangulo neutro: 1.7 0 0.6 1
retangulo verde: 1.7 1 0.6 4 | 5 @ 2 7
passo: k = 3: some 3² = 9. Total: 14.
retangulo neutro: 0.7 0 0.6 1 | 1 @ 1 3
retangulo neutro: 1.7 0 0.6 5 | 5 @ 2 7
retangulo neutro: 2.7 0 0.6 5
retangulo verde: 2.7 5 0.6 9 | 14 @ 3 16
passo: k = 4: some 4² = 16. Total: 30. Chegou ao fim.
retangulo neutro: 0.7 0 0.6 1 | 1 @ 1 3
retangulo neutro: 1.7 0 0.6 5 | 5 @ 2 7
retangulo neutro: 2.7 0 0.6 14 | 14 @ 3 16
retangulo neutro: 3.7 0 0.6 14
retangulo verde: 3.7 14 0.6 16 | 30 @ 4 32
```

## Ler o símbolo

$$
\sum_{\verde{k} = \lilas{1}}^{\ambar{4}} k^2 = 1^2 + 2^2 + 3^2 + 4^2 = 30
$$

- **$\verde{k}$:** o **índice**, o contador.
- **$\lilas{1}$, embaixo:** onde ele começa.
- **$\ambar{4}$, em cima:** onde ele para. O 4 **entra**.
- **$k^2$:** o que somar em cada volta.

O nome do contador não importa: $\sum k^2$ e $\sum i^2$ dão o mesmo resultado, e a letra desaparece quando a soma termina.

> [!sim] Travou? Escreva os três primeiros
>
> Troque $k$ pelos primeiros números, ponha reticências e escreva o último. Quase todo erro de somatório morre aí.

> [!atencao] Quantos termos são?
>
> De $a$ até $b$, são $b - a + 1$. De 3 até 10, oito termos, e não sete: as duas pontas contam.

## O que pode sair

**Constante que multiplica sai para fora:**

$$
\sum_{k=1}^{n} 5a_k = 5\sum_{k=1}^{n} a_k
$$

É pôr o 5 em evidência.

**Somas se separam:**

$$
\sum_{k=1}^{n} (a_k + b_k) = \sum_{k=1}^{n} a_k + \sum_{k=1}^{n} b_k
$$

É só mudar a ordem das parcelas.

**Constante sozinha se repete:**

$$
\sum_{k=1}^{n} 7 = \underbrace{7 + 7 + \cdots + 7}_{n} = 7n
$$

> [!nao] Produto e quadrado não atravessam
>
> $\sum a_kb_k$ **não é** $\sum a_k \cdot \sum b_k$. Com $1, 2$ e $1, 2$: a primeira dá $1 + 4 = 5$, e a segunda, $3 \cdot 3 = 9$.

## As três somas famosas

$$
\sum_{k=1}^{n} k = \frac{n(n + 1)}{2}
$$

$$
\sum_{k=1}^{n} k^2 = \frac{n(n + 1)(2n + 1)}{6}
$$

$$
\sum_{k=1}^{n} k^3 = \left(\frac{n(n + 1)}{2}\right)^2
$$

A última é surpreendente: a soma dos cubos é o **quadrado** da soma. Confira: $1 + 8 + 27 = 36 = (1 + 2 + 3)^2$.

E a da [PG](/conceitos/progressao-aritmetica-e-geometrica):

$$
\sum_{k=0}^{n} q^k = \frac{q^{n+1} - 1}{q - 1}
$$

## Calcular juntando as peças

**Quanto é $\displaystyle\sum_{k=1}^{20} (3k^2 - 2k + 5)$?**

### 1. Separe

$3\sum k^2 - 2\sum k + \sum 5$

### 2. Troque cada uma

$\sum k^2 = \frac{20 \cdot 21 \cdot 41}{6} = 2870$ e $\sum k = 210$

### 3. Faça a conta

$3 \cdot 2870 - 2 \cdot 210 + 5 \cdot 20$

### 4. Resultado

$8610 - 420 + 100 = 8290$

## Mudar o começo

Às vezes convém começar do zero. Faça $j = k - 1$ e corrija **tudo**: as duas pontas e o que está dentro.

$$
\sum_{k=1}^{5} 2^{k - 1} = \sum_{j=0}^{4} 2^j
$$

E para começar no meio, desconte o que não quer:

$$
\sum_{k=11}^{20} k = \sum_{k=1}^{20} k - \sum_{k=1}^{10} k = 210 - 55 = 155
$$

## O primo que multiplica

O **produtório** usa a letra pi maiúscula e multiplica em vez de somar:

$$
\prod_{k=1}^{5} k = 1 \cdot 2 \cdot 3 \cdot 4 \cdot 5 = 120 = 5!
$$

O logaritmo transforma um no outro: $\log \prod a_k = \sum \log a_k$. Veja as [propriedades dos logaritmos](/conceitos/propriedades-dos-logaritmos).

## Indo mais fundo: a soma telescópica

Um telescópio de pirata: os tubos se encaixam uns nos outros, e só as **pontas** ficam de fora. Veja esta soma:

$$
\sum_{k=1}^{n} \frac{1}{k(k + 1)}
$$

Cada parcela pode ser quebrada em duas: $\frac{1}{k(k+1)} = \frac{1}{k} - \frac{1}{k+1}$. Escreva por extenso:

$$
\left(1 - \cancel{\frac{1}{2}}\right) + \left(\cancel{\frac{1}{2}} - \cancel{\frac{1}{3}}\right) + \cdots + \left(\cancel{\frac{1}{n}} - \frac{1}{n + 1}\right) = 1 - \frac{1}{n + 1}
$$

Tudo no meio se cancela. Com $n$ enorme, a soma vai para **1**.

O mesmo truque prova a soma dos números. Como $(k + 1)^2 - k^2 = 2k + 1$, some os dois lados de 1 a $n$. À esquerda, telescópio: $(n + 1)^2 - 1$. À direita, $2\sum k + n$. Isole:

$$
\sum_{k=1}^{n} k = \frac{(n + 1)^2 - 1 - n}{2} = \frac{n(n + 1)}{2}
$$

## Treine

**1.** Escreva com sigma: $2 + 4 + 6 + \cdots + 100$. Quanto dá?

> [!resposta] Ver a resposta
>
> $\sum_{k=1}^{50} 2k = 2 \cdot \frac{50 \cdot 51}{2} = 2550$.

**2.** Calcule $\displaystyle\sum_{k=0}^{3} (-1)^k \cdot k^2$.

> [!resposta] Ver a resposta
>
> $0 - 1 + 4 - 9 = -6$.

**3.** Quantos apertos de mão há em uma sala com $n$ pessoas, se todas se cumprimentam?

> [!resposta] Ver a resposta
>
> A primeira aperta $n - 1$ mãos, a segunda, mais $n - 2$, e assim até 1: $\sum_{k=1}^{n-1} k = \frac{(n - 1)n}{2}$.
