> [!analogia] O fiscal de promessas
>
> “Se eu ganhar na loteria, te dou um carro.” Não ganhou? A promessa continua de pé, com ou sem carro. O fiscal só multa em **um** caso: ganhou, e cadê o carro? Toda a tabela do “se… então” é o caderninho desse fiscal.

## Fácil

**1.** “Feche a porta!” é uma proposição?

> [!resposta] Ver a resolução
>
> **Não**: é uma ordem. Não é verdadeira nem falsa.

**2.** $P$ é verdadeira e $Q$ é falsa. Quanto valem $P \land Q$ e $P \lor Q$?

> [!resposta] Ver a resolução
>
> **F** e **V**.

**3.** Quantas linhas tem a tabela-verdade de uma fórmula com 4 letras?

> [!resposta] Ver a resolução
>
> $2^4 = 16$

**4.** “$2 + 2 = 5$” é uma proposição?

> [!resposta] Ver a resolução
>
> **Sim**, e é falsa. Ser falsa não impede de ser proposição.

**5.** $P$ é falsa. Quanto vale $P \to Q$?

> [!resposta] Ver a resolução
>
> **V**, seja qual for o $Q$.

## Médio

**6.** Diga quando “se chover, eu levo guarda-chuva” é falsa.

> [!resposta] Ver a resolução
>
> Só quando **chove e eu não levo**.

**7.** Quanto vale $\neg P \lor (Q \land R)$ com $P$ V, $Q$ V, $R$ F?

> [!resposta] Ver a resolução
>
> $\neg P$ é F, e $Q \land R$ é F: **F**

**8.** Escreva com símbolos: “estudo ou trabalho, mas não os dois”.

> [!resposta] Ver a resolução
>
> $(E \lor T) \land \neg(E \land T)$, que é $E \oplus T$.

**9.** Em quantas das 4 linhas $P \leftrightarrow Q$ é verdadeira?

> [!resposta] Ver a resolução
>
> **2**: as duas V, ou as duas F.

**10.** “Só passa quem fez a prova.” Escreva com $\to$.

> [!resposta] Ver a resolução
>
> Passou $\to$ fez a prova.
>
> Fazer a prova é **necessário**, e não garante nada.

## Difícil

**11.** Em quantas linhas $(P \land Q) \lor R$ é verdadeira?

> [!resposta] Ver a resolução
>
> $R$ verdadeira: 4 linhas.
>
> $R$ falsa: só com $P$ e $Q$ V, mais 1.
>
> **5**

**12.** $P \to Q$ é verdadeira e $Q$ é falsa. O que se sabe de $P$?

> [!resposta] Ver a resolução
>
> Se $P$ fosse V, o “se” seria F. Então $P$ é **falsa**.

**13.** As fórmulas $P \to (Q \to R)$ e $(P \land Q) \to R$ são iguais em todas as linhas?

> [!resposta] Ver a resolução
>
> A primeira só é F com $P$ V, $Q$ V e $R$ F.
>
> A segunda, também.
>
> **Sim**.

**14.** E $(P \to Q) \to R$ e $P \to (Q \to R)$?

> [!resposta] Ver a resolução
>
> Teste tudo F: a primeira é $V \to F$, isto é, F.
>
> A segunda é $F \to \cdots$, V.
>
> **Não** são iguais: o parêntese importa.

**15.** Quantas tabelas-verdade diferentes existem com 2 letras?

> [!resposta] Ver a resolução
>
> São 4 linhas, cada uma V ou F: $2^4 = 16$.
>
> Só 16 conectivos possíveis de duas letras.

## Muito difícil

**16.** Em uma ilha, cavaleiros só dizem a verdade e patifes só mentem. $A$ diz: “somos os dois patifes”. O que são $A$ e $B$?

> [!resposta] Ver a resolução
>
> Se $A$ fosse cavaleiro, a frase seria verdade, e ele seria patife: absurdo.
>
> $A$ é **patife**, e a frase é falsa.
>
> Então nem todos são patifes: $B$ é **cavaleiro**.

**17.** $A$ diz: “se eu sou cavaleiro, então $B$ é cavaleiro”. O que são os dois?

> [!resposta] Ver a resolução
>
> Se $A$ fosse patife, o “se” teria começo falso e seria **verdade**, mas patife não diz verdade.
>
> $A$ é cavaleiro, e então $B$ também.
>
> **Os dois são cavaleiros**.

**18.** Escreva $P \lor Q$ usando só $\to$ e $\neg$. Depois, só $\to$.

> [!resposta] Ver a resolução
>
> $\neg P \to Q$.
>
> Sem o $\neg$: $(P \to Q) \to Q$. Confira: só é F com $P$ F e $Q$ F.

**19.** Quantas fórmulas com 3 letras, sem contar as equivalentes, são verdadeiras em exatamente 3 linhas?

> [!resposta] Ver a resolução
>
> A tabela tem 8 linhas; escolha 3 para serem V: $\binom{8}{3} = 56$

**20.** Três suspeitos. Ana: “foi o Beto”. Beto: “não fui eu”. Caio: “não fui eu”. Só **uma** frase é verdadeira, e só um é culpado. Quem?

> [!resposta] Ver a resolução
>
> Ana e Beto dizem o contrário um do outro: exatamente **uma** das duas é verdade.
>
> Então a de Caio é falsa.
>
> Foi o **Caio**.

## Errou algum? Volte aqui

- **1 e 4:** [Proposições](/conceitos/proposicoes)
- **2, 7 e 8:** [E, ou e não](/conceitos/conectivos-e-ou-nao)
- **3, 11, 15 e 19:** [Tabela-verdade](/conceitos/tabela-verdade)
- **5, 6, 10, 12, 13, 14, 17 e 18:** [Se… então](/conceitos/se-entao)
- **9:** [Se, e somente se](/conceitos/se-e-somente-se)
- **16 e 20:** [Prova por casos](/conceitos/prova-por-casos)
