> [!analogia] A ligação ruim
>
> “É B de bola ou D de dado?” Você já usou um código corretor. Falar “bola” em vez de “B” gasta mais, e aguenta chiado: ninguém confunde bola com dado. Toda a teoria é decidir **quanto** gastar para aguentar **quanto** chiado.

## Um exercício feito do começo ao fim

Uma mensagem que não está na lista: **no código de Hamming de 7 bits, chegou 1010111. Os bits 1, 2 e 4 são de paridade. Conserte.**

```conta
Três perguntas apontam a posição do erro
1, 0, 1, 0, 1, 1, 1 | os bits nas posições de 1 a 7
1 + 1 + 1 + 1 = 4 | grupo do 1 (posições 1, 3, 5, 7): par, **não reclama**
0 + 1 + 1 + 1 = 3 | grupo do 2 (posições 2, 3, 6, 7): ímpar, **reclama**
0 + 1 + 1 + 1 = 3 | grupo do 4 (posições 4, 5, 6, 7): ímpar, **reclama**
2 + 4 = 6 | a posição do erro é a soma dos grupos que reclamaram
1010111 \to 10101\ambar{0}1 | troque o bit da posição 6
4,\ 2,\ 2 | prova real: refeitas as somas dos grupos do 1, do 2 e do 4, todas são pares
```

## Fácil

**1.** Qual o bit de paridade (par) de 10110?

> [!resposta] Ver a resolução
>
> Conte os uns: 1, 1 e 1: são 3, ímpar. O bit de paridade completa para dar par:
>
> $$
> 3 + 1 = 4
> $$
>
> Bit **1**.

**2.** Qual a distância de Hamming entre 10110 e 10011?

> [!resposta] Ver a resolução
>
> Compare posição por posição: 1 e 1, igual; 0 e 0, igual; 1 e 0, **diferente**; 1 e 1, igual; 0 e 1, **diferente**.
>
> Distância **2**: é quantos bits se trocam para ir de uma à outra.

**3.** Um código tem distância mínima 4. Quantos erros detecta?

> [!resposta] Ver a resolução
>
> Para um erro passar despercebido, a palavra tem de virar **outra** palavra válida. A mais perto está a 4 trocas.
>
> Com 1, 2 ou 3 trocas ela cai fora do código, e se percebe: **3**.

**4.** E quantos corrige?

> [!resposta] Ver a resolução
>
> Corrigir é voltar para a válida mais perto. Com distância 4, um erro deixa a palavra a 1 da certa e a pelo menos 3 das outras.
>
> Com 2 erros, pode ficar a 2 da certa e a 2 de outra: empate.
>
> $$
> \left\lfloor \frac{4 - 1}{2} \right\rfloor = 1
> $$

**5.** Em um código de barras, a soma com pesos deu 74. Qual o verificador?

> [!resposta] Ver a resolução
>
> O verificador completa a soma até o próximo múltiplo de 10. Depois de 74, é 80:
>
> $$
> 80 - 74 = 6
> $$
>
> Se a soma já fosse 80, seria 0.

## Médio

**6.** Chegou 110101, com paridade par. Houve erro?

> [!resposta] Ver a resolução
>
> Conte os uns: 1, 1, 0, 1, 0, 1: são 4, par. Combina com a regra.
>
> **Nenhum erro percebido.** Não quer dizer que não houve: duas trocas mantêm a paridade. Um bit só de paridade vê números ímpares de erros.

**7.** No código que repete 3 vezes, chegou 110 000 101. O que foi enviado?

> [!resposta] Ver a resolução
>
> Em cada grupo de três, vale a maioria.
>
> 110: dois 1, então **1**. 000: **0**. 101: dois 1, então **1**.
>
> Foi enviado **101**. Se dois bits do mesmo grupo virassem, a maioria erraria.

**8.** $A = 1100$, $B = 1010$ e $P = A \oplus B$. O disco $A$ se perdeu. Recupere-o de $B$ e $P$.

> [!resposta] Ver a resolução
>
> O ou exclusivo se desfaz sozinho: $B \oplus P = B \oplus A \oplus B = A$.
>
> **Ache $P$:** $1100 \oplus 1010 = 0110$ (1 onde diferem).
>
> **Recupere:** $1010 \oplus 0110 = 1100$. É $A$.
>
> Com um disco a mais, qualquer um dos três pode morrer.

**9.** Qual a distância mínima do código {000, 011, 101, 110}?

> [!resposta] Ver a resolução
>
> Compare todos os pares. 000 e 011: 2. 000 e 101: 2. 000 e 110: 2. 011 e 101: 2. 011 e 110: 2. 101 e 110: 2.
>
> Mínima: **2**. Detecta $2 - 1 = 1$ erro, e não corrige nenhum.
>
> São as palavras com número par de uns: é o código do bit de paridade.

**10.** Um CPF tem soma 243 para o primeiro dígito. Qual é ele?

