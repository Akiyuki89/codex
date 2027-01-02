> [!analogia] O pódio e a carona
>
> Ana, Bia e Caio no **pódio**: quem ganhou faz toda a diferença, e trocar dois de lugar muda a história. Os mesmos três na **carona**: tanto faz quem você chamou primeiro, o carro vai cheio igual. Antes de qualquer fórmula, pergunte: isto é pódio ou carona?

## Um exercício feito do começo ao fim

Um problema que não está na lista: **de 9 pessoas, saem 3. De quantos jeitos, se forem ouro, prata e bronze? E se forem três ingressos iguais?**

```conta
Primeiro o pódio, depois a carona
9 \cdot 8 \cdot 7 = 504 | **pódio:** 9 opções para o ouro, 8 para a prata e 7 para o bronze
3! = 3 \cdot 2 \cdot 1 = 6 | **carona:** os mesmos três apareceram em 6 ordens diferentes
\frac{504}{6} = 84 | com ingressos iguais, as 6 ordens são a mesma coisa: divida
\binom{9}{3} = \frac{9 \cdot 8 \cdot 7}{3 \cdot 2 \cdot 1} = 84 | é a fórmula da combinação, que acabamos de montar
```

## Fácil

**1.** De quantos jeitos 4 pessoas formam uma fila?

> [!resposta] Ver a resolução
>
> O primeiro lugar tem 4 opções, o segundo tem 3, o terceiro 2, e o último fica com quem sobrou.
>
> $$
> 4! = 4 \cdot 3 \cdot 2 \cdot 1 = 24
> $$

**2.** Quantas duplas dá para formar com 7 pessoas?

> [!resposta] Ver a resolução
>
> Escolha um e depois outro: $7 \cdot 6 = 42$. Mas Ana e Bia é a mesma dupla que Bia e Ana, e cada dupla foi contada 2 vezes.
>
> $$
> \binom{7}{2} = \frac{7 \cdot 6}{2} = 21
> $$

**3.** Quantos anagramas tem a palavra LUA?

> [!resposta] Ver a resolução
>
> Anagrama é trocar as letras de lugar. L, U e A são diferentes, então é uma fila de 3:
>
> $$
> 3! = 3 \cdot 2 \cdot 1 = 6
> $$
>
> São LUA, LAU, ULA, UAL, ALU e AUL.

**4.** Presidente e vice, entre 8 pessoas. Quantos resultados?

> [!resposta] Ver a resolução
>
> Ana presidente e Bia vice não é o mesmo que o contrário: a ordem importa. Não divida por nada.
>
> São 8 opções para presidente e 7 para vice:
>
> $$
> 8 \cdot 7 = 56
> $$

**5.** Calcule $\binom{9}{0}$, $\binom{9}{1}$ e $\binom{9}{9}$.

> [!resposta] Ver a resolução
>
> $\binom{9}{0}$: escolher ninguém. Só há um jeito, o grupo vazio: **1**.
>
> $\binom{9}{1}$: escolher uma pessoa entre 9: **9**.
>
> $\binom{9}{9}$: escolher todos. Só um jeito: **1**.
>
> Escolher quem vai é escolher quem fica, e por isso o primeiro e o último são iguais.

## Médio

**6.** Quantos anagramas tem BANANA?

> [!resposta] Ver a resolução
>
> Se as 6 letras fossem diferentes, seriam $6! = 720$.
>
> Trocar os 3 A entre si não muda a palavra, e isso foi contado $3! = 6$ vezes. Trocar os 2 N também não: $2! = 2$ vezes.
>
> $$
> \frac{720}{6 \cdot 2} = \frac{720}{12} = 60
> $$

**7.** Doze times jogam todos contra todos, em turno único. Quantos jogos? E em ida e volta?

> [!resposta] Ver a resolução
>
> Um jogo é uma dupla de times, sem ordem:
>
> $$
> \binom{12}{2} = \frac{12 \cdot 11}{2} = 66
> $$
>
> Em ida e volta, cada dupla joga duas vezes, uma na casa de cada um: a ordem passa a importar. São $12 \cdot 11 = 132$, o dobro.

**8.** De quantos jeitos 6 amigos sentam em volta de uma mesa redonda?

