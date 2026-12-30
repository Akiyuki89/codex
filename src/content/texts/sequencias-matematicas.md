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

Quer o centésimo? $a_{100} = 100^2 + 1 = 10.001$. Direto.

**Recorrência:** o começo, e como sair de um termo para o próximo.

$$
a_1 = 3 \qquad\qquad a_{n} = 2a_{n-1} + 1
$$

$$
3 \;\to\; 7 \;\to\; 15 \;\to\; 31 \;\to\; \ldots
$$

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

$$
L = 1 + \frac{1}{L} \quad\Rightarrow\quad L^2 - L - 1 = 0 \quad\Rightarrow\quad L = \frac{1 + \sqrt{5}}{2}
$$

O mesmo raciocínio dá um termo geral para Fibonacci, a **fórmula de Binet**:

$$
F_n = \frac{\varphi^n - \psi^n}{\sqrt{5}} \qquad\text{com}\qquad \psi = \frac{1 - \sqrt{5}}{2}
$$

Cheia de $\sqrt{5}$, e o resultado é sempre um **inteiro**. Com $n = 10$, dá exatamente 55.

## Treine

**1.** Escreva os 4 primeiros termos de $a_n = (-1)^n \cdot n$.

> [!resposta] Ver a resposta
>
> $-1, 2, -3, 4$.

**2.** Ache o termo geral de $\frac{1}{2}, \frac{2}{3}, \frac{3}{4}, \frac{4}{5}$. Para onde ela vai?

> [!resposta] Ver a resposta
>
> $a_n = \frac{n}{n + 1}$. Vai para **1**.

**3.** Com $a_1 = 1$ e $a_n = a_{n-1} + n$, calcule $a_5$.

> [!resposta] Ver a resposta
>
> $1, 3, 6, 10, 15$. Então $a_5 = 15$. São os números triangulares.
