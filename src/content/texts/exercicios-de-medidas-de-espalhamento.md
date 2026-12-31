> [!analogia] O rio de um metro
>
> “A profundidade **média** é 1 metro.” O estatístico atravessou e se afogou: havia um buraco de 4. A média conta onde está o centro; o desvio conta se você precisa de colete. Dado sem medida de espalhamento é rio sem aviso.

## Fácil

**1.** Qual a amplitude de 3, 8, 12, 5?

> [!resposta] Ver a resolução
>
> $12 - 3 = 9$

**2.** Ache a variância (dividindo por $n$) de 2, 4, 6.

> [!resposta] Ver a resolução
>
> Média 4: $\frac{4 + 0 + 4}{3} = \frac{8}{3}$

**3.** A variância é 49. E o desvio padrão?

> [!resposta] Ver a resolução
>
> **7**

**4.** Todos os números de uma lista ganham mais 10. O desvio muda?

> [!resposta] Ver a resolução
>
> **Não**.

**5.** Que fração dos dados fica entre $Q_1$ e $Q_3$?

> [!resposta] Ver a resolução
>
> **Metade**.

## Médio

**6.** Ache o desvio padrão amostral de 1, 3, 5, 7.

> [!resposta] Ver a resolução
>
> Média 4: desvios ao quadrado $9 + 1 + 1 + 9 = 20$.
>
> $\frac{20}{3} \approx 6,67$; desvio $\approx 2,58$.

**7.** Todos os números são multiplicados por $-2$. O desvio era 3. E agora?

> [!resposta] Ver a resolução
>
> $|-2| \cdot 3 = 6$. Desvio nunca é negativo.

**8.** Um elefante pesa em média 5.000 kg, com desvio 500. Um gato, 4 kg, com desvio 0,8. Quem varia mais, em proporção?

> [!resposta] Ver a resolução
>
> Elefante: 10%. Gato: **20%**.

**9.** Ache os quartis de 1, 3, 4, 6, 7, 8, 10.

> [!resposta] Ver a resolução
>
> Mediana 6. Metade de baixo (1, 3, 4): **3**. De cima (7, 8, 10): **8**.

**10.** Nessa lista, 17 seria atípico pela regra de $1,5 \cdot IQR$?

> [!resposta] Ver a resolução
>
> $IQR = 5$; cerca de cima: $8 + 7,5 = 15,5$. **Sim**.

## Difícil

**11.** Dados com média 20 e soma dos quadrados 4.100, em 10 números. Ache a variância (com $n$).

> [!resposta] Ver a resolução
>
> $\frac{4100}{10} - 20^2 = 10$: a média dos quadrados menos o quadrado da média.

**12.** Dois grupos do mesmo tamanho têm média 10 e 20, os dois com desvio 3. Ache o desvio do conjunto todo.

> [!resposta] Ver a resolução
>
> Média 15. Variância: a de dentro, 9, mais a **entre** os grupos, 25.
>
> $\sqrt{34} \approx 5,8$

**13.** Uma lista tem um número só diferente: nove zeros e um 10. Ache a média, o desvio (com $n$) e o $z$ do 10.

> [!resposta] Ver a resolução
>
> Média 1; variância $\frac{9 \cdot 1 + 81}{10} = 9$; desvio 3.
>
> $z = \frac{10 - 1}{3} = 3$.
>
> Em 10 dados, é o **maior** $z$ possível: $\sqrt{n - 1}$. O valor estranho engorda o desvio e se esconde nele.

**14.** $Q_1 = 15$, $Q_2 = 30$, $Q_3 = 38$. Para que lado é a cauda? Compare com média 27.

> [!resposta] Ver a resolução
>
> A parte de baixo é mais longa (15 contra 8): cauda para a **esquerda**.
>
> Média abaixo da mediana confirma.

**15.** Ache a assimetria de 0, 0, 0, 4 (média dos $z^3$).

> [!resposta] Ver a resolução
>
> Média 1, variância $\frac{1 + 1 + 1 + 9}{4} = 3$.
>
> $\frac{-1 - 1 - 1 + 27}{4} = 6$, dividido por $3^{1,5} \approx 5,2$: cerca de **1,15**.
>
> Positiva: cauda à direita.

## Muito difícil

**16.** Mostre que a variância é metade da média dos **quadrados das diferenças** entre dois dados sorteados.

> [!resposta] Ver a resolução
>
> $E(X - Y)^2 = \text{Var}(X - Y) = 2\sigma^2$, porque a média da diferença é 0.
>
> $\sigma^2 = \frac{1}{2}E(X - Y)^2$.
>
> Dá para falar de espalhamento sem falar de centro.

**17.** Os dados chegam um a um. A média está em $m$ depois de $n$ dados, e a soma dos quadrados dos desvios em $S$. Chega $x$. Como atualizar as duas?

> [!resposta] Ver a resolução
>
> $m' = m + \frac{x - m}{n + 1}$.
>
> $S' = S + (x - m)(x - m')$.
>
> Não precisa guardar nada além de três números. É o método de Welford, que os computadores usam.

**18.** Para descobrir atípicos, troque o desvio pelo **MAD**: a mediana das distâncias à mediana. Compare os dois em 10, 11, 12, 13, 14 e em 10, 11, 12, 13, 1000.

> [!resposta] Ver a resolução
>
> Primeira: mediana 12, distâncias 2, 1, 0, 1, 2, MAD **1**; desvio $\approx 1,6$.
>
> Segunda: distâncias 2, 1, 0, 1, 988, MAD **1**; desvio $\approx 442$.
>
> Metade dos dados precisa enlouquecer para o MAD enlouquecer. Para o desvio, basta um.

**19.** Uma máquina dá peças com desvio 0,1 mm, e o cliente aceita $\pm 0,3$ mm. Quantas em um milhão saem fora? E se o desvio cair pela **metade**?

> [!resposta] Ver a resolução
>
> 3 desvios de cada lado: cerca de 0,27%, ou **2.700**.
>
> 6 desvios: **0,002**.
>
> Cortar o desvio pela metade dividiu os defeitos por um milhão. É o “seis sigma” das fábricas.

**20.** Mostre que, em qualquer lista de $n$ dados, nenhum $z$ passa de $\sqrt{n - 1}$ (desvio com $n$).

> [!resposta] Ver a resolução
>
> Seja $d$ o desvio do maior. Os outros $n - 1$ desvios somam $-d$, e a soma dos quadrados deles é pelo menos $\frac{d^2}{n - 1}$ (todos iguais).
>
> $n\sigma^2 \ge d^2 + \frac{d^2}{n - 1} = \frac{nd^2}{n - 1}$.
>
> $\frac{d^2}{\sigma^2} \le n - 1$.
>
> Com 10 dados, a regra “$z > 3$ é atípico” **nunca** apita.

## Errou algum? Volte aqui

- **1:** [Amplitude e desvio médio](/conceitos/amplitude-e-desvio-medio)
- **2, 11, 16 e 17:** [Variância](/conceitos/variancia)
- **3, 6 e 19:** [Desvio padrão](/conceitos/desvio-padrao)
- **4, 7 e 12:** [Propriedades da média e do desvio](/conceitos/propriedades-da-media-e-do-desvio)
- **5 e 9:** [Quartis e percentis](/conceitos/quartis-e-percentis)
- **8:** [Coeficiente de variação](/conceitos/coeficiente-de-variacao)
- **10, 13, 18 e 20:** [Valores atípicos](/conceitos/valores-atipicos)
- **14 e 15:** [Assimetria e curtose](/conceitos/assimetria-e-curtose)
