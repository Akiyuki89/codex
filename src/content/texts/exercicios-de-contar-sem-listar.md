> [!analogia] O guarda-roupa
>
> Três camisetas e duas calças. Você não precisa vestir tudo para saber quantos visuais tem: para **cada** camiseta, há duas calças, e $3 \cdot 2 = 6$. Ponha mais dois tênis e dobra: 12. Contar sem listar é isso: descobrir quantas escolhas há em cada etapa e multiplicar.

## Um exercício feito do começo ao fim

Um problema que não está na lista: **quantos números ímpares de 3 algarismos diferentes dá para formar com 1, 2, 3, 4, 5 e 6?**

```conta
Comece pela casa mais exigente
\_\ \_\ \_ | desenhe as três casas: cada uma é uma etapa
\text{última: } 3 \text{ opções} | o número é ímpar, então ela só pode ser 1, 3 ou 5
\text{primeira: } 5 \text{ opções} | eram 6 algarismos, e um já foi usado na última
\text{do meio: } 4 \text{ opções} | dois já foram usados
3 \cdot 5 \cdot 4 = 60 | para **cada** escolha de uma etapa há todas as da outra: multiplique
\tfrac{6 \cdot 5 \cdot 4}{2} = 60 | prova real: são 120 números ao todo, metade ímpar, porque 3 dos 6 algarismos são ímpares
```

## Fácil

**1.** Quantos visuais dá para montar com 5 camisetas, 3 calças e 2 tênis?

> [!resposta] Ver a resolução
>
> São três etapas, e a escolha de uma não atrapalha a outra.
>
> Para cada uma das 5 camisetas há 3 calças: $5 \cdot 3 = 15$ pares. Para cada par há 2 tênis:
>
> $$
> 5 \cdot 3 \cdot 2 = 30
> $$

**2.** Um cofre pede 4 algarismos, de 0 a 9, podendo repetir. Quantas senhas?

> [!resposta] Ver a resolução
>
> São 4 casas, e cada uma aceita 10 algarismos, porque pode repetir:
>
> $$
> 10 \cdot 10 \cdot 10 \cdot 10 = 10^4 = 10.000
> $$
>
> Confira de outro jeito: são os números de 0000 a 9999, dez mil.

**3.** Para ir ao trabalho há 3 linhas de ônibus **ou** 2 de metrô. Quantas opções?

> [!resposta] Ver a resolução
>
> Aqui você escolhe **uma coisa ou outra**, e não uma de cada. As opções se somam:
>
> $$
> 3 + 2 = 5
> $$
>
> Se fosse ônibus **e depois** metrô, aí sim seria $3 \cdot 2 = 6$.

**4.** Simplifique $\dfrac{12!}{11!}$.

> [!resposta] Ver a resolução
>
> Abra só o primeiro fator de cima: $12! = 12 \cdot 11 \cdot 10 \cdots 1 = 12 \cdot 11!$.
>
> $$
> \frac{12 \cdot 11!}{11!} = 12
> $$
>
> O $11!$ de cima cancela com o de baixo. Resultado: **12**.

**5.** Qual é o contrário de “todos passaram”?

> [!resposta] Ver a resolução
>
> A frase “todos passaram” fica falsa assim que **uma** pessoa não passa.
>
> Então o contrário é “**pelo menos um** não passou”.
>
> “Ninguém passou” é forte demais: se 9 de 10 passaram, “todos” é falso, e “ninguém” também.
>
> Na contagem isso vira: pelo menos um = total menos nenhum.

## Médio

**6.** Quantas placas há com 3 letras (de 26), 1 algarismo, 1 letra e 2 algarismos?

> [!resposta] Ver a resolução
>
> Conte casa por casa: letra, letra, letra, algarismo, letra, algarismo, algarismo.
>
> São 4 letras, com 26 opções cada, e 3 algarismos, com 10 cada:
>
> $$
> 26^4 \cdot 10^3 = 456.976 \cdot 1000
> $$
>
> $= 456.976.000$ placas.

**7.** Quantos números **pares** de 3 algarismos diferentes há com 1, 2, 3, 4 e 5?

> [!resposta] Ver a resolução
>
> Comece pelo fim, que é a casa exigente: para ser par, termina em 2 ou 4. São **2** opções.
>
> Sobram 4 algarismos para a primeira casa. Depois, 3 para a do meio.
>
> $$
> 2 \cdot 4 \cdot 3 = 24
> $$
>
> Prova real: há $5 \cdot 4 \cdot 3 = 60$ números ao todo, e $\frac{2}{5}$ deles terminam em par: $24$.

**8.** Uma senha tem 4 algarismos. Em quantas há **pelo menos um** 7?

> [!resposta] Ver a resolução
>
> Contar direto é confuso, porque o 7 pode aparecer uma, duas, três ou quatro vezes. Conte o contrário: **nenhum** 7.
>
> Total: $10^4 = 10.000$. Sem 7, cada casa tem 9 opções: $9^4 = 6.561$.
>
> $$
> 10.000 - 6.561 = 3.439
> $$

