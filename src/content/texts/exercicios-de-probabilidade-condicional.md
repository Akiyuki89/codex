> [!analogia] O guarda-chuva na porta
>
> Você acorda e não olhou a janela. Chance de chuva: a de sempre. Aí vê o vizinho entrar com o guarda-chuva **molhado**. Nada mudou no céu, mas mudou o que você sabe, e a chance pula. Probabilidade condicional é a chance depois da pista.

## Fácil

**1.** Um dado caiu, e disseram que saiu **par**. Chance de ser 6?

> [!resposta] Ver a resolução
>
> O mundo encolheu para 2, 4 e 6: $\frac{1}{3}$.

**2.** Uma moeda e um dado. Chance de cara e 5?

> [!resposta] Ver a resolução
>
> Não se influenciam: $\frac{1}{2} \cdot \frac{1}{6} = \frac{1}{12}$.

**3.** Uma urna tem 2 bolas pretas e 3 brancas. Saiu uma preta, sem devolver. Chance de a próxima ser preta?

> [!resposta] Ver a resolução
>
> Sobrou 1 preta em 4: $\frac{1}{4}$.

**4.** $P(A) = 0,5$, $P(B) = 0,2$ e $P(A \cap B) = 0,1$. São independentes?

> [!resposta] Ver a resolução
>
> $0,5 \cdot 0,2 = 0,1$: **sim**.

**5.** Dois eventos nunca acontecem juntos, e os dois são possíveis. São independentes?

> [!resposta] Ver a resolução
>
> **Não**: se um aconteceu, o outro virou impossível. Mais dependente, só isso.

## Médio

**6.** Em uma turma, 60% são mulheres, e 30% delas usam óculos. Dos homens, 20%. Que fração da turma usa óculos?

> [!resposta] Ver a resolução
>
> $0,6 \cdot 0,3 + 0,4 \cdot 0,2 = 0,18 + 0,08 = 26\%$

**7.** Nessa turma, alguém de óculos foi sorteado. Chance de ser mulher?

> [!resposta] Ver a resolução
>
> $\frac{0,18}{0,26} \approx 69\%$

**8.** Três cartas sem devolver. Chance de serem três copas?

> [!resposta] Ver a resolução
>
> $\frac{13}{52} \cdot \frac{12}{51} \cdot \frac{11}{50} = \frac{11}{850} \approx 1,3\%$

**9.** Uma máquina tem três peças, cada uma funcionando com chance 0,9, sem se influenciar. A máquina exige as três. Qual a chance de funcionar?

> [!resposta] Ver a resolução
>
> $0,9^3 = 0,729$

**10.** E se bastar **uma** das três peças?

> [!resposta] Ver a resolução
>
> $1 - 0,1^3 = 0,999$. Repetir peças é a receita dos aviões.

## Difícil

**11.** Uma família tem dois filhos, e **pelo menos um** é menina. Chance de serem duas? (Meio a meio.)

> [!resposta] Ver a resolução
>
> Sobram MM, MH e HM: $\frac{1}{3}$.

**12.** E se disserem que a **mais velha** é menina?

> [!resposta] Ver a resolução
>
> Sobram MM e MH: $\frac{1}{2}$. Pistas parecidas, mundos diferentes.

**13.** Uma doença atinge 1 em 200. O teste acerta 99% dos doentes e 98% dos sadios. Deu positivo. Chance de ter a doença?

> [!resposta] Ver a resolução
>
> Em 20 mil pessoas: 100 doentes, 99 positivos. 19.900 sadios, 398 positivos falsos.
>
> $\frac{99}{99 + 398} \approx 20\%$. Os sadios são tantos que os poucos erros deles vencem.

**14.** Essa pessoa repete o teste, e dá positivo de novo (erros independentes). E agora?

> [!resposta] Ver a resolução
>
> Odds antes: $\frac{99}{398}$. O novo positivo multiplica por $\frac{0,99}{0,02} = 49,5$.
>
> $\frac{99}{398} \cdot 49,5 \approx 12,3$ para 1: cerca de **92%**.

**15.** Há três cartões: um verde dos dois lados, um azul dos dois lados, e um verde e azul. Um cartão ao acaso mostra um lado **verde**. Chance de o outro lado ser verde?

