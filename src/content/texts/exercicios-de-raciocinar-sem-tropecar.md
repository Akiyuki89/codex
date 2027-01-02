> [!analogia] O detetive e o fofoqueiro
>
> “Se foi o mordomo, há lama no tapete. Há lama. Logo, foi o mordomo!” O fofoqueiro sai correndo para contar. O detetive suspira: **o cachorro** também traz lama. A conclusão até pode ser verdade; o caminho é que não presta. Estes exercícios treinam o suspiro.

## Um exercício feito do começo ao fim

Uma simplificação que não está na lista: **simplifique $\neg(P \lor \neg Q) \lor (P \land Q)$.**

```conta
Uma regra por linha
\neg(P \lor \neg Q) \lor (P \land Q) | o começo; o aperto está no primeiro parêntese
(\neg P \land \neg\neg Q) \lor (P \land Q) | De Morgan: a negação entra, e o “ou” vira “e”
(\neg P \land Q) \lor (P \land Q) | negar duas vezes é não negar
(\neg P \lor P) \land Q | $Q$ está nos dois lados: ponha em evidência
V \land Q = Q | $\neg P \lor P$ é sempre verdade, e “V e Q” é $Q$
P = F,\ Q = V:\quad V \lor F = V | prova real em uma linha: a fórmula do começo também vale o mesmo que $Q$
```

## Fácil

**1.** Negue: “está frio e está chovendo”.

> [!resposta] Ver a resolução
>
> A frase exige duas coisas. Para ela falhar, uma já chega. Por De Morgan, a negação entra e o “e” vira “ou”:
>
> “**Não está frio ou não está chovendo**.”
>
> “Não está frio e não está chovendo” é forte demais: um dia frio e seco já desmente a original.

**2.** Qual a contrapositiva de “se é gato, então mia”?

> [!resposta] Ver a resolução
>
> Troque as duas partes de lugar e negue as duas:
>
> “Se **não mia**, então **não é gato**.”
>
> Ela diz o mesmo que a original. Já “se mia, é gato” diz outra coisa.

**3.** $P \lor \neg P$ é o quê?

> [!resposta] Ver a resolução
>
> Teste os dois casos. $P$ V: $V \lor F = V$. $P$ F: $F \lor V = V$.
>
> Sempre verdadeira: **tautologia**.

**4.** Simplifique $\neg(\neg P)$.

> [!resposta] Ver a resolução
>
> Siga um valor: $P$ V, $\neg P$ F, $\neg(\neg P)$ V. Voltou. Com $P$ F, também volta.
>
> O resultado é **$P$**: negar duas vezes desfaz.

**5.** “Todos fazem, então está certo.” Que falácia é?

> [!resposta] Ver a resolução
>
> O argumento usa quantas pessoas fazem como se fosse um motivo. Quantidade não é motivo: muita gente pode estar errada junta.
>
> É o apelo à **maioria**.

## Médio

**6.** Negue: “vou de ônibus ou de metrô”.

> [!resposta] Ver a resolução
>
> A frase se contenta com um dos dois. Para desmenti-la, os dois têm de falhar. De Morgan: o “ou” vira “e”.
>
> “**Não vou de ônibus e não vou de metrô.**” Nem um, nem outro.

**7.** “Se chove, a rua molha. A rua está molhada. Logo, choveu.” É válido?

> [!resposta] Ver a resolução
>
> A regra diz o que a chuva faz. Não diz que **só** a chuva faz. Um caminhão-pipa também molha a rua.
>
> Há um mundo com as premissas verdadeiras e a conclusão falsa: o argumento **não** é válido. A falácia é afirmar o fim para concluir o começo.

**8.** “Se chove, a rua molha. A rua está seca. Logo, não choveu.” É válido?

> [!resposta] Ver a resolução
>
> Suponha que choveu. Então a rua estaria molhada. Mas está seca. Não pode ter chovido.
>
> **Sim**, é válido: é o *modus tollens*, a contrapositiva em uso.