> [!resposta] Ver a resolução
>
> Em fila seriam $6! = 720$. Na roda, girar todo mundo um lugar não muda quem está ao lado de quem, e há 6 giros.
>
> $$
> \frac{6!}{6} = 5! = 120
> $$
>
> Outro jeito de ver: sente uma pessoa em qualquer lugar e arrume as outras 5 em relação a ela: $5!$.

**9.** De 5 homens e 4 mulheres, forme uma comissão de 2 homens e 2 mulheres.

> [!resposta] Ver a resolução
>
> São duas etapas que não se atrapalham. Dentro de cada uma, a ordem não importa.
>
> Homens: $\binom{5}{2} = \frac{5 \cdot 4}{2} = 10$. Mulheres: $\binom{4}{2} = \frac{4 \cdot 3}{2} = 6$.
>
> Para cada dupla de homens há todas as de mulheres: $10 \cdot 6 = 60$.

**10.** Uma sorveteria tem 5 sabores. Quantos potes de 3 bolas, podendo repetir sabor?

> [!resposta] Ver a resolução
>
> O pote é dito por quantas bolas há de cada sabor. Desenhe 3 bolas e 4 divisórias entre os 5 sabores: “oo||o||” quer dizer 2 do primeiro e 1 do terceiro.
>
> São $3 + 4 = 7$ símbolos em fila. Escolha os 3 lugares das bolas:
>
> $$
> \binom{7}{3} = \frac{7 \cdot 6 \cdot 5}{6} = 35
> $$
>
> Confira por casos: 3 sabores iguais, 5; dois iguais e um diferente, $5 \cdot 4 = 20$; todos diferentes, $\binom{5}{3} = 10$. Soma: 35.

## Difícil

**11.** Quantos anagramas de CADERNO têm as vogais **juntas**?

> [!resposta] Ver a resolução
>
> As vogais são A, E e O. Cole as três em um bloco, que anda como uma letra só.
>
> Ficam C, D, R, N e o bloco: 5 peças em fila, $5! = 120$.
>
> Dentro do bloco, as vogais trocam entre si: $3! = 6$.
>
> $$
> 120 \cdot 6 = 720
> $$

**12.** De 6 homens e 5 mulheres, comissões de 4 com pelo menos uma mulher.

> [!resposta] Ver a resolução
>
> “Pelo menos uma mulher” é o contrário de “nenhuma mulher”. Conte tudo e tire as só de homens.
>
> Todas: $\binom{11}{4} = \frac{11 \cdot 10 \cdot 9 \cdot 8}{24} = 330$.
>
> Só de homens: $\binom{6}{4} = \binom{6}{2} = 15$.
>
> $$
> 330 - 15 = 315
> $$
>
> Cuidado com o atalho errado: “escolha 1 mulher e depois 3 quaisquer”, $5 \cdot \binom{10}{3} = 600$, conta a mesma comissão várias vezes.

**13.** Resolva $\binom{n}{2} = 45$.

> [!resposta] Ver a resolução
>
> Abra a combinação: $\binom{n}{2} = \frac{n(n - 1)}{2} = 45$.
>
> Multiplique por 2: $n(n - 1) = 90$. Dois números seguidos com produto 90: $10 \cdot 9$.
>
> $n = 10$. Prova real: $\frac{10 \cdot 9}{2} = 45$.

**14.** Quantas diagonais tem um polígono de 12 lados?

> [!resposta] Ver a resolução
>
> Ligue os cantos dois a dois: $\binom{12}{2} = \frac{12 \cdot 11}{2} = 66$ segmentos.
>
> Desses, 12 são os próprios lados. O resto são diagonais:
>
> $$
> 66 - 12 = 54
> $$
>
> Confira com o quadrado: $\binom{4}{2} - 4 = 2$ diagonais.

**15.** Quantas soluções tem $x + y + z = 10$ com inteiros a partir de 1?

> [!resposta] Ver a resolução
>
> Ponha 10 bolinhas em fila. Repartir em três montes é fazer 2 cortes.
>
> Como cada monte tem pelo menos 1, os cortes ficam em espaços diferentes entre as bolinhas. Há 9 espaços:
>
> $$
> \binom{9}{2} = \frac{9 \cdot 8}{2} = 36
> $$
>
> Exemplo: cortar depois da 2ª e depois da 5ª dá $2 + 3 + 5 = 10$.

