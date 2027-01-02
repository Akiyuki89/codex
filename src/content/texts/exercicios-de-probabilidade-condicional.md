> [!analogia] O guarda-chuva na porta
>
> Você acorda e não olhou a janela. Chance de chuva: a de sempre. Aí vê o vizinho entrar com o guarda-chuva **molhado**. Nada mudou no céu, mas mudou o que você sabe, e a chance pula. Probabilidade condicional é a chance depois da pista.

## Um exercício feito do começo ao fim

Um caso que não está na lista: **a caixa 1 tem 3 bolas verdes e 1 azul; a caixa 2 tem 1 verde e 3 azuis. Uma caixa é sorteada, e dela sai uma bola verde. Qual a chance de ser a caixa 1?**

```conta
Da pista de volta à causa
P(1 \cap V) = \tfrac{1}{2} \cdot \tfrac{3}{4} = \tfrac{3}{8} | caminho 1: sortear a caixa 1 **e** sair verde dela; em sequência, multiplique
P(2 \cap V) = \tfrac{1}{2} \cdot \tfrac{1}{4} = \tfrac{1}{8} | caminho 2: a caixa 2 e sair verde dela
P(V) = \tfrac{3}{8} + \tfrac{1}{8} = \tfrac{1}{2} | os dois jeitos de ver uma verde: some
P(1 \mid V) = \frac{3/8}{1/2} | a pista encolheu o mundo para os casos verdes: divida por eles
= \frac{3}{4} | antes da pista era $\frac{1}{2}$; prova real: há 4 verdes ao todo, e 3 estão na caixa 1
```

## Fácil

**1.** Um dado caiu, e disseram que saiu **par**. Chance de ser 6?

> [!resposta] Ver a resolução
>
> A pista jogou fora 1, 3 e 5. Sobraram 2, 4 e 6, com chances iguais, e só um serve.
>
> $$
> P(6 \mid \text{par}) = \frac{1/6}{3/6} = \frac{1}{3}
> $$
>
> Sem a pista era $\frac{1}{6}$.

**2.** Uma moeda e um dado. Chance de cara e 5?

> [!resposta] Ver a resolução
>
> A moeda não sabe do dado: são independentes, e as chances se multiplicam.
>
> $$
> \frac{1}{2} \cdot \frac{1}{6} = \frac{1}{12}
> $$
>
> Confira contando: são $2 \cdot 6 = 12$ resultados, e só (cara, 5) serve.

**3.** Uma urna tem 2 bolas pretas e 3 brancas. Saiu uma preta, sem devolver. Chance de a próxima ser preta?

> [!resposta] Ver a resolução
>
> Saiu uma preta e não voltou. Restam $5 - 1 = 4$ bolas, com $2 - 1 = 1$ preta e 3 brancas.
>
> $$
> \frac{1}{4}
> $$
>
> A primeira retirada mudou a chance da segunda: sem devolver, não há independência.

**4.** $P(A) = 0,5$, $P(B) = 0,2$ e $P(A \cap B) = 0,1$. São independentes?

> [!resposta] Ver a resolução
>
> Independentes quer dizer: $P(A \cap B) = P(A) \cdot P(B)$. Teste:
>
> $$
> 0,5 \cdot 0,2 = 0,1
> $$
>
> É igual ao $P(A \cap B)$ dado: **sim**. Outro jeito de ver: $P(A \mid B) = \frac{0,1}{0,2} = 0,5$, igual a $P(A)$. Saber $B$ não mudou nada.

**5.** Dois eventos nunca acontecem juntos, e os dois são possíveis. São independentes?

> [!resposta] Ver a resolução
>
> Se nunca acontecem juntos, $P(A \cap B) = 0$. Se fossem independentes, seria $P(A) \cdot P(B)$, que é maior que zero, porque os dois são possíveis.
>
> $0$ não é maior que zero: **não** são independentes.
>
> Exemplo: em um dado, sair 1 e sair 2. Se saiu 1, a chance de ter saído 2 caiu de $\frac{1}{6}$ para 0.