**9.** Resolva $\dfrac{(n + 1)!}{(n - 1)!} = 30$.

> [!resposta] Ver a resolução
>
> Abra o fatorial maior até aparecer o menor: $(n + 1)! = (n + 1) \cdot n \cdot (n - 1)!$.
>
> O $(n - 1)!$ cancela, e sobra $(n + 1)n = 30$.
>
> São dois números seguidos com produto 30: $5 \cdot 6$. Então $n = 5$.
>
> Pela equação, $n^2 + n - 30 = 0$ também dá $n = -6$, que não serve, porque não há fatorial de negativo.
>
> Prova real: $\frac{6!}{4!} = \frac{720}{24} = 30$.

**10.** De A a B há 3 estradas, e de B a C há 4. De quantos jeitos ir e voltar de A a C sem repetir estrada?

> [!resposta] Ver a resolução
>
> São quatro etapas: A→B, B→C, e na volta C→B e B→A.
>
> **Ida:** 3 estradas e depois 4: $3 \cdot 4 = 12$.
>
> **Volta:** em cada trecho, uma já foi usada. De C a B sobram $4 - 1 = 3$, e de B a A sobram $3 - 1 = 2$: $3 \cdot 2 = 6$.
>
> $$
> 12 \cdot 6 = 72
> $$

## Difícil

**11.** Quantos números pares de 3 algarismos **diferentes** há, usando de 0 a 9?

> [!resposta] Ver a resolução
>
> O zero é complicado: pode terminar o número, mas não começar. Separe em dois casos.
>
> **Termina em 0.** A última está escolhida. A primeira tem 9 opções (1 a 9) e a do meio, 8: $9 \cdot 8 = 72$.
>
> **Termina em 2, 4, 6 ou 8.** São 4 opções para a última. A primeira não pode ser 0 nem repetir a última: 8. A do meio não pode repetir as duas, mas pode ser 0: $10 - 2 = 8$. Total: $4 \cdot 8 \cdot 8 = 256$.
>
> Os casos não se misturam, então some: $72 + 256 =$ **328**.

**12.** Quantos divisores tem $360 = 2^3 \cdot 3^2 \cdot 5$?

> [!resposta] Ver a resolução
>
> Um divisor de $2^3 \cdot 3^2 \cdot 5$ é feito dos mesmos primos, sem passar das quantidades.
>
> Quantos 2 ele leva? 0, 1, 2 ou 3: **4** opções. Quantos 3? 0, 1 ou 2: **3**. Quantos 5? 0 ou 1: **2**.
>
> $$
> 4 \cdot 3 \cdot 2 = 24
> $$
>
> Exemplo: levar um 2, dois 3 e nenhum 5 dá o divisor $2 \cdot 9 = 18$.
>
> Regra: some 1 a cada expoente e multiplique.

**13.** Com quantos zeros termina $100!$?

> [!resposta] Ver a resolução
>
> Zero no fim é fator 10, e $10 = 2 \cdot 5$. Em $100!$ há muitos fatores 2, então quem limita são os 5.
>
> Múltiplos de 5 até 100: $\frac{100}{5} = 20$. Cada um traz pelo menos um 5.
>
> Os múltiplos de 25 trazem dois: $25, 50, 75, 100$. São mais 4.
>
> $$
> 20 + 4 = 24
> $$
>
> O próximo seria o 125, que passa de 100. Então $100!$ termina com **24** zeros.

**14.** Uma bandeira tem 4 faixas, e vizinhas não podem ter a mesma cor. Com 5 cores, quantas são? E quantas usam cores **todas** diferentes?

> [!resposta] Ver a resolução
>
> Pinte de cima para baixo.
>
> A primeira faixa aceita 5 cores. Cada uma das outras aceita qualquer uma menos a da vizinha de cima: 4.
>
> $$
> 5 \cdot 4 \cdot 4 \cdot 4 = 5 \cdot 64 = 320
> $$
>
> **Todas diferentes:** cada faixa perde as cores já usadas: $5 \cdot 4 \cdot 3 \cdot 2 = 120$.
>
> As outras $320 - 120 = 200$ repetem alguma cor em faixas que não se tocam.

**15.** Some todos os números de 3 algarismos diferentes feitos com 1, 2 e 3.

> [!resposta] Ver a resolução
>
> São $3! = 6$ números. Não some um por um: some por **casa**.
>
> Na casa das unidades, cada algarismo aparece em $\frac{6}{3} = 2$ números. A soma dessa casa é $2(1 + 2 + 3) = 12$.
>
> O mesmo acontece nas dezenas e nas centenas. Cada casa tem o seu peso:
>
> $$
> 12 \cdot 1 + 12 \cdot 10 + 12 \cdot 100 = 12 \cdot 111 = 1332
> $$
>
> Prova real: $123 + 132 + 213 + 231 + 312 + 321 = 1332$.

## Muito difícil

**16.** Quantos números de 1 a 9.999 têm algum algarismo **repetido**?

