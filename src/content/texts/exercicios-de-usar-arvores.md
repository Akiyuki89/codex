> [!analogia] A criança que sempre ganha
>
> No palitinho, a menina de sete anos ganha do tio, do pai e do avô. Sorte? Ela só decorou uma coisa: “deixe múltiplo de 3 para o outro”. Alguém, um dia, desenhou a árvore inteira para descobrir isso. Ela ficou com a parte boa.

## Um exercício feito do começo ao fim

Um código que não está na lista: **ache o código de Huffman para as frequências A 12, B 7, C 5, D 4 e E 2, e o total de bits.**

```conta
Juntar sempre os dois menores
2 + 4 = 6 | os dois menores são E e D: viram um grupo de 6
5 + 6 = 11 | agora há 5, 6, 7 e 12: junte C com o grupo
7 + 11 = 18 | há 7, 11 e 12: junte B
12 + 18 = 30 | sobraram dois: a raiz, com o total de letras
1,\ 2,\ 3,\ 4,\ 4 | tamanhos de A, B, C, D e E: quantas junções cada um atravessa
12 \cdot 1 + 7 \cdot 2 + 5 \cdot 3 + 4 \cdot 4 + 2 \cdot 4 = 65 | frequência vezes tamanho
6 + 11 + 18 + 30 = 65 | prova real: a soma das junções dá o mesmo total
```

## Fácil

**1.** Quantas perguntas de sim ou não separam 16 opções?

> [!resposta] Ver a resolução
>
> Cada pergunta corta as opções pela metade: $16 \to 8 \to 4 \to 2 \to 1$.
>
> **4** perguntas, porque $2^4 = 16$.

**2.** No código A = 0, B = 10, C = 11, decodifique 01011.

> [!resposta] Ver a resolução
>
> Leia da esquerda e pare assim que formar um código.
>
> 0 é **A**. Depois, 1 ainda não é nada; 10 é **B**. Depois, 1; 11 é **C**.
>
> **ABC**. Nenhum código é começo de outro, e por isso não há dúvida de onde parar.

**3.** Quais dois símbolos Huffman junta primeiro, com frequências 7, 2, 9, 3?

> [!resposta] Ver a resolução
>
> Huffman junta sempre os dois **menores**. Em ordem: 2, 3, 7, 9.
>
> Os de **2 e 3**, que viram um grupo de 5.

**4.** Na vez do adversário, os filhos valem 2, 5 e 0. Quanto vale o vértice (ele quer o menor)?

> [!resposta] Ver a resolução
>
> O adversário escolhe o pior para você: o menor entre 2, 5 e 0.
>
> **0**. Não conte com o 5: ele não vai deixar.

**5.** Uma balança de dois pratos, em 3 pesagens, separa até quantos casos?

> [!resposta] Ver a resolução
>
> Cada pesagem tem 3 respostas: desce de um lado, desce do outro, ou equilibra.
>
> $$
> 3 \cdot 3 \cdot 3 = 27
> $$

## Médio

**6.** A = 1, B = 10 e C = 0. Esse código é livre de prefixo?

> [!resposta] Ver a resolução
>
> Livre de prefixo: nenhum código é começo de outro. O 1, de A, é o começo de 10, de B.
>
> **Não** é. Lendo “10”, pode ser B, ou A seguido de C.

**7.** Palitos, tirando 1, 2 ou 3; quem tira o último ganha. São 15. O que fazer?

> [!resposta] Ver a resolução
>
> Deixe sempre um múltiplo de 4 para o outro: se ele tira $k$, você tira $4 - k$, e juntos tiram 4.
>
> 15 deixa resto 3 por 4: tire **3**, e ficam 12.
>
> Dali em diante: 12, 8, 4, 0, e é você quem tira o último.

**8.** Quantas pesagens para achar a moeda mais leve entre 81?

> [!resposta] Ver a resolução
>
> Divida em três grupos iguais e pese dois. A mais leve está no prato que sobe, ou no grupo de fora. Cada pesagem divide por 3:
>
> $$
> 81 \to 27 \to 9 \to 3 \to 1
> $$
>
> **4** pesagens. Com menos não dá: $3^3 = 27 < 81$.

**9.** Frequências: A 10, B 5, C 3, D 2. Ache os tamanhos dos códigos e o total de bits.

> [!resposta] Ver a resolução
>
> **Junções.** Menores: 2 e 3, dá 5. Agora há 5, 5 e 10: junte os dois de 5, dá 10. Agora 10 e 10: dá 20.
>
> **Tamanhos:** A entra só na última: 1. B, em duas: 2. C e D, em três: 3 cada.
>
> $$
> 10 \cdot 1 + 5 \cdot 2 + 3 \cdot 3 + 2 \cdot 3 = 35
> $$
>
> Confira com a soma das junções: $5 + 10 + 20 = 35$. Com 2 bits fixos por letra seriam 40.

