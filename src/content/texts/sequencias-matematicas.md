> [!definicao]
>
> Uma **sequência** é uma lista de números **em ordem**, um para cada posição: primeiro, segundo, terceiro… Em geral, uma **regra** diz qual é o próximo.

> [!analogia] As poltronas numeradas
>
> Um cinema com uma fila que não acaba. Cada poltrona tem um **número de lugar** e uma **pessoa** sentada. O número do lugar é a posição, $n$. A pessoa é o termo, $a_n$. Trocar duas pessoas de lugar cria outra sequência, mesmo que o público seja o mesmo.

```figura
titulo: Cada posição tem um termo
plano: 0 7.5 -0.5 14
altura: 260
marcas: 1 2
passo: A regra 2n: 2, 4, 6, 8… Os pontos ficam alinhados.
ponto verde: 1 2
ponto verde: 2 4
ponto verde: 3 6
ponto verde: 4 8
ponto verde: 5 10
ponto verde: 6 12
passo: Fibonacci, 1, 1, 2, 3, 5, 8, 13: cada termo é a soma dos dois anteriores.
ponto lilas: 1 1
ponto lilas: 2 1
ponto lilas: 3 2
ponto lilas: 4 3
ponto lilas: 5 5
ponto lilas: 6 8
ponto lilas: 7 13
passo: 12/n: 12, 6, 4, 3… Os termos se aproximam de zero.
ponto ambar: 1 12
ponto ambar: 2 6
ponto ambar: 3 4
ponto ambar: 4 3
ponto ambar: 5 2.4
ponto ambar: 6 2
ponto ambar: 7 12/7
```

Não há linha ligando os pontos: não existe a posição 2,5.

## A escrita

$$
a_1,\; a_2,\; a_3,\; \ldots,\; \verde{a}_{\lilas{n}},\; \ldots
$$

O $\verde{a}$ é o nome da sequência, e o $\lilas{n}$, embaixo, é a **posição**. O $a_5$ se lê “a cinco” e é o quinto termo.

> [!atencao] O número de baixo não multiplica
>
> $a_5$ não é $a \cdot 5$. E alguns textos começam a contar do zero, com $a_0$. Confira antes de fazer contas.

## Dois jeitos de dar a regra

**Termo geral:** uma fórmula que usa só a posição.

$$
a_n = n^2 + 1 \quad\Rightarrow\quad 2, 5, 10, 17, 26, \ldots
$$

```conta
Trocar o $n$ pela posição
a_1 = 1^2 + 1 = 2 | primeira posição
a_2 = 2^2 + 1 = 5 | segunda
a_3 = 3^2 + 1 = 10 | terceira
a_{100} = 100^2 + 1 = 10.001 | o centésimo sai **direto**, sem os do meio
```

**Recorrência:** o começo, e como sair de um termo para o próximo.

$$
a_1 = 3 \qquad\qquad a_{n} = 2a_{n-1} + 1
$$

```conta
Um termo de cada vez
a_1 = 3 | o começo foi dado
a_2 = 2 \cdot 3 + 1 = 7 | o dobro do anterior, mais 1
a_3 = 2 \cdot 7 + 1 = 15 | agora o anterior é o 7
a_4 = 2 \cdot 15 + 1 = 31 | e assim por diante
```

Para chegar ao centésimo, é preciso passar por **todos** os anteriores.

> [!nao] Recorrência sem começo não diz nada
>
> Só com $a_n = 2a_{n-1} + 1$, a sequência pode ser $3, 7, 15$ ou $0, 1, 3$. O primeiro termo faz parte da regra.

## Descobrir a regra

**Qual é a regra de $3, 7, 11, 15$?**

1. **Diferenças entre vizinhos:** $4, 4, 4$. Constantes: é uma reta, $4n - 1$.
2. Se não forem constantes, **razões**: em $5, 10, 20, 40$, dá sempre 2: $5 \cdot 2^{n-1}$.
3. Se nenhuma for, as **diferenças das diferenças**. Em $2, 5, 10, 17$, as primeiras são $3, 5, 7$ e as segundas, $2, 2$. Constantes na segunda rodada: é um **quadrado**, $n^2 + 1$.
4. Olhe os sinais. Se alternam, há um $(-1)^n$ no meio.

```conta
Da diferença à fórmula, em $3, 7, 11, 15$
7 - 3 = 11 - 7 = 15 - 11 = 4 | diferença constante: o $n$ vem multiplicado por 4
4n + c | uma reta; falta o ajuste $c$
4 \cdot 1 + c = 3 \Rightarrow c = -1 | use o primeiro termo
a_n = 4n - 1 | a regra
a_4 = 4 \cdot 4 - 1 = 15 | prova com um termo que não foi usado
```

> [!atencao] Quatro números não provam uma regra
>
> $1, 2, 4, 8, 16$ parece dobrar. Mas, contando em quantas regiões as retas entre pontos de um círculo podem dividi-lo no máximo, a sequência é $1, 2, 4, 8, 16, \erro{31}$. Um padrão é um palpite até ser [provado](/conceitos/inducao-matematica).

## Para onde ela vai

