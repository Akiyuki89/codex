> [!definicao]
>
> No mundo **binário**, os números são só $0$ e $1$, com

$$
1 + 1 = 0
$$

Chama-se $\mathbb{F}_2$. Listas de $n$ zeros e uns formam o [espaço vetorial](/conceitos/o-que-e-um-espaco-vetorial) $\mathbb{F}_2^n$.

> [!analogia] O interruptor da escada
>
> Há um interruptor em baixo e outro em cima. Apertar um muda a luz. Apertar o outro muda também. Apertar **os dois** não muda nada: $1 + 1 = 0$. Apertar o mesmo duas vezes, idem. Só importa se o número de apertos é par ou ímpar.

```figura
titulo: O espaço inteiro de três bits
plano: -0.8 3.6 -0.8 3
altura: igual
eixos: nenhum
passo: Os 8 vetores possíveis: os cantos de um cubo.
poligono neutro: 0 0 1.8 0 1.8 1.8 0 1.8
poligono neutro: 0.9 0.7 2.7 0.7 2.7 2.5 0.9 2.5
segmento neutro: 0 0 0.9 0.7
segmento neutro: 1.8 0 2.7 0.7
segmento neutro: 1.8 1.8 2.7 2.5
segmento neutro: 0 1.8 0.9 2.5
ponto verde: 0 0 | 000 @ -0.3 -0.25
ponto verde: 1.8 0 | 100 @ 2 -0.25
ponto verde: 0 1.8 | 001 @ -0.4 1.9
ponto verde: 1.8 1.8 | 101 @ 1.45 1.6
ponto verde: 0.9 0.7 | 010 @ 1.25 0.9
ponto verde: 2.7 0.7 | 110 @ 3.1 0.7
ponto verde: 0.9 2.5 | 011 @ 0.8 2.75
ponto verde: 2.7 2.5 | 111 @ 2.9 2.75
passo: Um subespaço de dimensão 2: 000, 110, 011, 101. Os de quantidade par de uns.
poligono neutro: 0 0 1.8 0 1.8 1.8 0 1.8
poligono neutro: 0.9 0.7 2.7 0.7 2.7 2.5 0.9 2.5
segmento neutro: 0 0 0.9 0.7
segmento neutro: 1.8 0 2.7 0.7
segmento neutro: 1.8 1.8 2.7 2.5
segmento neutro: 0 1.8 0.9 2.5
ponto ambar: 0 0 | 000 @ -0.3 -0.25
ponto ambar: 1.8 1.8 | 101 @ 1.45 1.6
ponto ambar: 2.7 0.7 | 110 @ 3.1 0.7
ponto ambar: 0.9 2.5 | 011 @ 0.8 2.75
```

## As duas contas

| $+$ | 0 | 1 |
| --- | --- | --- |
| **0** | 0 | 1 |
| **1** | 1 | 0 |

Multiplicar é o de sempre. Vetores somam casa a casa, sem “vai um”:

$$
1011 + 0110 = 1101
$$

É o **ou exclusivo** (XOR), a operação mais rápida de um computador. E menos é igual a mais: $\vec{v} + \vec{v} = \vec{0}$, então $-\vec{v} = \vec{v}$.

## Tudo continua valendo

Combinação linear, independência, base, posto, [escalonamento](/conceitos/escalonamento), inversa. As provas nunca usaram que os números eram reais, só que se podia somar, multiplicar e **dividir** por quem não é zero. Aqui, dividir por 1 é fácil.

**Resolva $\begin{cases} x + y = 1 \\ y + z = 1 \\ x + y + z = 0 \end{cases}$ em zeros e uns.**

### 1. Terceira mais primeira

$z = 1$

### 2. Segunda

$y = 0$

### 3. Primeira

$x = 1$

### 4. Confira

$1 + 0 + 1 = 0$ ✓

## Dá para contar tudo

Um subespaço de dimensão $k$ tem exatamente $2^k$ vetores: cada um dos $k$ da base entra ou não entra. “Infinitas soluções” vira “$2^k$ soluções”.

> [!nao] Perpendicular fica esquisito
>
> $(1, 1) \cdot (1, 1) = 1 + 1 = 0$: um vetor não nulo perpendicular **a si mesmo**. Não há tamanho nem ângulo aqui. O [complemento](/conceitos/complemento-ortogonal) pode até ser o próprio subespaço. As dimensões ainda somam $n$.

## O jogo das luzes

Em uma grade de lâmpadas, apertar uma muda ela e as vizinhas. Quais apertar para apagar tudo? Cada botão é um vetor de zeros e uns. A ordem não importa e apertar duas vezes não faz nada: é uma [combinação linear](/conceitos/combinacao-linear) binária. Resolve-se escalonando. Na grade $5 \times 5$, a matriz tem posto 23: só uma em cada **quatro** posições iniciais tem solução.

## Onde isso trabalha

- **Discos:** com três discos de dados, um quarto guarda a **soma** dos três. Queimou um? Some os outros: $a = (a + b + c) + b + c$.
- **[Correção de erros](/conceitos/codigo-de-hamming):** a internet, o QR code, os satélites.
- **Criptografia:** somar a mensagem a uma chave de bits ao acaso, do mesmo tamanho e usada uma única vez, é a única cifra com segurança **provada**.

> [!sim] E com outros números?
>
> Funciona com qualquer quantidade **prima** de números: 3, 5, 7… Com 4 no relógio comum, não: $2 \times 2 = 0$ sem que 2 seja zero, e não dá para dividir por 2.

## Treine

**1.** $11010 + 10110$.

> [!resposta] Ver a resposta
>
> $01100$.

**2.** Quantos vetores tem um subespaço de dimensão 5?

> [!resposta] Ver a resposta
>
> $32$.

**3.** $110$, $011$, $101$ são independentes?

> [!resposta] Ver a resposta
>
> **Não**: a soma dos três é $000$.
