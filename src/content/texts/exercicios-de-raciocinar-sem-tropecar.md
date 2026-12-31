> [!analogia] O detetive e o fofoqueiro
>
> “Se foi o mordomo, há lama no tapete. Há lama. Logo, foi o mordomo!” O fofoqueiro sai correndo para contar. O detetive suspira: **o cachorro** também traz lama. A conclusão até pode ser verdade; o caminho é que não presta. Estes exercícios treinam o suspiro.

## Fácil

**1.** Negue: “está frio e está chovendo”.

> [!resposta] Ver a resolução
>
> “**Não está frio ou não está chovendo**.”

**2.** Qual a contrapositiva de “se é gato, então mia”?

> [!resposta] Ver a resolução
>
> “Se **não mia**, então **não é gato**.”

**3.** $P \lor \neg P$ é o quê?

> [!resposta] Ver a resolução
>
> Uma **tautologia**: sempre verdadeira.

**4.** Simplifique $\neg(\neg P)$.

> [!resposta] Ver a resolução
>
> $P$

**5.** “Todos fazem, então está certo.” Que falácia é?

> [!resposta] Ver a resolução
>
> Apelo à **maioria**: muita gente pode estar errada junta.

## Médio

**6.** Negue: “vou de ônibus ou de metrô”.

> [!resposta] Ver a resolução
>
> “**Não vou de ônibus e não vou de metrô.**” Nem um, nem outro.

**7.** “Se chove, a rua molha. A rua está molhada. Logo, choveu.” É válido?

> [!resposta] Ver a resolução
>
> **Não**: afirmou o fim para concluir o começo. Pode ter sido o caminhão-pipa.

**8.** “Se chove, a rua molha. A rua está seca. Logo, não choveu.” É válido?

> [!resposta] Ver a resolução
>
> **Sim**: é a contrapositiva (*modus tollens*).

**9.** Negue: “se eu estudar, passo”.

> [!resposta] Ver a resolução
>
> “**Estudo e não passo.**” A negação de um “se” é um “e”.

**10.** Simplifique $P \land (P \lor Q)$.

> [!resposta] Ver a resolução
>
> **$P$**, por absorção.

## Difícil

**11.** Mostre que $P \to Q \equiv \neg P \lor Q$ e negue os dois lados.

> [!resposta] Ver a resolução
>
> Os dois só são F com $P$ V e $Q$ F.
>
> Negando o segundo: $P \land \neg Q$. É a negação do “se”.

**12.** Simplifique $(P \land Q) \lor (P \land \neg Q)$.

> [!resposta] Ver a resolução
>
> $P \land (Q \lor \neg Q) = P \land V = P$

**13.** $((P \to Q) \land \neg Q) \to \neg P$ é tautologia?

> [!resposta] Ver a resolução
>
> Para ser F, seria preciso $P$ V, $P \to Q$ V e $Q$ F.
>
> Mas $P$ V e $Q$ F fazem $P \to Q$ ser F.
>
> Nunca falha: **sim**.

**14.** $(P \to Q) \land (P \to \neg Q)$ é uma contradição?

> [!resposta] Ver a resolução
>
> **Não**: com $P$ falsa, tudo é V.
>
> Ela equivale a $\neg P$. É a ideia da prova por absurdo.

**15.** Valide: “ou o erro é no cabo, ou na placa. Não é no cabo. Logo, é na placa.” E o que pode dar errado na prática?

> [!resposta] Ver a resolução
>
> É **válido** (silogismo disjuntivo).
>
> O perigo está na primeira premissa: pode ser no **software**. É a falácia do falso dilema.

## Muito difícil

**16.** Premissas: $P \to Q$, $Q \to R$, $\neg R$, $P \lor S$. Conclua algo sobre $S$.

> [!resposta] Ver a resolução
>
> $\neg R$ dá $\neg Q$; $\neg Q$ dá $\neg P$.
>
> Com $P \lor S$ e $\neg P$: **$S$**.

**17.** Quatro cartões: A, K, 4, 7. Cada um tem letra de um lado e número do outro. Regra: “se há vogal, atrás há par”. Quais virar para conferir?

> [!resposta] Ver a resolução
>
> Só o que pode **quebrar** a regra: vogal com ímpar.
>
> Vire o **A** (pode ter ímpar atrás) e o **7** (pode ter vogal).
>
> O 4 não importa: a regra não diz que par exige vogal. Quase todos erram nele.

**18.** Um argumento é válido com conclusão falsa. O que se conclui das premissas?

> [!resposta] Ver a resolução
>
> Válido quer dizer: premissas todas V obrigam conclusão V.
>
> Conclusão F: **alguma premissa é falsa**.
>
> Um raciocínio perfeito pode chegar a uma bobagem se partiu de uma.

**19.** Reescreva $\neg\big(P \to (Q \lor R)\big)$ só com $\land$ e $\neg$.

> [!resposta] Ver a resolução
>
> Negar o “se”: $P \land \neg(Q \lor R)$.
>
> De Morgan: $P \land \neg Q \land \neg R$

**20.** “Se Deus quiser, dá certo. Não deu certo. Logo, Deus não quis.” O argumento é válido? E “se der errado, é porque você não teve fé”, é bom argumento?

> [!resposta] Ver a resolução
>
> O primeiro é **válido** na forma (*modus tollens*); se convence, depende da primeira premissa.
>
> O segundo não pode ser desmentido por **nada**: deu certo, tinha fé; deu errado, não tinha.
>
> Uma afirmação que nenhum fato derruba também não informa nada.

## Errou algum? Volte aqui

- **1, 6 e 19:** [Leis de De Morgan](/conceitos/leis-de-de-morgan)
- **2 e 8:** [Recíproca, inversa e contrapositiva](/conceitos/reciproca-inversa-e-contrapositiva)
- **3, 13 e 14:** [Tautologia e contradição](/conceitos/tautologia-e-contradicao)
- **4, 9, 10, 11 e 12:** [Equivalências lógicas](/conceitos/equivalencias-logicas)
- **5, 7, 17 e 20:** [Falácias lógicas](/conceitos/falacias-logicas)
- **15, 16 e 18:** [Argumentos válidos](/conceitos/argumentos-validos)
