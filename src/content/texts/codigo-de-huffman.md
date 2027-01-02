> [!definicao]
>
> O **código de Huffman** troca cada símbolo por uma sequência de 0 e 1, com os **frequentes mais curtos**. É **livre de prefixo**: nenhum código é o **começo** de outro. E nenhum outro código assim gasta menos.

> [!analogia] Os apelidos da família
>
> Quem você chama toda hora tem apelido curto: “Zé”. A prima distante, de quem se fala uma vez por ano, continua “Maria Aparecida”. Ninguém planejou, mas a família economiza saliva. Huffman faz isso com letras, e **prova** que não dá para economizar mais.

```figura
titulo: Juntando os dois mais raros
plano: -0.35 7.75 -0.35 6.25
altura: igual
eixos: nenhum
passo: Quantas vezes cada letra aparece.
disco verde: 0.4 0.4 0.52 | A 5
disco verde: 2.8 0.4 0.52 | B 2
disco verde: 5 0.4 0.52 | C 1
disco verde: 7 0.4 0.52 | D 1
passo: Os dois mais raros, C e D: juntos, 2.
segmento ambar: 5.25 0.85 5.75 1.75
segmento ambar: 6.75 0.85 6.25 1.75
disco verde: 0.4 0.4 0.52 | A 5
disco verde: 2.8 0.4 0.52 | B 2
disco verde: 5 0.4 0.52 | C 1
disco verde: 7 0.4 0.52 | D 1
disco ambar: 6 2.2 0.52 | 2
passo: Agora os menores são B (2) e o par (2): 4.
segmento neutro: 5.25 0.85 5.75 1.75
segmento neutro: 6.75 0.85 6.25 1.75
segmento ambar: 2.97 0.89 3.83 3.41
segmento ambar: 5.6 2.54 4.4 3.56
disco verde: 0.4 0.4 0.52 | A 5
disco verde: 2.8 0.4 0.52 | B 2
disco verde: 5 0.4 0.52 | C 1
disco verde: 7 0.4 0.52 | D 1
disco neutro: 6 2.2 0.52 | 2
disco ambar: 4 3.9 0.52 | 4
passo: Sobraram A (5) e 4: a raiz, 9.
segmento neutro: 5.25 0.85 5.75 1.75
segmento neutro: 6.75 0.85 6.25 1.75
segmento neutro: 2.97 0.89 3.83 3.41
segmento neutro: 5.6 2.54 4.4 3.56
segmento ambar: 0.56 0.9 1.84 5
segmento ambar: 3.59 4.22 2.41 5.18
disco verde: 0.4 0.4 0.52 | A 5
disco verde: 2.8 0.4 0.52 | B 2
disco verde: 5 0.4 0.52 | C 1
disco verde: 7 0.4 0.52 | D 1
disco neutro: 6 2.2 0.52 | 2
disco neutro: 4 3.9 0.52 | 4
disco ambar: 2 5.5 0.52 | 9
```

```conta
Juntando os dois menores
A = 5, \; B = 2, \; C = 1, \; D = 1 | quantas vezes cada uma aparece
C + D = 1 + 1 = 2 | os dois mais raros viram um par
A = 5, \; B = 2, \; (CD) = 2 | a lista encurtou
B + (CD) = 2 + 2 = 4 | os dois menores de novo
A + (BCD) = 5 + 4 = 9 | sobraram dois: a **raiz**, com as 9 letras
```

## Ler os códigos

Desça da raiz: esquerda **0**, direita **1**.

| Letra | Vezes | Código | Gasta |
| --- | --- | --- | --- |
| A | 5 | 0 | 5 |
| B | 2 | 10 | 4 |
| C | 1 | 110 | 3 |
| D | 1 | 111 | 3 |

```conta
Quantos bits
5 \cdot 1 + 2 \cdot 2 + 1 \cdot 3 + 1 \cdot 3 | vezes que aparece, vezes o comprimento do código
= 5 + 4 + 3 + 3 = 15 | com Huffman
9 \cdot 2 = 18 | com 2 bits para cada letra
2 + 4 + 9 = 15 | atalho: some os valores das **junções**
```

Cada letra é somada uma vez em cada junção acima dela, e essas são os seus bits. Por isso o atalho funciona.

## Por que não precisa de espaço

Leia 0110100. Só há um jeito: 0 é A; 110 é C; 10 é B; 0 é A. Como nenhum código é **começo** de outro, assim que um casa, acabou a letra. Na árvore: todas as letras são **folhas**.

> [!atencao] Curto demais confunde
>
> Com A = 0, B = 1 e C = 01, o texto 01 é “AB” ou “C”? Economizou e ficou ilegível.

## A conta do espaço

Cada código de comprimento $\ell$ “ocupa” $\frac{1}{2^\ell}$ da árvore. Em todo código livre de prefixo (**desigualdade de Kraft**):

$$
\sum \frac{1}{2^{\ell_i}} \le 1
$$

Aqui, $\frac12 + \frac14 + \frac18 + \frac18 = 1$: sem desperdício.

## Por que é o melhor

- Na melhor árvore, os dois símbolos **mais raros** podem ficar no fundo, como irmãos. Se um mais comum estivesse abaixo de um raro, trocá-los economizaria.

```conta
O que a troca economiza
\text{rara}: \; f = 1, \; \ell = 1 | suponha a letra rara com código curto
\text{comum}: \; f = 5, \; \ell = 3 | e a comum lá no fundo
1 \cdot 1 + 5 \cdot 3 = 16 | os bits das duas
1 \cdot 3 + 5 \cdot 1 = 8 | depois de trocar os códigos
(5 - 1)(3 - 1) = 8 | a economia: diferença de vezes, vezes diferença de comprimento, **nunca negativa**
```

- Junte os dois em um símbolo só, com a soma das frequências: o problema ficou **menor**, com a mesma forma.
- Repita. Por [indução](/conceitos/inducao-matematica), a escolha gulosa é ótima. $\blacksquare$

> [!sim] O limite
>
> Nenhum código, de nenhum tipo, gasta em média menos que a [entropia](/conceitos/entropia-e-surpresa) do texto. Huffman fica a **menos de 1 bit** por letra dela.

> [!nao] Um trabalho de escola
>
> Em 1951, o professor Robert Fano deu à turma: provar qual é o melhor código, ou fazer a prova final. Ele não contou que ninguém sabia a resposta. O aluno David Huffman achou. Está dentro do ZIP, do PNG, do JPEG e do MP3.

## Treine

**1.** Frequências 1, 1, 1, 1: quais os comprimentos?

> [!resposta] Ver a resposta
>
> $1 + 1 = 2$ e $1 + 1 = 2$, depois $2 + 2 = 4$.
>
> Cada letra passa por duas junções: todos **2**.

**2.** Frequências 8, 4, 2, 1, 1: quais os comprimentos?

> [!resposta] Ver a resposta
>
> $1 + 1 = 2$, depois $2 + 2 = 4$, depois $4 + 4 = 8$, depois $8 + 8 = 16$.
>
> O 8 entra em uma junção, o 4 em duas, o 2 em três e os 1 em quatro: **1, 2, 3, 4, 4**.
>
> Total: $8 + 8 + 6 + 4 + 4 = 30$ bits, e as junções somam $2 + 4 + 8 + 16 = 30$.

**3.** Decodifique 111010 no exemplo.

> [!resposta] Ver a resposta
>
> Leia da esquerda: 1, 11, 111 é D. Depois 0 é A. Depois 1, 10 é B.
>
> **DAB**