> [!resposta] Ver a resolução
>
> A regra do CPF: ache o resto da soma por 11. Se for 0 ou 1, o dígito é 0. Se não, é 11 menos o resto.
>
> $$
> 243 = 22 \cdot 11 + 1
> $$
>
> Resto 1: dígito **0**.

## Difícil

**11.** Calcule o verificador do código 400638133393 (pesos 1 e 3).

> [!resposta] Ver a resolução
>
> Os pesos alternam 1, 3, 1, 3… Multiplique dígito por dígito:
>
> O 6, por exemplo, está em uma posição de peso 3: $6 \cdot 3 = 18$.
>
> **Os seis primeiros:** 4, 0, 0, 6, 3, 8 dão
>
> $$
> 4 + 0 + 0 + 18 + 3 + 24 = 49
> $$
>
> **Os seis últimos:** 1, 3, 3, 3, 9, 3 dão
>
> $$
> 1 + 9 + 3 + 9 + 9 + 9 = 40
> $$
>
> Total: $49 + 40 = 89$.
>
> O próximo múltiplo de 10 é 90. Falta **1**.
>
> O código completo é 4006381333931.

**12.** Um código de 6 bits corrige 1 erro. Quantas palavras, no máximo, pelo limite de Hamming?

> [!resposta] Ver a resolução
>
> Para corrigir 1 erro, cada palavra do código é dona dela mesma e das que estão a 1 troca: $1 + 6 = 7$ palavras. Esses grupos não podem se misturar.
>
> Há $2^6 = 64$ palavras de 6 bits:
>
> $$
> \frac{64}{7} \approx 9,1
> $$
>
> No máximo **9**. É um teto: a conta não promete que 9 se encaixem. Na prática, o melhor tem 8.

**13.** Uma tabela com paridade par nas linhas e colunas chega com a linha 2 e a coluna 4 ímpares. O que fazer?

> [!resposta] Ver a resolução
>
> Um bit trocado muda a paridade da sua linha e da sua coluna. A linha 2 reclama e a coluna 4 também: o erro está no cruzamento.
>
> Inverta o bit da **linha 2, coluna 4**. As duas paridades voltam a ser pares.

**14.** Em uma tabela dessas, quantos erros, no mínimo, passam sem serem percebidos?

> [!resposta] Ver a resolução
>
> Para ninguém reclamar, cada linha e cada coluna tem de ter um número **par** de erros.
>
> Um erro em uma linha pede outro na mesma linha. Os dois estão em colunas diferentes, e cada coluna pede mais um, em outra linha.
>
> Os menores: os 4 cantos de um retângulo.
>
> $$
> 2 \text{ linhas} \cdot 2 \text{ colunas} = 4
> $$
>
> **4** erros. Com 1, 2 ou 3, alguma linha ou coluna reclama.

**15.** Prove que a distância de Hamming obedece a $d(x, z) \le d(x, y) + d(y, z)$.

> [!resposta] Ver a resolução
>
> Olhe **uma posição** por vez.
>
> Se $x$ e $z$ são iguais nela, não contam em $d(x, z)$, e não há o que provar ali.
>
> Se são **diferentes**, $y$ não pode ser igual aos dois. Então difere de $x$, e a posição conta em $d(x, y)$; ou difere de $z$, e conta em $d(y, z)$.
>
> Cada posição contada à esquerda é contada pelo menos uma vez à direita. Some todas:
>
> $$
> d(x, z) \le d(x, y) + d(y, z) \ \blacksquare
> $$
>
> Em palavras: passar por $y$ não encurta o caminho.

## Muito difícil

**16.** No código de Hamming com 7 bits, os bits 1, 2 e 4 são de paridade: o bit $k$ vigia as posições cujo binário tem o $k$. Chegou 0110111 (posições de 1 a 7). Conserte.

> [!resposta] Ver a resolução
>
> Escreva as posições: 1→0, 2→1, 3→1, 4→0, 5→1, 6→1, 7→1.
>
> **Grupo do 1** (posições 1, 3, 5, 7): $0 + 1 + 1 + 1 = 3$, ímpar. Reclama.
>
> **Grupo do 2** (2, 3, 6, 7): $1 + 1 + 1 + 1 = 4$, par. Não reclama.
>
> **Grupo do 4** (4, 5, 6, 7): $0 + 1 + 1 + 1 = 3$, ímpar. Reclama.
>
> **Some os que reclamaram:**
>
> $$
> 1 + 4 = 5
> $$
>
> O erro está na posição **5**: ela é a única vigiada pelo 1 e pelo 4, e não pelo 2. Em binário, $5 = 101$.
>
> Troque: $0110111 \to 0110011$. Confira: os três grupos ficam com 2, 4 e 2 uns.

**17.** Prove que, com pesos 1 e 3 e módulo 10, todo erro em **um** dígito é percebido.