## Muito difícil

**16.** Quantos anagramas de BANANA **não** têm dois A vizinhos?

> [!resposta] Ver a resolução
>
> Arrume primeiro quem não tem restrição: B, N e N. São $\frac{3!}{2!} = 3$ jeitos.
>
> Essas três letras abrem 4 espaços: antes, entre a 1ª e a 2ª, entre a 2ª e a 3ª, e depois. Com no máximo um A em cada, nenhum fica ao lado de outro.
>
> Escolha 3 dos 4 espaços: $\binom{4}{3} = 4$.
>
> $$
> 3 \cdot 4 = 12
> $$
>
> BANANA é um deles.

**17.** Quatro casais sentam em uma mesa redonda, cada casal junto. De quantos jeitos? E se, além disso, homens e mulheres se alternarem?

> [!resposta] Ver a resolução
>
> **Casais juntos.** Cada casal é um bloco. Quatro blocos em roda: $3! = 6$.
>
> Dentro de cada bloco, os dois podem trocar de lado: $2^4 = 16$.
>
> $$
> 6 \cdot 16 = 96
> $$
>
> **Alternando homem e mulher.** Se em um casal o homem está à esquerda, à direita dele há uma mulher, e o vizinho seguinte tem de ser homem: o próximo casal também fica com o homem à esquerda. E assim por diante.
>
> A escolha de um casal obriga todos: em vez de 16, são 2 jeitos. $6 \cdot 2 = 12$.

**18.** Quantos números de 5 algarismos têm os algarismos em ordem **crescente**, como 13579? E sem nunca descer, como 11244?

> [!resposta] Ver a resolução
>
> **Crescente.** Escolhidos os 5 algarismos, só há **uma** ordem crescente. E o 0 não entra, porque seria o primeiro.
>
> $$
> \binom{9}{5} = \binom{9}{4} = \frac{9 \cdot 8 \cdot 7 \cdot 6}{24} = 126
> $$
>
> **Sem nunca descer.** Agora pode repetir. Escolha quantas vezes cada algarismo de 1 a 9 aparece, com total 5: são 5 bolas e 8 divisórias.
>
> $$
> \binom{13}{5} = \frac{13 \cdot 12 \cdot 11 \cdot 10 \cdot 9}{120} = 1.287
> $$
>
> Nos dois casos, a ordem vem de graça: contar números virou contar grupos.

**19.** Dez pontos em uma circunferência, todos ligados dois a dois, sem três cordas no mesmo ponto de dentro. Quantos **cruzamentos** há?

> [!resposta] Ver a resolução
>
> Duas cordas que se cruzam têm 4 pontas, todas diferentes. Cada cruzamento aponta para **um** grupo de 4 pontos.
>
> Agora ao contrário. Dados 4 pontos, há três jeitos de formar dois pares de cordas: dois são lados opostos, que não se cruzam, e um é o par das diagonais, que se cruza. Um grupo de 4, **um** cruzamento.
>
> Como nunca há três cordas no mesmo ponto, não há cruzamento repetido:
>
> $$
> \binom{10}{4} = \frac{10 \cdot 9 \cdot 8 \cdot 7}{24} = 210
> $$
>
> Confira com 4 pontos: $\binom{4}{4} = 1$.

**20.** De um grupo de 10 pessoas, forme 5 duplas para um trabalho. De quantos jeitos?

> [!resposta] Ver a resolução
>
> Ponha as 10 pessoas em fila e forme duplas: 1ª com 2ª, 3ª com 4ª, e assim por diante. São $10!$ filas.
>
> Muitas filas dão o mesmo resultado. Trocar os dois de uma dupla: $2^5 = 32$ vezes. Trocar as 5 duplas de lugar: $5! = 120$ vezes.
>
> $$
> \frac{10!}{32 \cdot 120} = \frac{3.628.800}{3.840} = 945
> $$
>
> **Por outro caminho:** a primeira pessoa escolhe par entre 9. A próxima que sobrou, entre 7. Depois 5, 3 e 1: $9 \cdot 7 \cdot 5 \cdot 3 \cdot 1 = 945$.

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