> [!resposta] Ver a resolução
>
> Conte **lados**, não cartões. Há 3 lados verdes: dois no cartão todo verde, um no misto.
>
> $\frac{2}{3}$, e não $\frac{1}{2}$.

## Muito difícil

**16.** Dois lançamentos de moeda. $A$: a primeira é cara. $B$: a segunda é cara. $C$: as duas são iguais. São independentes?

> [!resposta] Ver a resolução
>
> Aos pares: $P(A \cap C) = P(CC) = \frac{1}{4} = \frac{1}{2} \cdot \frac{1}{2}$. Sim, os três pares.
>
> Os três juntos: $P(CC) = \frac{1}{4}$, mas $\left(\frac{1}{2}\right)^3 = \frac{1}{8}$. **Não**.
>
> Aos pares não garante todos: sabendo dois, o terceiro está decidido.

**17.** Uma urna tem 1 bola verde e 1 azul. Tira-se uma, e ela volta com **mais uma** da mesma cor. Mostre que, na segunda retirada, a chance de verde ainda é $\frac{1}{2}$. E se a primeira foi verde?

> [!resposta] Ver a resolução
>
> $\frac{1}{2} \cdot \frac{2}{3} + \frac{1}{2} \cdot \frac{1}{3} = \frac{1}{2}$.
>
> Sabendo que a primeira foi verde: $\frac{2}{3}$.
>
> Quem sai na frente tende a crescer: é a urna de Pólya, um modelo de fama e de modas.

**18.** Em um crime, o culpado tem um tipo de sangue que 1 em 10 mil tem. Um suspeito, achado em um banco com 1 milhão de pessoas, tem esse tipo. O promotor diz: “chance de inocência, 1 em 10 mil”. Onde está o erro?

> [!resposta] Ver a resolução
>
> Ele trocou $P(\text{tipo} \mid \text{inocente})$ por $P(\text{inocente} \mid \text{tipo})$.
>
> No banco há cerca de $\frac{1.000.000}{10.000} = 100$ pessoas com esse tipo.
>
> Sem outra prova, a chance de ser ele é de **1 em 101**, mais ou menos. É a falácia do promotor.

**19.** Um réu é julgado por 3 juízes. Dois acertam com chance $p$; o terceiro joga uma moeda. Vale a maioria. É melhor do que um juiz só?

> [!resposta] Ver a resolução
>
> Os dois bons acertam juntos: $p^2$. Discordam, $2p(1 - p)$, e a moeda resolve metade: $p(1 - p)$.
>
> $p^2 + p - p^2 = p$. **Igualzinho** a um juiz só!
>
> Com três bons, seria $p^2(3 - 2p)$, que é maior que $p$ quando $p > \frac{1}{2}$.

**20.** Um e-mail tem duas pistas, $A$ e $B$, que são independentes **dentro** dos spams e dentro dos bons. $P(A)$ é 0,5 no spam e 0,1 no bom; $P(B)$, 0,6 e 0,2. Há 40% de spam. Chega um com as duas. Chance de spam? As pistas são independentes no total?

> [!resposta] Ver a resolução
>
> Spam: $0,4 \cdot 0,5 \cdot 0,6 = 0,12$. Bom: $0,6 \cdot 0,1 \cdot 0,2 = 0,012$. Chance: $\frac{0,12}{0,132} \approx 91\%$.
>
> No total: $P(A) = 0,26$, $P(B) = 0,36$, produto $0,0936$; mas $P(A \cap B) = 0,132$. **Não**: ver $A$ faz suspeitar de spam, e isso puxa $B$.

## Errou algum? Volte aqui

- **1, 3, 11, 12 e 15:** [Probabilidade condicional](/conceitos/probabilidade-condicional)
- **2, 4, 9, 10 e 16:** [Eventos independentes](/conceitos/eventos-independentes)
- **5:** [Independentes ou exclusivos](/conceitos/independentes-ou-exclusivos)
- **6 e 19:** [Probabilidade total](/conceitos/probabilidade-total)
- **7, 18 e 20:** [Teorema de Bayes](/conceitos/teorema-de-bayes)
- **8 e 17:** [Árvore de probabilidades](/conceitos/arvore-de-probabilidades)
- **13 e 14:** [Teste positivo e falso positivo](/conceitos/teste-positivo-e-falso-positivo)