**10.** Minimax: eu escolho entre dois ramos; no primeiro ele escolhe entre 4 e 8; no segundo, entre 3 e 20. Para onde vou?

> [!resposta] Ver a resolução
>
> Comece por baixo, pela escolha **dele**, que quer o menor.
>
> Primeiro ramo: $\min(4, 8) = 4$. Segundo: $\min(3, 20) = 3$.
>
> Agora a sua, que quer o maior: $\max(4, 3) = 4$.
>
> Vá ao **primeiro**. O 20 é tentador, e ele nunca o daria.

## Difícil

**11.** Frequências iguais para 8 letras. Quanto Huffman economiza sobre 3 bits por letra?

> [!resposta] Ver a resolução
>
> Com 8 frequências iguais a 1, juntam-se os pares: 2, 2, 2, 2. Depois 4, 4. Depois 8. Cada letra passa por 3 junções.
>
> Todos os códigos têm 3 bits: economiza **nada**.
>
> Huffman ganha quando há letras comuns e raras. Sem diferença, não há o que aproveitar.

**12.** Existe um código livre de prefixo com tamanhos 1, 2, 2, 3?

> [!resposta] Ver a resolução
>
> A desigualdade de Kraft: um código de tamanho $k$ ocupa $\frac{1}{2^k}$ do espaço, e o total não passa de 1.
>
> $$
> \frac{1}{2} + \frac{1}{4} + \frac{1}{4} + \frac{1}{8} = \frac{9}{8} > 1
> $$
>
> **Não** existe. Na árvore: o de tamanho 1 toma metade; os dois de 2 tomam o resto; não sobra lugar para o quarto.

**13.** Ao menos quantas comparações ordenam 4 números, no pior caso?

> [!resposta] Ver a resolução
>
> Os 4 números podem estar em $4! = 24$ ordens. Cada comparação tem 2 respostas, e $k$ delas separam no máximo $2^k$ casos.
>
> $2^4 = 16 < 24$: 4 não chegam. $2^5 = 32 \ge 24$: pelo menos **5**.
>
> **E 5 bastam?** Compare em pares (2), compare os vencedores (1), e encaixe o que falta na fila de três com uma busca pelo meio (2). São 5.

**14.** Palitos, tirando 1, 3 ou 4; quem tira o último ganha. Quais posições até 14 são perdedoras?

> [!resposta] Ver a resolução
>
> Uma posição é perdedora se **toda** jogada leva a uma ganhadora. É ganhadora se alguma leva a uma perdedora.
>
> **0** perde: o outro já tirou o último.
>
> 1: vai a 0. Ganha. **2**: só pode ir a 1. Perde.
>
> 3: vai a 2 ou a 0. Ganha. 4: vai a 0. Ganha. 5: tira 3, vai a 2. Ganha. 6: tira 4, vai a 2. Ganha.
>
> **7**: vai a 6, 4 ou 3, todas ganhadoras. Perde.
>
> A partir daí o desenho se repete de 7 em 7, porque cada posição só depende das 4 anteriores.
>
> Perdedoras: **0, 2, 7, 9, 14**.

**15.** Nim com pilhas 3, 4 e 5. Qual jogada ganha?

> [!resposta] Ver a resolução
>
> No Nim, a posição é perdedora quando o **ou exclusivo** das pilhas é 0. Faça em binário:
>
> $3 = 011$, $4 = 100$, $5 = 101$. Coluna por coluna, 1 se houver quantidade ímpar de uns: $010 = 2$.
>
> Não é 0: quem joga ganha. Procure uma pilha que **diminua** ao juntar o 2:
>
> $$
> 3 \oplus 2 = 1, \quad 4 \oplus 2 = 6, \quad 5 \oplus 2 = 7
> $$
>
> Só a de 3. Ela tem de virar 1: tire **2**.
>
> Ficam 1, 4, 5: $001 \oplus 100 \oplus 101 = 000$. O outro está em posição perdedora.

## Muito difícil

**16.** Ao achar o maior **e** o menor de 8 números, dá para gastar menos que 14 comparações?

> [!resposta] Ver a resolução
>
> **Separado:** o maior pede 7 comparações, e o menor, outras 7. Total 14.
>
> **Em pares.** Compare 4 pares: 4 comparações. Quem perdeu uma não pode ser o maior; quem ganhou não pode ser o menor.
>
> O maior está entre os 4 vencedores: 3 comparações. O menor, entre os 4 perdedores: 3.
>
> $$
> 4 + 3 + 3 = 10
> $$
>
> **Sim**: 10. Cada comparação da primeira rodada serviu para os dois lados.