> [!resposta] Ver a resolução
>
> Conte o contrário: os que têm todos os algarismos **diferentes**. A primeira casa não pode ser 0.
>
> 1 casa: $9$. 2 casas: $9 \cdot 9 = 81$ (a segunda pode ser 0, mas não repetir a primeira).
>
> 3 casas: $9 \cdot 9 \cdot 8 = 648$. 4 casas: $9 \cdot 9 \cdot 8 \cdot 7 = 4.536$.
>
> Soma: $9 + 81 + 648 + 4.536 = 5.274$.
>
> De 1 a 9.999 há 9.999 números:
>
> $$
> 9.999 - 5.274 = 4.725
> $$
>
> Quase metade repete algum algarismo.

**17.** Pinte as quatro casas de um tabuleiro $2 \times 2$ com $k$ cores, sem que casas com lado comum tenham a mesma cor. De quantos jeitos?

> [!resposta] Ver a resolução
>
> Chame as casas de $a, b, c, d$, em roda. $a$ e $c$ são opostas, e as duas tocam $b$ e $d$. O número de opções de $b$ e de $d$ depende de $a$ e $c$ serem iguais ou não. Separe.
>
> **$a$ igual a $c$:** $k$ escolhas. $b$ e $d$ só evitam uma cor: $k - 1$ cada. Total: $k(k - 1)^2$.
>
> **$a$ diferente de $c$:** $k(k - 1)$ escolhas. $b$ e $d$ evitam duas: $k - 2$ cada. Total: $k(k - 1)(k - 2)^2$.
>
> Some e ponha $k(k - 1)$ em evidência:
>
> $$
> k(k - 1)\big[(k - 1) + (k - 2)^2\big]
> $$
>
> $$
> = k(k - 1)(k^2 - 3k + 3)
> $$
>
> Com 3 cores: $3 \cdot 2 \cdot (9 - 9 + 3) = 18$. Com 2 cores: $2 \cdot 1 \cdot 1 = 2$, os dois xadrezes.

**18.** Mostre que $1 \cdot 1! + 2 \cdot 2! + 3 \cdot 3! + \cdots + n \cdot n! = (n + 1)! - 1$.

> [!resposta] Ver a resolução
>
> O truque é escrever cada parcela como uma diferença. Como $(k + 1)! = (k + 1) \cdot k! = k \cdot k! + k!$:
>
> $$
> k \cdot k! = (k + 1)! - k!
> $$
>
> Some de 1 até $n$:
>
> $$
> (2! - 1!) + (3! - 2!) + \cdots + \big((n + 1)! - n!\big)
> $$
>
> O $2!$ cancela com $-2!$, o $3!$ com $-3!$, e assim em fila. Sobram o último e o primeiro:
>
> $$
> (n + 1)! - 1! = (n + 1)! - 1
> $$
>
> Prova real com $n = 3$: $1 + 4 + 18 = 23$, e $4! - 1 = 23$.

**19.** Um conjunto tem $n$ elementos. De quantos jeitos se escolhem duas partes $A$ e $B$ dele com $A$ **dentro** de $B$?

> [!resposta] Ver a resolução
>
> Pensar nas partes inteiras é difícil. Pense em **um elemento** de cada vez.
>
> Para $A$ estar dentro de $B$, cada elemento tem três destinos: fora das duas; só em $B$; ou nas duas. Estar em $A$ e fora de $B$ não pode.
>
> Cada elemento escolhe sem depender dos outros:
>
> $$
> 3 \cdot 3 \cdots 3 = 3^n
> $$
>
> Confira com $n = 1$: $(\emptyset, \emptyset)$, $(\emptyset, \{x\})$ e $(\{x\}, \{x\})$. São 3.
>
> Trocar de ponto de vista transformou um problema difícil em uma multiplicação.

**20.** Uma senha tem 8 símbolos entre 62 (letras e algarismos), com **pelo menos um** algarismo e **pelo menos uma** letra maiúscula. Quantas há?

> [!resposta] Ver a resolução
>
> São 10 algarismos, 26 minúsculas e 26 maiúsculas. Conte tudo e tire as ruins.
>
> **Todas:** $62^8$. **Sem algarismo:** sobram 52 símbolos, $52^8$. **Sem maiúscula:** sobram 36, $36^8$.
>
> As que não têm algarismo **nem** maiúscula, $26^8$, estão nas duas listas e foram tiradas duas vezes. Devolva uma vez:
>
> $$
> 62^8 - 52^8 - 36^8 + 26^8
> $$
>
> Em trilhões: $218,3 - 53,5 - 2,8 + 0,2 \approx 162$.
>
> São cerca de $1,62 \cdot 10^{14}$ senhas.

## Errou algum? Volte aqui

- **1:** [O que é análise combinatória](/conceitos/o-que-e-analise-combinatoria)
- **2, 6, 7, 10, 12, 14, 15 e 19:** [Princípio da contagem](/conceitos/principio-da-contagem)
- **3, 11 e 17:** [Somar ou multiplicar](/conceitos/somar-ou-multiplicar)
- **4, 9, 13 e 18:** [Fatorial](/conceitos/fatorial)
- **5, 8, 16 e 20:** [Contar pelo contrário](/conceitos/contar-pelo-contrario)