## Médio

**6.** Em uma turma, 60% são mulheres, e 30% delas usam óculos. Dos homens, 20%. Que fração da turma usa óculos?

> [!resposta] Ver a resolução
>
> Separe a turma em dois grupos e some as partes de óculos.
>
> Mulheres com óculos: 30% de 60% é $0,3 \cdot 0,6 = 0,18$. Homens com óculos: 20% de 40% é $0,2 \cdot 0,4 = 0,08$.
>
> $$
> 0,18 + 0,08 = 0,26 = 26\%
> $$
>
> Em 100 pessoas: 18 mulheres e 8 homens de óculos.

**7.** Nessa turma, alguém de óculos foi sorteado. Chance de ser mulher?

> [!resposta] Ver a resolução
>
> A pista encolhe o mundo para os 26% de óculos. Dentro deles, as mulheres são 18%:
>
> $$
> P(M \mid O) = \frac{0,18}{0,26} \approx 0,69
> $$
>
> Cerca de **69%**. Em 100 pessoas: 18 dos 26 de óculos. A chance subiu de 60% porque elas usam mais óculos.

**8.** Três cartas sem devolver. Chance de serem três copas?

> [!resposta] Ver a resolução
>
> Uma carta de cada vez, e o baralho encolhe.
>
> Primeira copa: $\frac{13}{52}$. Segunda: sobraram 12 copas em 51. Terceira: 11 em 50.
>
> $$
> \frac{13}{52} \cdot \frac{12}{51} \cdot \frac{11}{50} = \frac{1}{4} \cdot \frac{4}{17} \cdot \frac{11}{50} = \frac{11}{850}
> $$
>
> O 4 cancelou com o 4. Dá cerca de $1,3\%$.

**9.** Uma máquina tem três peças, cada uma funcionando com chance 0,9, sem se influenciar. A máquina exige as três. Qual a chance de funcionar?

> [!resposta] Ver a resolução
>
> As três têm de funcionar, e uma não influencia a outra: multiplique.
>
> $$
> 0,9 \cdot 0,9 \cdot 0,9 = 0,81 \cdot 0,9 = 0,729
> $$
>
> Três peças boas em fila dão uma máquina pior que cada uma delas.

**10.** E se bastar **uma** das três peças?

> [!resposta] Ver a resolução
>
> Agora a máquina só para se as **três** falharem. Cada uma falha com chance $1 - 0,9 = 0,1$:
>
> $$
> 0,1 \cdot 0,1 \cdot 0,1 = 0,001
> $$
>
> Funciona com chance $1 - 0,001 = 0,999$. Repetir peças é a receita dos aviões.

## Difícil

**11.** Uma família tem dois filhos, e **pelo menos um** é menina. Chance de serem duas? (Meio a meio.)

> [!resposta] Ver a resolução
>
> Liste por ordem de idade: MM, MH, HM e HH, cada um com $\frac{1}{4}$.
>
> A pista “pelo menos uma menina” elimina só HH. Sobram três casos iguais, e um é MM:
>
> $$
> \frac{1}{3}
> $$

**12.** E se disserem que a **mais velha** é menina?

> [!resposta] Ver a resolução
>
> A pista agora fala de uma pessoa certa, a mais velha. Ela elimina HM e HH.
>
> Sobram MM e MH, com chances iguais: $\frac{1}{2}$.
>
> Na questão anterior, a pista deixava três casos. Pistas parecidas, mundos diferentes.

**13.** Uma doença atinge 1 em 200. O teste acerta 99% dos doentes e 98% dos sadios. Deu positivo. Chance de ter a doença?

> [!resposta] Ver a resolução
>
> Imagine 20 mil pessoas.
>
> **Doentes:** $\frac{20.000}{200} = 100$. O teste acerta 99%: 99 positivos.
>
> **Sadios:** 19.900. O teste erra 2%: $0,02 \cdot 19.900 = 398$ positivos falsos.
>
> Entre os positivos, $99 + 398 = 497$, só 99 têm a doença:
>
> $$
> \frac{99}{497} \approx 20\%
> $$
>
> Os sadios são tantos que os poucos erros deles vencem. Antes do teste era $0,5\%$: a chance subiu 40 vezes, e mesmo assim é baixa.