| Sequência | Comportamento | Nome |
| --- | --- | --- |
| $\frac{1}{n}$ | chega cada vez mais perto de 0 | **converge** |
| $\frac{2n}{n + 1}$ | chega cada vez mais perto de 2 | **converge** |
| $n^2$ | passa de qualquer número | diverge |
| $(-1)^n$ | $-1, 1, -1, 1$, sem parar | diverge |

```conta
Os termos de $\frac{2n}{n + 1}$, de longe
n = 1: \; \frac{2}{2} = 1 | começa longe do 2
n = 9: \; \frac{18}{10} = 1,8 | falta 0,2
n = 99: \; \frac{198}{100} = 1,98 | falta 0,02
2 - \frac{2n}{n + 1} = \frac{2n + 2 - 2n}{n + 1} = \frac{2}{n + 1} | a distância até o 2, para qualquer $n$: encolhe até zero
```

Convergir é ter um **limite**: um número de que os termos ficam tão perto quanto se quiser, e não saem mais. A ideia é aprofundada em [A ideia de limite](/conceitos/a-ideia-de-limite).

**Uma ferramenta:** se a sequência só cresce e tem um teto, ela obrigatoriamente converge. Não tem para onde fugir.

## Fibonacci

$$
F_1 = F_2 = 1 \qquad\qquad F_n = F_{n-1} + F_{n-2}
$$

$$
1, 1, 2, 3, 5, 8, 13, 21, 34, 55, \ldots
$$

Divida cada termo pelo anterior:

$$
\frac{3}{2} = 1,5 \qquad \frac{8}{5} = 1,6 \qquad \frac{21}{13} \approx 1,615 \qquad \frac{55}{34} \approx 1,618
$$

Essa sequência de divisões converge para a **razão áurea**:

$$
\varphi = \frac{1 + \sqrt{5}}{2} \approx 1,618
$$

## Indo mais fundo: de onde sai a razão áurea

Chame de $L$ o número para onde as divisões vão. Divida a regra por $F_{n-1}$:

$$
\frac{F_n}{F_{n-1}} = 1 + \frac{F_{n-2}}{F_{n-1}}
$$

Muito adiante, a fração da esquerda é quase $L$, e a da direita, quase $\frac{1}{L}$:

```conta
Resolver para $L$
L = 1 + \frac{1}{L} | a regra, no limite
L^2 = L + 1 | multiplique tudo por $L$
L^2 - L - 1 = 0 | tudo para um lado
L = \frac{1 \pm \sqrt{1 + 4}}{2} | Bhaskara, com $a = 1$, $b = -1$ e $c = -1$
L = \frac{1 + \sqrt{5}}{2} \approx 1,618 | as divisões são positivas: fica o mais
```

O mesmo raciocínio dá um termo geral para Fibonacci, a **fórmula de Binet**:

$$
F_n = \frac{\varphi^n - \psi^n}{\sqrt{5}} \qquad\text{com}\qquad \psi = \frac{1 - \sqrt{5}}{2}
$$

```conta
Por que ela funciona
\varphi^2 = \varphi + 1 \qquad \psi^2 = \psi + 1 | os dois são as raízes de $L^2 = L + 1$
\varphi^n = \varphi^{n-1} + \varphi^{n-2} | multiplique por $\varphi^{n-2}$: obedece à regra de Fibonacci
\varphi - \psi = \frac{2\sqrt{5}}{2} = \sqrt{5} | o mesmo vale para $\psi$; agora ajuste o começo
F_1 = \frac{\varphi - \psi}{\sqrt{5}} = 1 | o primeiro termo bate
F_2 = \frac{\varphi^2 - \psi^2}{\sqrt{5}} = \frac{\varphi - \psi}{\sqrt{5}} = 1 | $\varphi^2 - \psi^2 = (\varphi + 1) - (\psi + 1)$: o segundo também
```

Mesma regra e mesmo começo: é a mesma sequência. Com $n = 10$: $\varphi^{10} \approx 122,992$, $\psi^{10} \approx 0,008$, e $\frac{122,984}{2,236} \approx 55$. Cheia de $\sqrt{5}$, e o resultado é sempre um **inteiro**: o valor exato é 55.

## Treine

**1.** Escreva os 4 primeiros termos de $a_n = (-1)^n \cdot n$.

> [!resposta] Ver a resposta
>
> $n$ ímpar: $(-1)^n = -1$. $n$ par: $(-1)^n = 1$.
>
> $a_1 = -1$, $a_2 = 2$, $a_3 = -3$ e $a_4 = 4$.
>
> **$-1, 2, -3, 4$**.

**2.** Ache o termo geral de $\frac{1}{2}, \frac{2}{3}, \frac{3}{4}, \frac{4}{5}$. Para onde ela vai?

> [!resposta] Ver a resposta
>
> O de cima é a posição, e o de baixo, uma a mais: **$a_n = \frac{n}{n + 1}$**.
>
> Falta para 1: $1 - \frac{n}{n + 1} = \frac{1}{n + 1}$, que encolhe até zero.
>
> Vai para **1**.

**3.** Com $a_1 = 1$ e $a_n = a_{n-1} + n$, calcule $a_5$.

> [!resposta] Ver a resposta
>
> $a_2 = 1 + 2 = 3$ e $a_3 = 3 + 3 = 6$.
>
> $a_4 = 6 + 4 = 10$ e $a_5 = 10 + 5 = 15$.
>
> **15**. São os números triangulares.