**9.** Negue: “se eu estudar, passo”.

> [!resposta] Ver a resolução
>
> O “se” só quebra em um caso: o começo acontece e o fim, não. Negar é dizer que esse caso aconteceu:
>
> “**Estudo e não passo.**”
>
> A negação de um “se” é um “e”. “Se eu não estudar, não passo” é outra frase, e não a negação.

**10.** Simplifique $P \land (P \lor Q)$.

> [!resposta] Ver a resolução
>
> Veja pelos valores de $P$.
>
> **$P$ V:** $P \lor Q$ é V, e $V \land V$ é V. **$P$ F:** “F e qualquer coisa” é F.
>
> O resultado copia $P$: é a absorção. Em palavras: “tenho carro, e tenho carro ou moto” é só “tenho carro”.

## Difícil

**11.** Mostre que $P \to Q \equiv \neg P \lor Q$ e negue os dois lados.

> [!resposta] Ver a resolução
>
> **Ache as linhas F.** $P \to Q$ é F só com $P$ V e $Q$ F.
>
> $\neg P \lor Q$ é F só quando os dois lados são F: $\neg P$ F, isto é, $P$ V; e $Q$ F. É a mesma linha. Iguais.
>
> **Negue o segundo lado**, por De Morgan:
>
> $$
> \neg(\neg P \lor Q) \equiv P \land \neg Q
> $$
>
> Como os lados são iguais, essa é também a negação do “se”.

**12.** Simplifique $(P \land Q) \lor (P \land \neg Q)$.

> [!resposta] Ver a resolução
>
> $P$ aparece nos dois parênteses, com “e”. Ponha em evidência, como em $ab + ac = a(b + c)$:
>
> $$
> P \land (Q \lor \neg Q)
> $$
>
> $Q \lor \neg Q$ é sempre V. E “P e V” é $P$.
>
> Resposta: **$P$**. Com ou sem $Q$, o que importa é $P$.

**13.** $((P \to Q) \land \neg Q) \to \neg P$ é tautologia?

> [!resposta] Ver a resolução
>
> Tente fazer a fórmula **falhar**. Um “se” é F só com começo V e fim F.
>
> **Fim F:** $\neg P$ é F, e então $P$ é V.
>
> **Começo V:** os dois lados do “e” são V. Logo $\neg Q$ é V, e $Q$ é F. E $P \to Q$ é V.
>
> Mas com $P$ V e $Q$ F, $P \to Q$ é F. Bateu de frente.
>
> Não há jeito de falhar: **sim**, é tautologia. É o *modus tollens* escrito em uma fórmula.

**14.** $(P \to Q) \land (P \to \neg Q)$ é uma contradição?

> [!resposta] Ver a resolução
>
> Contradição é ser F em todas as linhas. Procure uma V.
>
> **$P$ falsa:** os dois “se” têm começo falso, e são V. Juntos, V. Então **não** é contradição.
>
> **$P$ verdadeira:** um exige $Q$ e o outro exige $\neg Q$. Não dá: F.
>
> A fórmula é V exatamente quando $P$ é F: equivale a $\neg P$.
>
> É a ideia da prova por absurdo: se $P$ leva a $Q$ e também a $\neg Q$, então $P$ é falsa.

**15.** Valide: “ou o erro é no cabo, ou na placa. Não é no cabo. Logo, é na placa.” E o que pode dar errado na prática?

> [!resposta] Ver a resolução
>
> **A forma:** $C \lor L$, $\neg C$, logo $L$. Com $C$ falsa, o “ou” só se sustenta se $L$ for verdadeira. É **válido** (silogismo disjuntivo).
>
> **Na prática:** válido quer dizer “se as premissas valem, a conclusão vale”. E valem?
>
> A primeira diz que só há duas causas. Pode ser no **software**, na tomada, no monitor. Se a lista está incompleta, a conclusão cai junto: é o falso dilema.

## Muito difícil

**16.** Premissas: $P \to Q$, $Q \to R$, $\neg R$, $P \lor S$. Conclua algo sobre $S$.