> [!resposta] Ver a resolução
>
> Um dígito trocado muda de $a$ para $b$. A diferença $e = b - a$ fica entre 1 e 9, sem contar o sinal.
>
> O erro só passa se a soma mudar em um múltiplo de 10.
>
> **Peso 1:** a soma muda $e$. De 1 a 9, não há múltiplo de 10. Percebido.
>
> **Peso 3:** muda $3e$. Os valores são 3, 6, 9, 12, 15, 18, 21, 24 e 27: nenhum termina em 0. Percebido. $\blacksquare$
>
> O motivo: 3 e 10 não têm fator comum. Para 10 dividir $3e$, teria de dividir $e$.
>
> Com peso 2, $2 \cdot 5 = 10$: trocar um dígito por outro 5 acima passaria. Com peso 5, $5 \cdot 2 = 10$. Por isso se usa o 3.

**18.** Por que um código com distância 3 não pode, ao mesmo tempo, corrigir 1 erro e detectar 2?

> [!resposta] Ver a resolução
>
> Distância 3: há duas palavras válidas, $u$ e $v$, a 3 trocas uma da outra.
>
> Envie $u$, e cometa **2** erros na direção de $v$. A palavra recebida está a 2 de $u$ e a **1** de $v$.
>
> **Quem corrige 1** vê uma válida a 1 passo e “conserta” para $v$. Errado, e sem avisar.
>
> **Quem só detecta** vê que não é válida e pede de novo. Certo. É preciso escolher um dos dois modos.
>
> **Para fazer os dois,** as distâncias têm de caber: com 2 erros, a palavra não pode ficar a 1 de outra. $2 + 1 < d$, e $d \ge 4$.
>
> $$
> d = 4
> $$
>
> Junte ao código de Hamming um bit de paridade geral: a distância passa de 3 a 4. É o que fazem as memórias dos servidores.

**19.** Oito prisioneiros em fila, cada um com chapéu preto ou branco, veem só os da **frente**. Do último ao primeiro, cada um diz uma cor. Combinando antes, quantos se salvam com certeza?

> [!resposta] Ver a resolução
>
> Ninguém vê o próprio chapéu. A ideia é o último gastar a fala dele com uma informação útil a **todos**.
>
> **O combinado:** o último diz “preto” se vê um número **ímpar** de pretos, e “branco” se vê um número par.
>
> **O penúltimo** vê os 6 da frente e conta os pretos deles. Se a paridade mudou em relação ao que ouviu, a diferença é o chapéu **dele**. Diz a cor certa.
>
> **O seguinte** ouviu os dois. Sabe a paridade do começo, a cor do que falou antes e os que vê. Falta só o próprio chapéu na conta.
>
> E assim até o primeiro.
>
> $$
> 7 \text{ com certeza}
> $$
>
> O último acerta com chance $\frac{1}{2}$, porque falou dos outros, e não de si.
>
> Com 100 prisioneiros, salvam-se 99: um bit de paridade serve para qualquer tamanho.

**20.** Sete pessoas recebem chapéus ao acaso, de duas cores. Cada uma vê os outros e, ao mesmo tempo, diz a sua cor **ou passa**. O grupo ganha se alguém acertar e ninguém errar. Um palpite só dá 50%. Chegue a 87,5%.

> [!resposta] Ver a resolução
>
> **Monte a palavra.** As pessoas são as posições de 1 a 7, e os chapéus, 0 ou 1: uma palavra de 7 bits, entre 128. Dessas, 16 são do código de Hamming.
>
> **O que se usa:** o código corrige 1 erro, e cada uma das 112 palavras de fora está a 1 troca de **exatamente uma** do código. Confira: $16 + 16 \cdot 7 = 128$.
>
> **A regra.** Cada pessoa vê 6 bits. Pergunta: “com alguma cor minha, a palavra seria do código?”. Se sim, diz a **outra** cor. Se não, passa.
>
> **Palavra fora do código.** Só uma posição, trocada, a levaria ao código. Só essa pessoa fala. Ela diz a cor que **não** dá código, e é a verdadeira. Todos os outros passam. O grupo ganha.
>
> **Palavra do código.** Todos veem que poderia ser código, todos falam, e todos erram. O grupo perde.
>
> $$
> \frac{112}{128} = \frac{7}{8} = 87,5\%
> $$
>
> Cada palpite, sozinho, acerta metade das vezes, e isso não muda. A regra junta os erros: 7 de uma vez, nos mesmos casos, e os acertos ficam espalhados, um por caso.

## Errou algum? Volte aqui

- **1, 6, 8, 13, 14 e 19:** [Bit de paridade](/conceitos/bit-de-paridade)
- **2, 3, 4, 7, 9, 12, 15 e 18:** [Distância de Hamming](/conceitos/distancia-de-hamming)
- **5, 10, 11 e 17:** [Dígito verificador](/conceitos/digito-verificador)
- **16 e 20:** [Código de Hamming: consertar mensagens](/conceitos/codigo-de-hamming)