**14.** Essa pessoa repete o teste, e dá positivo de novo (erros independentes). E agora?

> [!resposta] Ver a resolução
>
> Continue com os positivos do primeiro teste: 99 doentes e 398 sadios. Aplique o teste neles de novo.
>
> Doentes positivos: $0,99 \cdot 99 \approx 98$. Sadios positivos: $0,02 \cdot 398 \approx 8$.
>
> $$
> \frac{98}{98 + 8} \approx 92\%
> $$
>
> **Pelas odds:** antes, $\frac{99}{398} \approx 0,249$. O novo positivo multiplica por $\frac{0,99}{0,02} = 49,5$, e dá $12,3$ para 1, o que é $\frac{12,3}{13,3} \approx 92\%$.

**15.** Há três cartões: um verde dos dois lados, um azul dos dois lados, e um verde e azul. Um cartão ao acaso mostra um lado **verde**. Chance de o outro lado ser verde?

> [!resposta] Ver a resolução
>
> O que se vê é um **lado**, e há 6 lados, todos com a mesma chance de ficar para cima.
>
> Três são verdes: os dois do cartão todo verde e um do misto. A pista diz que você está vendo um desses três.
>
> Em dois deles, o outro lado é verde. Em um, é azul:
>
> $$
> \frac{2}{3}
> $$
>
> Dizer $\frac{1}{2}$ é contar cartões. Mas o todo verde tem o dobro de chance de mostrar verde.

## Muito difícil

**16.** Dois lançamentos de moeda. $A$: a primeira é cara. $B$: a segunda é cara. $C$: as duas são iguais. São independentes?

> [!resposta] Ver a resolução
>
> Os resultados são CC, CK, KC e KK, com $\frac{1}{4}$ cada. $P(A) = P(B) = P(C) = \frac{1}{2}$ ($C$ é CC ou KK).
>
> **Aos pares.** $A$ e $B$: só CC, $\frac{1}{4} = \frac{1}{2} \cdot \frac{1}{2}$. $A$ e $C$: só CC, $\frac{1}{4}$. $B$ e $C$: só CC, $\frac{1}{4}$. Os três pares são independentes.
>
> **Os três juntos.** Também é só CC: $\frac{1}{4}$. Para serem independentes, deveria ser $\frac{1}{2} \cdot \frac{1}{2} \cdot \frac{1}{2} = \frac{1}{8}$. **Não** são.
>
> O motivo: sabendo dois, o terceiro está decidido. Se a primeira é cara e a segunda é cara, elas são iguais com certeza.

**17.** Uma urna tem 1 bola verde e 1 azul. Tira-se uma, e ela volta com **mais uma** da mesma cor. Mostre que, na segunda retirada, a chance de verde ainda é $\frac{1}{2}$. E se a primeira foi verde?

> [!resposta] Ver a resolução
>
> Separe pela primeira bola.
>
> **Saiu verde** ($\frac{1}{2}$): a urna fica com 2 verdes e 1 azul, e a próxima é verde com $\frac{2}{3}$.
>
> **Saiu azul** ($\frac{1}{2}$): fica com 1 verde e 2 azuis, e a próxima é verde com $\frac{1}{3}$.
>
> $$
> \frac{1}{2} \cdot \frac{2}{3} + \frac{1}{2} \cdot \frac{1}{3} = \frac{1}{3} + \frac{1}{6} = \frac{1}{2}
> $$
>
> Sem saber da primeira, nada mudou. Sabendo que foi verde, é $\frac{2}{3}$.
>
> Quem sai na frente tende a crescer: é a urna de Pólya, um modelo de fama e de modas.

