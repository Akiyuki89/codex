> [!analogia] A criança que sempre ganha
>
> No palitinho, a menina de sete anos ganha do tio, do pai e do avô. Sorte? Ela só decorou uma coisa: “deixe múltiplo de 3 para o outro”. Alguém, um dia, desenhou a árvore inteira para descobrir isso. Ela ficou com a parte boa.

## Fácil

**1.** Quantas perguntas de sim ou não separam 16 opções?

> [!resposta] Ver a resolução
>
> **4**

**2.** No código A = 0, B = 10, C = 11, decodifique 01011.

> [!resposta] Ver a resolução
>
> **ABC**

**3.** Quais dois símbolos Huffman junta primeiro, com frequências 7, 2, 9, 3?

> [!resposta] Ver a resolução
>
> Os de **2 e 3**.

**4.** Na vez do adversário, os filhos valem 2, 5 e 0. Quanto vale o vértice (ele quer o menor)?

> [!resposta] Ver a resolução
>
> **0**

**5.** Uma balança de dois pratos, em 3 pesagens, separa até quantos casos?

> [!resposta] Ver a resolução
>
> $3^3 = 27$

## Médio

**6.** A = 1, B = 10 e C = 0. Esse código é livre de prefixo?

> [!resposta] Ver a resolução
>
> **Não**: 1 é o começo de 10.

**7.** Palitos, tirando 1, 2 ou 3; quem tira o último ganha. São 15. O que fazer?

> [!resposta] Ver a resolução
>
> Tire **3**, deixe 12.

**8.** Quantas pesagens para achar a moeda mais leve entre 81?

> [!resposta] Ver a resolução
>
> $3^4 = 81$: **4**

**9.** Frequências: A 10, B 5, C 3, D 2. Ache os tamanhos dos códigos e o total de bits.

> [!resposta] Ver a resolução
>
> $2 + 3 = 5$; $5 + 5 = 10$; $10 + 10 = 20$: tamanhos 1, 2, 3, 3.
>
> $10 + 10 + 9 + 6 = 35$

**10.** Minimax: eu escolho entre dois ramos; no primeiro ele escolhe entre 4 e 8; no segundo, entre 3 e 20. Para onde vou?

> [!resposta] Ver a resolução
>
> Mínimos 4 e 3: vou ao **primeiro**, que vale 4.

## Difícil

**11.** Frequências iguais para 8 letras. Quanto Huffman economiza sobre 3 bits por letra?

> [!resposta] Ver a resolução
>
> **Nada**: todos os códigos têm 3 bits.

**12.** Existe um código livre de prefixo com tamanhos 1, 2, 2, 3?

> [!resposta] Ver a resolução
>
> Kraft: $\frac12 + \frac14 + \frac14 + \frac18 = \frac98 > 1$. **Não**.

**13.** Ao menos quantas comparações ordenam 4 números, no pior caso?

> [!resposta] Ver a resolução
>
> $4! = 24 \le 2^5$: ao menos **5**. E dá com 5.

**14.** Palitos, tirando 1, 3 ou 4; quem tira o último ganha. Quais posições até 14 são perdedoras?

> [!resposta] Ver a resolução
>
> 0 perde; 1 ganha; 2 perde (só vai a 1); 3, 4, 5, 6 ganham; 7 perde.
>
> Repete de 7 em 7: **0, 2, 7, 9, 14**

**15.** Nim com pilhas 3, 4 e 5. Qual jogada ganha?

> [!resposta] Ver a resolução
>
> $3 \oplus 4 \oplus 5 = 2$. Procure a pilha que diminui: $3 \oplus 2 = 1$.
>
> Tire **2** da pilha de 3: ficam 1, 4, 5, com ou exclusivo 0.

## Muito difícil

**16.** Ao achar o maior **e** o menor de 8 números, dá para gastar menos que 14 comparações?

> [!resposta] Ver a resolução
>
> Compare em pares: 4. Os vencedores disputam o maior: 3. Os perdedores, o menor: 3.
>
> **10**

**17.** Um prédio de 100 andares e **2 ovos** iguais: ache o andar a partir do qual o ovo quebra, com o mínimo de quedas no pior caso.

> [!resposta] Ver a resolução
>
> Com $k$ quedas e 2 ovos, cobre-se $k + (k - 1) + \cdots + 1 = \frac{k(k+1)}{2}$ andares.
>
> $\frac{14 \cdot 15}{2} = 105 \ge 100$, e 13 só cobre 91.
>
> **14**: comece no 14º andar, depois suba 13, 12…

**18.** No jogo do chocolate, tira-se um quadradinho e **tudo** acima e à direita dele; quem come o canto envenenado perde. Prove que quem começa tem estratégia vencedora em qualquer tamanho maior que 1 por 1.

> [!resposta] Ver a resolução
>
> Suponha que o **segundo** ganhe sempre. O primeiro tira só o cantinho oposto ao veneno.
>
> O segundo responde com a jogada vencedora $J$. Mas $J$ já comeria aquele cantinho: o primeiro podia ter feito $J$ **desde o começo**. Contradição. $\blacksquare$
>
> Sabemos que ganha, e não sabemos como. (É o jogo Chomp.)

**19.** Prove que Huffman dá ao símbolo de frequência $p > \frac12$ (do total) um código de 1 bit, quando há 2 ou mais símbolos.

> [!resposta] Ver a resolução
>
> Ele só é juntado quando é um dos dois menores.
>
> Enquanto há 3 ou mais grupos, os outros somam menos de $\frac12$: cada um é menor que ele, e há ao menos dois. Ele espera.
>
> Entra só na última junção, logo abaixo da raiz: 1 bit. $\blacksquare$

**20.** Das 12 moedas, uma é falsa, mais leve **ou** mais pesada. A primeira pesagem é $k$ contra $k$. Qual $k$ permite resolver em 3?

> [!resposta] Ver a resolução
>
> Restam 2 pesagens: até 9 casos em cada resultado.
>
> Se equilibra, sobram $12 - 2k$ moedas com 2 casos cada: $24 - 4k \le 9$, $k \ge 3,75$.
>
> Se desequilibra, são $2k$ casos: $2k \le 9$, $k \le 4,5$.
>
> Só **$k = 4$**.

## Errou algum? Volte aqui

- **1, 5, 8, 13, 16, 17 e 20:** [Quantas perguntas bastam?](/conceitos/quantas-perguntas-bastam)
- **2, 3, 6, 9, 11, 12 e 19:** [Código de Huffman](/conceitos/codigo-de-huffman)
- **4, 7, 10, 14, 15 e 18:** [Árvores de jogo](/conceitos/arvores-de-jogo)
