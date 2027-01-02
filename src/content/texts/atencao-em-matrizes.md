> [!definicao]
>
> A **atenção** mistura as linhas de uma tabela conforme a semelhança entre elas:

$$
\text{saída} = \operatorname{softmax}\!\left(\frac{QK^T}{\sqrt{d}}\right)V
$$

$Q$ são as **perguntas**, $K$ as **etiquetas** e $V$ os **conteúdos**, uma linha por palavra.

> [!analogia] A sala de aula
>
> Você tem uma dúvida (a pergunta). Cada colega tem um crachá com o que sabe (a etiqueta). Você olha os crachás, presta **muita** atenção em quem combina, pouca nos outros, e junta o que eles dizem (o conteúdo). Todos fazem isso ao mesmo tempo, cada um com a sua dúvida.

```figura
titulo: A pergunta escolhe os pesos
plano: -3.4 3.8 -2.8 3
altura: igual
controle: g 0 360 40 5
leitura: pesos: A {100*exp(2*cos((g-20)*pi/180))/(exp(2*cos((g-20)*pi/180))+exp(2*cos((g-110)*pi/180))+exp(2*cos((g-230)*pi/180)))}%, B {100*exp(2*cos((g-110)*pi/180))/(exp(2*cos((g-20)*pi/180))+exp(2*cos((g-110)*pi/180))+exp(2*cos((g-230)*pi/180)))}%, C {100*exp(2*cos((g-230)*pi/180))/(exp(2*cos((g-20)*pi/180))+exp(2*cos((g-110)*pi/180))+exp(2*cos((g-230)*pi/180)))}%
seta neutro: 0 0 1.879 0.684 | A @ 2.2 0.95
seta neutro: 0 0 -0.684 1.879 | B @ -0.8 2.25
seta neutro: 0 0 -1.286 -1.532 | C @ -1.5 -1.9
seta ambar: 0 0 2.4*cos(g*pi/180) 2.4*sen(g*pi/180)
```

## De onde saem Q, K e V

De cada vetor $\vec{x}$ da frase, com três matrizes **aprendidas**: $XW_Q$, $XW_K$, $XW_V$. A mesma palavra tem três papéis.

## Uma palavra, passo a passo

**A pergunta é $(1, 2)$. As etiquetas são $(1, 0)$, $(0, 1)$, $(1, 1)$, e os conteúdos, 10, 20 e 30.**

### 1. Produtos escalares

$1 \cdot 1 + 2 \cdot 0 = 1$; $\;0 + 2 = 2$; $\;1 + 2 = 3$

### 2. Divida por √2

$0,71;\; 1,41;\; 2,12$

### 3. Softmax

$0,14;\; 0,28;\; 0,58$

### 4. Média dos conteúdos

$1,4 + 5,7 + 17,3 = 24,4$

O **softmax** troca cada nota $z_i$ por $\frac{e^{z_i}}{\sum e^{z_j}}$: tudo positivo, soma 1, e a maior ganha destaque.

```conta
Os passos 3 e 4, abertos
e^{0,71} \approx 2,03, \quad e^{1,41} \approx 4,11, \quad e^{2,12} \approx 8,34 | a exponencial deixa tudo positivo e aumenta as diferenças
2,03 + 4,11 + 8,34 = 14,48 | a soma
\frac{2,03}{14,48} \approx 0,14 | peso do primeiro
\frac{4,11}{14,48} \approx 0,284 | peso do segundo
\frac{8,34}{14,48} \approx 0,576 | peso do terceiro; os três somam 1
0,14 \cdot 10 + 0,284 \cdot 20 + 0,576 \cdot 30 \approx 24,4 | média dos conteúdos, com esses pesos
```

A média simples de 10, 20 e 30 seria 20. A resposta foi puxada para 30, o conteúdo da etiqueta que mais combinou.

## Em matriz, todas juntas

