> [!definicao]
>
> **Conjuntos numéricos** são famílias de números. Cada família nova apareceu porque a anterior não conseguia responder a alguma pergunta do dia a dia.

> [!analogia] As bonecas russas
>
> A menor boneca guarda os números de contar. Ela cabe dentro de outra, que também tem os negativos. Essa cabe em outra, com as frações. E a maior de todas guarda todos os pontos da reta. Quem está na menor está em **todas** as outras.

```figura
titulo: Cada família cobre mais da reta
plano: -4.4 4.4 -1 1
altura: 130
eixos: x
marcas: 1 1
passo: Naturais: contam coisas inteiras. 0, 1, 2, 3…
ponto verde: 0 0
ponto verde: 1 0
ponto verde: 2 0
ponto verde: 3 0
ponto verde: 4 0
passo: Inteiros: entram os negativos, para dívida e temperatura.
ponto verde: 0 0
ponto verde: 1 0
ponto verde: 2 0
ponto verde: 3 0
ponto verde: 4 0
ponto lilas: -1 0
ponto lilas: -2 0
ponto lilas: -3 0
ponto lilas: -4 0
passo: Racionais: entram os pedaços, como meia pizza.
ponto ambar: 0.5 0 | 1/2
ponto ambar: -1.5 0 | −3/2
ponto ambar: 2.75 0 | 11/4
passo: Irracionais: moram na reta, mas nenhuma fração cai neles.
ponto erro: raiz(2) 0 | √2
ponto erro: pi 0 | π
ponto erro: -raiz(5) 0 | −√5
passo: Reais: todos juntos. A reta fica sem buraco nenhum.
segmento verde: -4.4 0 4.4 0
```

## Uma família para cada pergunta

**Quantas bananas?** Bastam os **naturais**:

$$
\mathbb{N} = \{0, 1, 2, 3, 4, \ldots\}
$$

**Quanto sobra se eu tenho 3 e devo 5?** Nenhum natural responde. Entram os **inteiros**, com os negativos:

$$
\mathbb{Z} = \{\ldots, -3, -2, -1, 0, 1, 2, 3, \ldots\}
$$

**Quanto cada um come, com 3 pizzas para 4 pessoas?** Nenhum inteiro responde. Entram os **racionais**, que são todas as frações:

$$
\mathbb{Q} = \left\{ \frac{p}{q} \;\middle|\; p \in \mathbb{Z},\ q \in \mathbb{Z},\ q \neq 0 \right\}
$$

A fórmula se lê assim: “todos os $\frac{p}{q}$ **tais que** $p$ e $q$ são inteiros e $q$ não é zero”. O sinal $\in$ quer dizer “pertence a”.

**Quanto mede a diagonal de um quadrado de lado 1?** Aqui veio o susto da Grécia antiga: **nenhuma fração** responde. A medida é $\sqrt{2}$, um **irracional**.

Junte racionais e irracionais e você tem os **reais**, $\mathbb{R}$: todos os pontos da reta.

$$
\mathbb{N} \subset \mathbb{Z} \subset \mathbb{Q} \subset \mathbb{R}
$$

O sinal $\subset$ quer dizer “está contido em”: é a boneca dentro da boneca.

## Como saber de que família é

Olhe para as casas depois da vírgula:

| As casas… | Exemplo | Família |
| --- | --- | --- |
| não existem | $7$ | inteiro |
| acabam | $0,75 = \frac{3}{4}$ | racional |
| se repetem para sempre | $0,333\ldots = \frac{1}{3}$ | racional |
| continuam sem repetir | $\pi = 3,14159\ldots$ | irracional |

## Transformar uma dízima em fração

Uma **dízima** é um número com casas que se repetem, como $0,777\ldots$. O truque é fazer a parte infinita **sumir em uma subtração**. Chame o número de $x$:

$$
\begin{aligned} x &= 0,777\ldots \\ 10x &= 7,777\ldots \end{aligned}
$$

As duas linhas têm a mesma cauda infinita. Subtraia uma da outra:

```conta
Apagar a cauda
10x - x = 7,777\ldots - 0,777\ldots | subtraia lado a lado
9x = 7 | as caudas são iguais: somem inteiras
x = \frac{7}{9} | divida por 9
```

Se a parte que se repete tem **dois** algarismos, multiplique por 100. Se tem três, por 1000. E se há algarismos **antes** da repetição, são precisas duas multiplicações:

```conta
Com um intruso: $x = 0,1666\ldots$
10x = 1,666\ldots | ande uma casa: agora só há repetição depois da vírgula
100x = 16,666\ldots | ande mais uma: a mesma cauda
100x - 10x = 16,666\ldots - 1,666\ldots = 15 | subtraia: a cauda some
90x = 15 \Rightarrow x = \frac{15}{90} = \frac{1}{6} | divida por 90 e simplifique por 15
```

> [!atencao] O caso que parece erro
>
> Use o truque em $0,999\ldots$ e o resultado é $\frac{9}{9} = 1$. Está certo: $0,999\ldots$ e $1$ são **o mesmo número**, escrito de dois jeitos. Entre eles não cabe nenhum outro.

```conta
A conta do $0,999\ldots$
x = 0,999\ldots | dê um nome
10x = 9,999\ldots | uma casa para a frente
10x - x = 9 \Rightarrow 9x = 9 | a cauda some
x = 1 | confira por outro caminho: $3 \cdot 0,333\ldots = 3 \cdot \frac{1}{3} = 1$
```

## Indo mais fundo: por que raiz de 2 não é fração

A prova é uma das mais bonitas da matemática. Ela supõe o contrário e chega a um absurdo.

### 1. Suponha que seja fração

Diga que $\sqrt{2} = \frac{p}{q}$, já **simplificada** ao máximo. Então $p$ e $q$ não são os dois pares, senão daria para dividir por 2.

### 2. Eleve ao quadrado

$2 = \frac{p^2}{q^2}$, ou seja, $p^2 = 2q^2$. Logo $p^2$ é par, e só número par tem quadrado par. Então $p$ é par: $p = 2k$.

### 3. Troque de volta

$(2k)^2 = 2q^2$ vira $q^2 = 2k^2$. Pelo mesmo motivo, $q$ também é par.

### 4. O absurdo

Os dois são pares, e no começo garantimos que não eram. A única coisa que pode estar errada é a suposição. Logo, $\sqrt{2}$ **não é fração**.

```conta
As contas da prova, juntas
\sqrt{2} = \frac{p}{q} | suponha: fração já simplificada
2 = \frac{p^2}{q^2} \Rightarrow p^2 = 2q^2 | eleve ao quadrado e multiplique por $q^2$
p = 2k | $p^2$ é par, e ímpar vezes ímpar é ímpar: logo $p$ é par
4k^2 = 2q^2 | ponha $p = 2k$: $(2k)^2 = 4k^2$
q^2 = 2k^2 | divida por 2: agora é $q$ que tem de ser par
\erro{p \text{ e } q \text{ pares}} | contradiz “já simplificada”: a suposição caiu
```

## Treine

**1.** A que famílias pertence o número $-5$?

> [!resposta] Ver a resposta
>
> Inteiros, racionais e reais. Não é natural, por ser negativo. É racional porque $-5 = \frac{-5}{1}$.

**2.** Escreva $0,272727\ldots$ como fração.

> [!resposta] Ver a resposta
>
> Repetem-se dois algarismos, então multiplique por 100: $100x = 27,2727\ldots$
>
> $$
> 100x - x = 27 \;\Rightarrow\; 99x = 27 \;\Rightarrow\; x = \frac{27}{99} = \frac{3}{11}
> $$
>
> A última conta divide em cima e embaixo por 9.

**3.** $\sqrt{9}$ é irracional?

> [!resposta] Ver a resposta
>
> Não. $\sqrt{9} = 3$, um natural. O sinal de raiz não decide nada sozinho: só as raízes que **não** são exatas dão irracionais.