> [!resposta] Ver a resolução
>
> Comece pelo que é certo, $\neg R$, e volte.
>
> **$Q \to R$ e $\neg R$:** se $Q$ valesse, $R$ valeria. Logo $\neg Q$.
>
> **$P \to Q$ e $\neg Q$:** do mesmo jeito, $\neg P$.
>
> **$P \lor S$ e $\neg P$:** sobra $S$.
>
> Conclusão: **$S$** é verdadeira.

**17.** Quatro cartões: A, K, 4, 7. Cada um tem letra de um lado e número do outro. Regra: “se há vogal, atrás há par”. Quais virar para conferir?

> [!resposta] Ver a resolução
>
> Pergunte de cada cartão: o outro lado dele poderia **quebrar** a regra? Quebrar é ter vogal com ímpar.
>
> **A:** é vogal. Se atrás houver ímpar, quebrou. **Vire.**
>
> **K:** não é vogal. A regra não fala dele.
>
> **4:** é par. Se atrás houver vogal, cumpriu; se houver consoante, a regra não fala. Não quebra nunca.
>
> **7:** é ímpar. Se atrás houver vogal, quebrou. **Vire.**
>
> Vire o **A** e o **7**. Quase todos viram o 4, lendo a regra ao contrário. O 7 é a contrapositiva: ímpar $\to$ não vogal.

**18.** Um argumento é válido com conclusão falsa. O que se conclui das premissas?

> [!resposta] Ver a resolução
>
> Válido quer dizer: em todo caso em que as premissas são todas V, a conclusão é V.
>
> A conclusão aqui é F. Se as premissas fossem todas V, ela seria V. Não é.
>
> Então **alguma premissa é falsa**. Não se sabe qual.
>
> Exemplo: “todo peixe voa; o atum é peixe; logo, o atum voa”. Raciocínio perfeito, a partir de uma bobagem.

**19.** Reescreva $\neg\big(P \to (Q \lor R)\big)$ só com $\land$ e $\neg$.

> [!resposta] Ver a resolução
>
> **Negar o “se”:** o começo vale e o fim não:
>
> $$
> P \land \neg(Q \lor R)
> $$
>
> **De Morgan no fim:** a negação entra, e o “ou” vira “e”:
>
> $$
> P \land \neg Q \land \neg R
> $$
>
> Teste com um exemplo: “se eu viajar, vou à praia ou à serra”. Desmentir é viajar, não ir à praia e não ir à serra.

**20.** “Se Deus quiser, dá certo. Não deu certo. Logo, Deus não quis.” O argumento é válido? E “se der errado, é porque você não teve fé”, é bom argumento?

> [!resposta] Ver a resolução
>
> **O primeiro.** Forma: $D \to C$; $\neg C$; logo $\neg D$. É *modus tollens*: **válido**.
>
> Ser válido não diz que a conclusão é verdade. Ela depende da primeira premissa, e cada um decide se a aceita.
>
> **O segundo.** Pergunte: que fato mostraria que ele está errado?
>
> Deu certo: “tinha fé”. Deu errado: “não teve”. Nenhum fato o desmente.
>
> Parece força, e é fraqueza. Uma afirmação que combina com **qualquer** resultado não ajuda a prever nenhum: não informa nada.

## Errou algum? Volte aqui

- **1, 6 e 19:** [Leis de De Morgan](/conceitos/leis-de-de-morgan)
- **2 e 8:** [Recíproca, inversa e contrapositiva](/conceitos/reciproca-inversa-e-contrapositiva)
- **3, 13 e 14:** [Tautologia e contradição](/conceitos/tautologia-e-contradicao)
- **4, 9, 10, 11 e 12:** [Equivalências lógicas](/conceitos/equivalencias-logicas)
- **5, 7, 17 e 20:** [Falácias lógicas](/conceitos/falacias-logicas)
- **15, 16 e 18:** [Argumentos válidos](/conceitos/argumentos-validos)
