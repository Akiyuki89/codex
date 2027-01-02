> [!analogia] O fiscal de promessas
>
> “Se eu ganhar na loteria, te dou um carro.” Não ganhou? A promessa continua de pé, com ou sem carro. O fiscal só multa em **um** caso: ganhou, e cadê o carro? Toda a tabela do “se… então” é o caderninho desse fiscal.

## Um exercício feito do começo ao fim

Uma fórmula que não está na lista: **em quais das quatro linhas da tabela a fórmula $(P \lor Q) \to \neg Q$ é verdadeira?**

```conta
Uma linha de cada vez, de dentro para fora
P = V,\ Q = V:\quad V \to F = F | $P \lor Q$ é V e $\neg Q$ é F; começo verdadeiro com fim falso quebra a promessa
P = V,\ Q = F:\quad V \to V = V | um V já chega para o “ou”; $\neg Q$ também é V
P = F,\ Q = V:\quad V \to F = F | o “ou” vale por causa do $Q$, e o fim é falso
P = F,\ Q = F:\quad F \to V = V | começo falso: ninguém cobrou a promessa
\text{V só nas linhas } 2 \text{ e } 4 | são as linhas com $Q$ falsa
\equiv \neg Q | prova real: a coluna final é igual à de $\neg Q$, linha por linha
```

## Fácil

**1.** “Feche a porta!” é uma proposição?

> [!resposta] Ver a resolução
>
> Pergunte: dá para responder “é verdade” ou “é mentira” a essa frase? Não dá. Ela manda fazer algo.
>
> **Não** é proposição. Ordens, perguntas e exclamações ficam de fora.

**2.** $P$ é verdadeira e $Q$ é falsa. Quanto valem $P \land Q$ e $P \lor Q$?

> [!resposta] Ver a resolução
>
> O “e” exige os dois verdadeiros. $Q$ é falsa, então $P \land Q$ é **F**.
>
> O “ou” pede pelo menos um. $P$ é verdadeira, então $P \lor Q$ é **V**.

**3.** Quantas linhas tem a tabela-verdade de uma fórmula com 4 letras?

> [!resposta] Ver a resolução
>
> Cada letra pode ser V ou F: 2 opções. São 4 letras, e as opções se multiplicam:
>
> $$
> 2 \cdot 2 \cdot 2 \cdot 2 = 2^4 = 16
> $$

**4.** “$2 + 2 = 5$” é uma proposição?

> [!resposta] Ver a resolução
>
> Ela afirma algo que se pode conferir, e a resposta é “falso”. Então é proposição.
>
> **Sim**. Ser falsa não impede: o que não pode é não ser nem uma coisa nem outra.

**5.** $P$ é falsa. Quanto vale $P \to Q$?

> [!resposta] Ver a resolução
>
> O “se… então” só é falso em um caso: começo V e fim F. Aqui o começo é F, e esse caso não acontece.
>
> **V**, seja qual for o $Q$. Ninguém cobrou a promessa.

## Médio

**6.** Diga quando “se chover, eu levo guarda-chuva” é falsa.

> [!resposta] Ver a resolução
>
> A frase promete algo para quando chove. Há quatro situações. Sem chuva, nenhuma promessa foi quebrada, com ou sem guarda-chuva. Chovendo e levando, foi cumprida.
>
> Só é falsa quando **chove e eu não levo**.

**7.** Quanto vale $\neg P \lor (Q \land R)$ com $P$ V, $Q$ V, $R$ F?

> [!resposta] Ver a resolução
>
> De dentro para fora.
>
> $\neg P$: $P$ é V, então é F.
>
> $Q \land R$: V e F dá F.
>
> $$
> F \lor F = F
> $$
>
> **F**.

**8.** Escreva com símbolos: “estudo ou trabalho, mas não os dois”.

> [!resposta] Ver a resolução
>
> “Estudo ou trabalho”: $E \lor T$. “Não os dois”: $\neg(E \land T)$. O “mas” junta as duas exigências, e vale como “e”:
>
> $$
> (E \lor T) \land \neg(E \land T)
> $$
>
> É o “ou exclusivo”, $E \oplus T$: verdadeiro quando só um dos dois vale.

**9.** Em quantas das 4 linhas $P \leftrightarrow Q$ é verdadeira?

> [!resposta] Ver a resolução
>
> $P \leftrightarrow Q$ diz que os dois têm o mesmo valor. Veja as linhas: VV sim; VF não; FV não; FF sim.
>
> **2** linhas.

**10.** “Só passa quem fez a prova.” Escreva com $\to$.

> [!resposta] Ver a resolução
>
> Leia com calma: quem não fez a prova não passa. Então, se alguém passou, fez a prova.
>
> $$
> \text{passou} \to \text{fez a prova}
> $$
>
> Ao contrário não vale: dá para fazer a prova e não passar. Fazer a prova é **necessário**, e não garante nada.

## Difícil

**11.** Em quantas linhas $(P \land Q) \lor R$ é verdadeira?

> [!resposta] Ver a resolução
>
> São 8 linhas. Separe por $R$.
>
> **$R$ verdadeira:** o “ou” já está garantido. Com $P$ e $Q$ livres, são 4 linhas, todas V.
>
> **$R$ falsa:** depende só de $P \land Q$, que é V em 1 linha.
>
> $$
> 4 + 1 = 5
> $$

**12.** $P \to Q$ é verdadeira e $Q$ é falsa. O que se sabe de $P$?

> [!resposta] Ver a resolução
>
> Suponha que $P$ fosse V. Aí teríamos começo V e fim F, e $P \to Q$ seria F. Mas ela é V.
>
> Não pode. Então $P$ é **falsa**.

