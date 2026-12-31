> [!analogia] O pódio e a carona
>
> Ana, Bia e Caio no **pódio**: quem ganhou faz toda a diferença, e trocar dois de lugar muda a história. Os mesmos três na **carona**: tanto faz quem você chamou primeiro, o carro vai cheio igual. Antes de qualquer fórmula, pergunte: isto é pódio ou carona?

## Fácil

**1.** De quantos jeitos 4 pessoas formam uma fila?

> [!resposta] Ver a resolução
>
> $4! = 24$

**2.** Quantas duplas dá para formar com 7 pessoas?

> [!resposta] Ver a resolução
>
> $C_{7,2} = \frac{7 \cdot 6}{2} = 21$

**3.** Quantos anagramas tem a palavra LUA?

> [!resposta] Ver a resolução
>
> Três letras diferentes: $3! = 6$.

**4.** Presidente e vice, entre 8 pessoas. Quantos resultados?

> [!resposta] Ver a resolução
>
> Os cargos são diferentes, a ordem importa: $8 \cdot 7 = 56$.

**5.** Calcule $\binom{9}{0}$, $\binom{9}{1}$ e $\binom{9}{9}$.

> [!resposta] Ver a resolução
>
> **1**, **9** e **1**.

## Médio

**6.** Quantos anagramas tem BANANA?

> [!resposta] Ver a resolução
>
> 6 letras, com 3 A e 2 N: $\frac{6!}{3!\,2!} = 60$

**7.** Doze times jogam todos contra todos, em turno único. Quantos jogos? E em ida e volta?

> [!resposta] Ver a resolução
>
> $C_{12,2} = 66$. Ida e volta: $A_{12,2} = 132$.

**8.** De quantos jeitos 6 amigos sentam em volta de uma mesa redonda?

> [!resposta] Ver a resolução
>
> Rodar todo mundo não muda nada: $5! = 120$.

**9.** De 5 homens e 4 mulheres, forme uma comissão de 2 homens e 2 mulheres.

> [!resposta] Ver a resolução
>
> $C_{5,2} \cdot C_{4,2} = 10 \cdot 6 = 60$

**10.** Uma sorveteria tem 5 sabores. Quantos potes de 3 bolas, podendo repetir sabor?

> [!resposta] Ver a resolução
>
> $\binom{3 + 5 - 1}{3} = \binom{7}{3} = 35$

## Difícil

**11.** Quantos anagramas de CADERNO têm as vogais **juntas**?

> [!resposta] Ver a resolução
>
> Cole A, E e O em um bloco: 4 consoantes mais o bloco, $5!$. Dentro, $3!$.
>
> $120 \cdot 6 = 720$

**12.** De 6 homens e 5 mulheres, comissões de 4 com pelo menos uma mulher.

> [!resposta] Ver a resolução
>
> Todas menos as só de homens: $C_{11,4} - C_{6,4} = 330 - 15 = 315$.

**13.** Resolva $\binom{n}{2} = 45$.

> [!resposta] Ver a resolução
>
> $n(n - 1) = 90$: $n = 10$.

**14.** Quantas diagonais tem um polígono de 12 lados?

> [!resposta] Ver a resolução
>
> Cada par de cantos é um lado ou uma diagonal: $C_{12,2} - 12 = 66 - 12 = 54$.

**15.** Quantas soluções tem $x + y + z = 10$ com inteiros a partir de 1?

> [!resposta] Ver a resolução
>
> Dez bolinhas em fila e dois cortes nos 9 espaços entre elas: $\binom{9}{2} = 36$.

## Muito difícil

**16.** Quantos anagramas de BANANA **não** têm dois A vizinhos?

> [!resposta] Ver a resolução
>
> Arrume B, N, N primeiro: 3 jeitos.
>
> Eles abrem 4 espaços; escolha 3 para os A: $\binom{4}{3} = 4$.
>
> $3 \cdot 4 = 12$

**17.** Quatro casais sentam em uma mesa redonda, cada casal junto. De quantos jeitos? E se, além disso, homens e mulheres se alternarem?

> [!resposta] Ver a resolução
>
> 4 blocos na roda: $3! = 6$. Cada casal se inverte: $2^4$. Total: $96$.
>
> Alternando, a escolha do primeiro casal (homem à esquerda ou à direita) obriga todos: $6 \cdot 2 = 12$.

**18.** Quantos números de 5 algarismos têm os algarismos em ordem **crescente**, como 13579? E sem nunca descer, como 11244?

> [!resposta] Ver a resolução
>
> Crescente: escolha 5 dos algarismos de 1 a 9, e a ordem está dada: $\binom{9}{5} = 126$.
>
> Sem descer: escolha 5 com repetição: $\binom{9 + 5 - 1}{5} = \binom{13}{5} = 1.287$.

**19.** Dez pontos em uma circunferência, todos ligados dois a dois, sem três cordas no mesmo ponto de dentro. Quantos **cruzamentos** há?

> [!resposta] Ver a resolução
>
> Cada cruzamento vem de duas cordas, que usam 4 pontos.
>
> E cada 4 pontos dão **um** só cruzamento: o das diagonais.
>
> $\binom{10}{4} = 210$. Contar uma coisa contando outra, um para um.

**20.** De um grupo de 10 pessoas, forme 5 duplas para um trabalho. De quantos jeitos?

> [!resposta] Ver a resolução
>
> Ponha as 10 em fila: $10!$. As duplas são os vizinhos.
>
> Trocar dentro da dupla não muda: divida por $2^5$. Trocar as duplas de lugar também não: divida por $5!$.
>
> $\frac{10!}{32 \cdot 120} = 945$, que é $9 \cdot 7 \cdot 5 \cdot 3 \cdot 1$.

## Errou algum? Volte aqui

- **1 e 3:** [Permutação](/conceitos/permutacao)
- **2, 9 e 19:** [Combinação](/conceitos/combinacao)
- **4:** [Arranjo](/conceitos/arranjo)
- **5 e 13:** [Propriedades das combinações](/conceitos/propriedades-das-combinacoes)
- **6:** [Permutação com repetição](/conceitos/permutacao-com-repeticao)
- **7, 14 e 20:** [Arranjo ou combinação: qual usar](/conceitos/arranjo-ou-combinacao)
- **8 e 17:** [Permutação circular](/conceitos/permutacao-circular)
- **10, 15 e 18:** [Combinação com repetição](/conceitos/combinacao-com-repeticao)
- **11, 12 e 16:** [Contagem com restrições](/conceitos/contagem-com-restricoes)