$QK^T$ é uma tabela palavra $\times$ palavra: na casa $(i, j)$, o quanto a palavra $i$ se interessa pela $j$. É parente da [matriz de Gram](/conceitos/matriz-de-gram). Depois do softmax em cada **linha**, multiplicar por $V$ faz todas as médias de uma vez.

**“O gato subiu na mesa porque ele estava com medo.”** Na linha de “ele”, o peso maior tende a cair em “gato”. O vetor de “ele” sai carregado de gato. É assim que “banco” descobre se é de praça ou de dinheiro.

> [!nao] Por que dividir por √d
>
> Com vetores de 512 números, os produtos escalares ficam enormes. O softmax então dá 100% a um só, a derivada vira zero, e nada se aprende. A raiz põe as notas de volta em um tamanho saudável.

```conta
De onde vem o $\sqrt{d}$
\vec{q} \cdot \vec{k} = q_1k_1 + q_2k_2 + \dots + q_dk_d | uma soma de $d$ parcelas
\text{variância de cada parcela} = 1 | com números típicos, de média 0 e variância 1
\text{variância da soma} = d | parcelas independentes: as variâncias somam
\text{tamanho típico} = \sqrt{d} | o desvio padrão é a raiz da variância
\frac{\vec{q} \cdot \vec{k}}{\sqrt{d}} \text{ tem tamanho típico } 1 | dividir desfaz o crescimento
```

Com $d = 512$, $\sqrt{d} \approx 22,6$. Duas notas, 22,6 e 0, dariam pesos $\frac{e^{22,6}}{e^{22,6} + 1}$, quase 100%, e quase nada. Divididas, viram 1 e 0, com pesos $\frac{2,72}{2,72 + 1} \approx 73\%$ e 27%.

> [!nao] Atenção não sabe a ordem
>
> Embaralhe as palavras e a saída sai embaralhada do mesmo jeito: a conta não enxerga posições. Por isso se **soma** a cada palavra um vetor que diz o lugar dela. Muitos usam [giros](/conceitos/rotacao-com-matrizes): a palavra na posição $n$ gira $n$ vezes um ângulo.

## Várias cabeças

Em vez de uma atenção grande, fazem-se várias menores, com matrizes diferentes. Uma pode ligar pronome a nome, outra verbo a sujeito. Os resultados são postos lado a lado e misturados por mais uma matriz.

## O preço

Todas olham para todas: $n^2$. Uma frase de 10 palavras dá 100 notas. Um livro de 100 mil dá 10 **bilhões**. Boa parte da pesquisa é sobre pagar menos: olhar só para perto, resumir, ou reaproveitar as etiquetas já calculadas.

> [!sim] E ao gerar texto?
>
> A palavra de agora não pode espiar as que ainda não foram escritas. Põe-se $-\infty$ nas casas do futuro antes do softmax: $e^{-\infty} = 0$. É uma [máscara](/conceitos/produto-de-hadamard) em triângulo.

```conta
Notas $1$, $2$ e uma do futuro
(1,\; 2,\; -\infty) | a terceira palavra ainda não foi escrita
e^1 \approx 2,72, \quad e^2 \approx 7,39, \quad e^{-\infty} = 0 | o futuro vira zero
\frac{2,72}{10,11} \approx 0,27, \quad \frac{7,39}{10,11} \approx 0,73, \quad 0 | os pesos ainda somam 1, só com o passado
```

## Treine

**1.** Softmax de $(0, 0, 0, 0)$.

> [!resposta] Ver a resposta
>
> $e^0 = 1$ em todas.
>
> $\frac{1}{1 + 1 + 1 + 1} =$ **$\frac{1}{4}$** cada: a média simples.

**2.** 50 palavras, vetores de 64. Tamanho de $QK^T$?

> [!resposta] Ver a resposta
>
> $Q$ é $50 \times 64$ e $K^T$ é $64 \times 50$: o 64 some.
>
> **$50 \times 50$**, uma nota para cada par de palavras.

**3.** A pergunta é ortogonal a todas as etiquetas. Que pesos saem?

> [!resposta] Ver a resposta
>
> **Iguais**: todas as notas são zero.