**17.** Um prédio de 100 andares e **2 ovos** iguais: ache o andar a partir do qual o ovo quebra, com o mínimo de quedas no pior caso.

> [!resposta] Ver a resolução
>
> **O que a primeira queda decide.** Suponha $k$ quedas no total. Se o primeiro ovo quebra no andar $a$, resta um ovo, e é preciso testar de baixo para cima, um por um, os $a - 1$ andares abaixo. Sobram $k - 1$ quedas: $a - 1 \le k - 1$, e $a \le k$.
>
> Comece no andar $k$.
>
> **Se não quebra**, sobram $k - 1$ quedas: suba $k - 1$. Depois $k - 2$, e assim por diante.
>
> $$
> k + (k - 1) + \cdots + 1 = \frac{k(k + 1)}{2}
> $$
>
> **Cubra 100:** $k = 13$ dá $91$: falta. $k = 14$ dá $105$: chega.
>
> Resposta: **14**. Solte do 14º, depois do 27º, do 39º, do 50º…
>
> Os saltos encolhem porque cada queda já gasta tem de ser descontada do pior caso.

**18.** No jogo do chocolate, tira-se um quadradinho e **tudo** acima e à direita dele; quem come o canto envenenado perde. Prove que quem começa tem estratégia vencedora em qualquer tamanho maior que 1 por 1.

> [!resposta] Ver a resolução
>
> O jogo é finito e não empata: um dos dois tem estratégia vencedora. Suponha que seja o **segundo**.
>
> **O primeiro começa tirando só o cantinho** oposto ao veneno, um quadradinho.
>
> **O segundo responde** com a sua jogada vencedora, $J$. Ela tira um quadradinho e tudo acima e à direita dele.
>
> O cantinho está acima e à direita de **qualquer** quadradinho. Então $J$, feita no chocolate inteiro, já o tiraria. O chocolate fica igual nos dois casos.
>
> Logo o primeiro podia ter feito $J$ **desde o começo**, e estaria na posição vencedora. Contradiz a suposição.
>
> Quem tem a estratégia é o **primeiro**. $\blacksquare$
>
> A prova não diz qual é a jogada. Sabe-se que existe, e para tamanhos grandes ninguém conhece uma regra. É o jogo Chomp.

**19.** Prove que Huffman dá ao símbolo de frequência $p > \frac12$ (do total) um código de 1 bit, quando há 2 ou mais símbolos.

> [!resposta] Ver a resolução
>
> Chame de $X$ o símbolo com $p > \frac{1}{2}$. Mostre que ele só entra na **última** junção.
>
> **Enquanto há 3 grupos ou mais.** Os outros, somados, valem $1 - p < \frac{1}{2}$. Então cada um deles é menor que $p$.
>
> São pelo menos dois, e os dois menores de todos estão entre eles. Huffman junta esses, e $X$ **espera**.
>
> **Quando sobram 2 grupos:** $X$ e o resto. Aí se juntam, e $X$ fica logo abaixo da raiz.
>
> $$
> \text{tamanho do código de } X = 1
> $$
>
> $\blacksquare$ Teste com 6, 3 e 1: $1 + 3 = 4$, e depois $4 + 6$. O de 6 ganha 1 bit.

**20.** Das 12 moedas, uma é falsa, mais leve **ou** mais pesada. A primeira pesagem é $k$ contra $k$. Qual $k$ permite resolver em 3?

> [!resposta] Ver a resolução
>
> Depois da primeira pesagem restam **2**, que separam até $3^2 = 9$ casos. Cada resultado da primeira não pode deixar mais que 9.
>
> **Se equilibra:** as $2k$ pesadas são boas. Sobram $12 - 2k$ suspeitas, cada uma leve ou pesada:
>
> $$
> 2(12 - 2k) = 24 - 4k \le 9
> $$
>
> $4k \ge 15$, e $k \ge 3,75$.
>
> **Se desequilibra:** alguma do prato que desceu é pesada ($k$ casos), ou alguma do que subiu é leve ($k$ casos):
>
> $$
> 2k \le 9
> $$
>
> $k \le 4,5$.
>
> O único inteiro entre $3,75$ e $4,5$ é **$k = 4$**.
>
> Confira: equilibrando, 8 casos; desequilibrando, 8 casos. Os dois cabem em 9. Com 3 contra 3, equilibrar deixaria 12.

## Errou algum? Volte aqui

- **1, 5, 8, 13, 16, 17 e 20:** [Quantas perguntas bastam?](/conceitos/quantas-perguntas-bastam)
- **2, 3, 6, 9, 11, 12 e 19:** [Código de Huffman](/conceitos/codigo-de-huffman)
- **4, 7, 10, 14, 15 e 18:** [Árvores de jogo](/conceitos/arvores-de-jogo)