**18.** Em um crime, o culpado tem um tipo de sangue que 1 em 10 mil tem. Um suspeito, achado em um banco com 1 milhão de pessoas, tem esse tipo. O promotor diz: “chance de inocência, 1 em 10 mil”. Onde está o erro?

> [!resposta] Ver a resolução
>
> O promotor leu “chance de um inocente ter o tipo”, $P(\text{tipo} \mid \text{inocente}) = \frac{1}{10.000}$, como se fosse “chance de quem tem o tipo ser inocente”, $P(\text{inocente} \mid \text{tipo})$. São perguntas trocadas.
>
> Faça a conta no banco de dados. Inocentes com o tipo: $\frac{1.000.000}{10.000} = 100$, mais ou menos.
>
> Suponha que o culpado esteja ali. São cerca de 101 pessoas com o tipo, e uma é culpada.
>
> $$
> P(\text{culpado} \mid \text{tipo}) \approx \frac{1}{101}
> $$
>
> Sem outra prova, a chance de inocência é de uns 99%, e não de 1 em 10 mil. É a falácia do promotor.

**19.** Um réu é julgado por 3 juízes. Dois acertam com chance $p$; o terceiro joga uma moeda. Vale a maioria. É melhor do que um juiz só?

> [!resposta] Ver a resolução
>
> Chame de bons os dois primeiros. A maioria acerta em dois casos.
>
> **Os dois bons acertam:** $p \cdot p = p^2$. A moeda nem importa.
>
> **Um acerta e o outro erra:** $p(1 - p) + (1 - p)p = 2p(1 - p)$. Quem decide é a moeda, que acerta metade: $p(1 - p)$.
>
> $$
> p^2 + p(1 - p) = p^2 + p - p^2 = p
> $$
>
> **Igual** a um juiz só! Juntar uma moeda ao grupo anulou a vantagem do segundo bom.
>
> Com três bons: $p^3 + 3p^2(1 - p) = p^2(3 - 2p)$. Com $p = 0,8$: $0,64 \cdot 1,4 = 0,896$, melhor que $0,8$.

**20.** Um e-mail tem duas pistas, $A$ e $B$, que são independentes **dentro** dos spams e dentro dos bons. $P(A)$ é 0,5 no spam e 0,1 no bom; $P(B)$, 0,6 e 0,2. Há 40% de spam. Chega um com as duas. Chance de spam? As pistas são independentes no total?

> [!resposta] Ver a resolução
>
> **Spam com as duas pistas:** $0,4$ de ser spam, vezes $0,5$ e $0,6$, que são independentes dentro dos spams: $0,12$.
>
> **Bom com as duas:** $0,6 \cdot 0,1 \cdot 0,2 = 0,012$.
>
> $$
> \frac{0,12}{0,12 + 0,012} = \frac{0,12}{0,132} \approx 91\%
> $$
>
> Duas pistas fracas, juntas, levaram de 40% a 91%.
>
> **No total.** $P(A) = 0,4 \cdot 0,5 + 0,6 \cdot 0,1 = 0,26$. $P(B) = 0,4 \cdot 0,6 + 0,6 \cdot 0,2 = 0,36$. O produto é $0,0936$, e $P(A \cap B) = 0,132$. **Não** são independentes.
>
> O motivo: ver $A$ faz suspeitar de spam, e no spam $B$ é mais comum.

## Errou algum? Volte aqui

- **1, 3, 11, 12 e 15:** [Probabilidade condicional](/conceitos/probabilidade-condicional)
- **2, 4, 9, 10 e 16:** [Eventos independentes](/conceitos/eventos-independentes)
- **5:** [Independentes ou exclusivos](/conceitos/independentes-ou-exclusivos)
- **6 e 19:** [Probabilidade total](/conceitos/probabilidade-total)
- **7, 18 e 20:** [Teorema de Bayes](/conceitos/teorema-de-bayes)
- **8 e 17:** [Árvore de probabilidades](/conceitos/arvore-de-probabilidades)
- **13 e 14:** [Teste positivo e falso positivo](/conceitos/teste-positivo-e-falso-positivo)