**13.** As fórmulas $P \to (Q \to R)$ e $(P \land Q) \to R$ são iguais em todas as linhas?

> [!resposta] Ver a resolução
>
> Ache onde cada uma é **falsa**, que são poucos casos.
>
> **A primeira:** um “se” só é F com começo V e fim F. Então $P$ é V, e $Q \to R$ é F, o que pede $Q$ V e $R$ F.
>
> **A segunda:** $P \land Q$ V e $R$ F. Ou seja, $P$ V, $Q$ V e $R$ F.
>
> É a mesma linha, e só ela. **Sim**, são iguais. “Se P, então, se Q, então R” é o mesmo que “se P e Q, então R”.

**14.** E $(P \to Q) \to R$ e $P \to (Q \to R)$?

> [!resposta] Ver a resolução
>
> Para mostrar que são diferentes, uma linha já chega. Teste tudo F.
>
> **A primeira:** $P \to Q$ com F e F é V. Depois $V \to F$ é **F**.
>
> **A segunda:** o começo é $P$, que é F. Um “se” com começo falso é **V**.
>
> **Não** são iguais: o parêntese importa.

**15.** Quantas tabelas-verdade diferentes existem com 2 letras?

> [!resposta] Ver a resolução
>
> Uma tabela de 2 letras tem $2^2 = 4$ linhas. O que muda de uma fórmula para outra é a coluna final: 4 casas, cada uma V ou F.
>
> $$
> 2 \cdot 2 \cdot 2 \cdot 2 = 16
> $$
>
> Só há **16** conectivos de duas letras, e $\land, \lor, \to, \leftrightarrow$ são quatro deles.

## Muito difícil

**16.** Em uma ilha, cavaleiros só dizem a verdade e patifes só mentem. $A$ diz: “somos os dois patifes”. O que são $A$ e $B$?

> [!resposta] Ver a resolução
>
> Teste cada tipo para $A$.
>
> **Se $A$ é cavaleiro**, a frase é verdade: os dois são patifes. Mas aí $A$ seria patife. Absurdo.
>
> **Então $A$ é patife**, e a frase dele é mentira. “Somos os dois patifes” é falso, e pelo menos um não é.
>
> Como $A$ é, quem não é patife é $B$: **cavaleiro**.
>
> Confira: $A$ patife disse uma mentira. Combina.

**17.** $A$ diz: “se eu sou cavaleiro, então $B$ é cavaleiro”. O que são os dois?

> [!resposta] Ver a resolução
>
> **Se $A$ é patife**, o começo da frase, “eu sou cavaleiro”, é falso. Um “se” com começo falso é verdade. Mas um patife não diz verdades. Absurdo.
>
> **Então $A$ é cavaleiro**, e a frase é verdade. O começo dela vale, e o fim tem de valer: $B$ é cavaleiro.
>
> **Os dois são cavaleiros.**
>
> Um cavaleiro pode garantir qualquer coisa com essa frase: quem consegue dizê-la já a tornou verdade.

**18.** Escreva $P \lor Q$ usando só $\to$ e $\neg$. Depois, só $\to$.

> [!resposta] Ver a resolução
>
> **Com os dois símbolos.** “P ou Q” diz: se não for P, tem de ser Q.
>
> $$
> \neg P \to Q
> $$
>
> Confira a única linha F: $\neg P$ V e $Q$ F, isto é, os dois F. É a mesma do “ou”.
>
> **Só com $\to$:** $(P \to Q) \to Q$. Confira linha por linha.
>
> $Q$ V: o fim é V, tudo V. $P$ V e $Q$ F: $P \to Q$ é F, e $F \to F$ é V. $P$ F e $Q$ F: $P \to Q$ é V, e $V \to F$ é F.
>
> Só é F com os dois F: é o “ou”.

**19.** Quantas fórmulas com 3 letras, sem contar as equivalentes, são verdadeiras em exatamente 3 linhas?

> [!resposta] Ver a resolução
>
> Fórmulas equivalentes têm a mesma coluna final. Então conte **colunas**, e não fórmulas.
>
> Com 3 letras, a coluna tem $2^3 = 8$ casas. Escolha quais 3 são V:
>
> $$
> \binom{8}{3} = \frac{8 \cdot 7 \cdot 6}{3 \cdot 2 \cdot 1} = 56
> $$
>
> Toda coluna é de alguma fórmula: junte com “ou” uma descrição de cada linha V.

**20.** Três suspeitos. Ana: “foi o Beto”. Beto: “não fui eu”. Caio: “não fui eu”. Só **uma** frase é verdadeira, e só um é culpado. Quem?

> [!resposta] Ver a resolução
>
> Compare as duas primeiras frases. Ana: “foi o Beto”. Beto: “não fui eu”. Uma é a negação da outra: exatamente **uma** delas é verdade, seja quem for o culpado.
>
> Só há uma frase verdadeira, e ela já está entre essas duas. A de Caio, então, é falsa.
>
> “Não fui eu” é falso: foi o **Caio**.
>
> Confira: se foi Caio, Ana mente, Beto diz a verdade e Caio mente. Uma verdade só.

## Errou algum? Volte aqui

- **1 e 4:** [Proposições](/conceitos/proposicoes)
- **2, 7 e 8:** [E, ou e não](/conceitos/conectivos-e-ou-nao)
- **3, 11, 15 e 19:** [Tabela-verdade](/conceitos/tabela-verdade)
- **5, 6, 10, 12, 13, 14, 17 e 18:** [Se… então](/conceitos/se-entao)
- **9:** [Se, e somente se](/conceitos/se-e-somente-se)
- **16 e 20:** [Prova por casos](/conceitos/prova-por-casos)
