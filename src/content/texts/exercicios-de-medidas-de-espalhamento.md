> [!analogia] O rio de um metro
>
> “A profundidade **média** é 1 metro.” O estatístico atravessou e se afogou: havia um buraco de 4. A média conta onde está o centro; o desvio conta se você precisa de colete. Dado sem medida de espalhamento é rio sem aviso.

## Um exercício feito do começo ao fim

Uma lista que não está nos exercícios: **ache o desvio padrão amostral de 6, 8, 11, 15.**

```conta
Do centro até o desvio, sem pular nada
\bar{x} = \frac{6 + 8 + 11 + 15}{4} = 10 | o centro: as distâncias são medidas a partir dele
-4,\ -2,\ 1,\ 5 | cada número menos 10; somam zero, e por isso não dá para tirar a média delas
16,\ 4,\ 1,\ 25 | os quadrados: nenhum é negativo, e os longes pesam mais
16 + 4 + 1 + 25 = 46 | some
s^2 = \frac{46}{4 - 1} \approx 15,3 | é amostra: divida por $n - 1$
s = \sqrt{15,3} \approx 3,9 | a raiz volta para a unidade dos dados
```

## Fácil

**1.** Qual a amplitude de 3, 8, 12, 5?

> [!resposta] Ver a resolução
>
> Ache o maior e o menor, sem se prender à ordem da lista: 12 e 3.
>
> $$
> 12 - 3 = 9
> $$

**2.** Ache a variância (dividindo por $n$) de 2, 4, 6.

> [!resposta] Ver a resolução
>
> **Média:** $\frac{2 + 4 + 6}{3} = 4$.
>
> **Distâncias:** $-2, 0, 2$. **Quadrados:** $4, 0, 4$.
>
> $$
> \frac{4 + 0 + 4}{3} = \frac{8}{3} \approx 2,67
> $$

**3.** A variância é 49. E o desvio padrão?

> [!resposta] Ver a resolução
>
> O desvio é a raiz da variância:
>
> $$
> \sqrt{49} = 7
> $$
>
> A variância está em unidades ao quadrado. A raiz volta à unidade dos dados.

**4.** Todos os números de uma lista ganham mais 10. O desvio muda?

> [!resposta] Ver a resolução
>
> **Não.** A média também sobe 10, e cada distância até ela fica igual.
>
> Exemplo: 2, 4, 6 tem distâncias $-2, 0, 2$. Com 12, 14, 16, a média é 14, e as distâncias são as mesmas.

**5.** Que fração dos dados fica entre $Q_1$ e $Q_3$?

> [!resposta] Ver a resolução
>
> $Q_1$ deixa 25% abaixo, e $Q_3$ deixa 75%. Entre os dois:
>
> $$
> 75\% - 25\% = 50\%
> $$
>
> **Metade** dos dados: a metade do meio.

## Médio

**6.** Ache o desvio padrão amostral de 1, 3, 5, 7.

> [!resposta] Ver a resolução
>
> **Média:** $\frac{1 + 3 + 5 + 7}{4} = 4$.
>
> **Distâncias ao quadrado:** $(-3)^2 = 9$, $(-1)^2 = 1$, $1^2 = 1$ e $3^2 = 9$. Soma 20.
>
> **Amostral:** divida por $4 - 1 = 3$.
>
> $$
> s = \sqrt{\frac{20}{3}} = \sqrt{6,67} \approx 2,58
> $$

**7.** Todos os números são multiplicados por $-2$. O desvio era 3. E agora?

> [!resposta] Ver a resolução
>
> Multiplicar por $-2$ vira a lista do avesso e dobra todas as distâncias. Distância não tem sinal:
>
> $$
> \lvert -2 \rvert \cdot 3 = 6
> $$
>
> Desvio nunca é negativo.

**8.** Um elefante pesa em média 5.000 kg, com desvio 500. Um gato, 4 kg, com desvio 0,8. Quem varia mais, em proporção?

> [!resposta] Ver a resolução
>
> Para comparar escalas diferentes, divida o desvio pela média:
>
> Elefante: $\frac{500}{5000} = 10\%$. Gato: $\frac{0,8}{4} = 20\%$.
>
> **O gato** varia mais em proporção, embora 500 kg seja muito mais que 0,8 kg. Isso se chama coeficiente de variação.

**9.** Ache os quartis de 1, 3, 4, 6, 7, 8, 10.

> [!resposta] Ver a resolução
>
> São 7 números em ordem. A mediana é o 4º: **6**.
>
> **De baixo:** 1, 3, 4. O do meio é $Q_1 = 3$.
>
> **De cima:** 7, 8, 10. O do meio é $Q_3 = 8$.
>
> A mediana fica de fora das duas metades. Há programas que usam outra regra e dão valores um pouco diferentes.

**10.** Nessa lista, 17 seria atípico pela regra de $1,5 \cdot IQR$?

> [!resposta] Ver a resolução
>
> $IQR = Q_3 - Q_1 = 8 - 3 = 5$.
>
> A cerca fica uma caixa e meia acima de $Q_3$:
>
> $$
> 8 + 1,5 \cdot 5 = 15,5
> $$
>
> $17 > 15,5$: **sim**, seria atípico.

## Difícil

**11.** Dados com média 20 e soma dos quadrados 4.100, em 10 números. Ache a variância (com $n$).

> [!resposta] Ver a resolução
>
> Use o atalho: média dos quadrados menos quadrado da média.
>
> $$
> \frac{4100}{10} - 20^2 = 410 - 400 = 10
> $$
>
> Desvio $\sqrt{10} \approx 3,2$. Não foi preciso conhecer os dez números.

**12.** Dois grupos do mesmo tamanho têm média 10 e 20, os dois com desvio 3. Ache o desvio do conjunto todo.

> [!resposta] Ver a resolução
>
> **Média geral:** grupos iguais, então $\frac{10 + 20}{2} = 15$.
>
> A variância total tem duas partes.
>
> **Dentro:** cada grupo tem $3^2 = 9$. Média: 9.
>
> **Entre:** as médias dos grupos estão a 5 da geral, e $5^2 = 25$.
>
> $$
> \sqrt{9 + 25} = \sqrt{34} \approx 5,8
> $$
>
> Quase tudo vem da diferença entre os grupos, e não de dentro deles.

**13.** Uma lista tem um número só diferente: nove zeros e um 10. Ache a média, o desvio (com $n$) e o $z$ do 10.

> [!resposta] Ver a resolução
>
> **Média:** $\frac{10}{10} = 1$.
>
> **Variância:** nove zeros a distância 1 e um 10 a distância 9:
>
> $$
> \frac{9 \cdot 1^2 + 9^2}{10} = \frac{90}{10} = 9
> $$
>
> **Desvio:** 3. **Escore do 10:** $\frac{10 - 1}{3} = 3$.
>
> Ele é totalmente fora do comum, e o $z$ dá só 3. Em 10 dados, esse é o **maior** possível, $\sqrt{10 - 1}$.
>
> O valor estranho engorda o desvio, e se esconde atrás dele. O exercício 20 mostra por quê.

**14.** $Q_1 = 15$, $Q_2 = 30$, $Q_3 = 38$. Para que lado é a cauda? Compare com média 27.

> [!resposta] Ver a resolução
>
> Compare as duas metades da caixa.
>
> De $Q_1$ a $Q_2$: $30 - 15 = 15$. De $Q_2$ a $Q_3$: $38 - 30 = 8$.
>
> A parte de baixo é mais longa: os valores baixos se espalham mais. Cauda para a **esquerda**.
>
> A média, 27, está abaixo da mediana, 30: os valores baixos a puxaram. Confirma.

**15.** Ache a assimetria de 0, 0, 0, 4 (média dos $z^3$).

> [!resposta] Ver a resolução
>
> **Média:** $\frac{4}{4} = 1$. Distâncias: $-1, -1, -1, 3$.
>
> **Variância:** $\frac{1 + 1 + 1 + 9}{4} = 3$. Desvio $\sqrt{3}$.
>
> **Cubos das distâncias:** $-1, -1, -1, 27$. O cubo guarda o sinal. Média: $\frac{24}{4} = 6$.
>
> **Padronize:** cada $z$ é distância sobre $\sqrt{3}$, então divida por $\left(\sqrt{3}\right)^3 \approx 5,2$:
>
> $$
> \frac{6}{5,2} \approx 1,15
> $$
>
> Positiva: cauda à direita, puxada pelo 4.

## Muito difícil

**16.** Mostre que a variância é metade da média dos **quadrados das diferenças** entre dois dados sorteados.

> [!resposta] Ver a resolução
>
> Sorteie dois dados, $X$ e $Y$, independentes. Cada um tem média $\mu$ e variância $\sigma^2$.
>
> **A diferença** tem média $\mu - \mu = 0$. Então a média do quadrado dela é a própria variância dela:
>
> $$
> E(X - Y)^2 = \text{Var}(X - Y) = \sigma^2 + \sigma^2 = 2\sigma^2
> $$
>
> Divida por 2: $\sigma^2 = \frac{1}{2}E(X - Y)^2$.
>
> **Confira com 2 e 6.** Variância com $n$: média 4, $\frac{4 + 4}{2} = 4$. Pares sorteados: (2,2), (2,6), (6,2), (6,6), com quadrados $0, 16, 16, 0$: média 8, e metade é 4.
>
> Dá para falar de espalhamento sem falar de centro.

**17.** Os dados chegam um a um. A média está em $m$ depois de $n$ dados, e a soma dos quadrados dos desvios em $S$. Chega $x$. Como atualizar as duas?

> [!resposta] Ver a resolução
>
> **A média.** A soma antiga era $nm$. A nova é $nm + x$, com $n + 1$ dados. Escreva $nm + x = (n + 1)m + (x - m)$ e divida:
>
> $$
> m' = m + \frac{x - m}{n + 1}
> $$
>
> A média anda uma fração do espanto, e a fração encolhe com o tempo.
>
> **A soma dos quadrados.** Mudar o centro de $m$ para $m'$ acrescenta $n(m' - m)^2$ aos dados antigos, e o novo entra com $(x - m')^2$. Juntando e usando que $n(m' - m) = x - m'$:
>
> $$
> S' = S + (x - m)(x - m')
> $$
>
> **Confira com 2 e 4, e chega 9.** Antes: $n = 2$, $m = 3$, $S = 2$. Depois: $m' = 3 + \frac{6}{3} = 5$ e $S' = 2 + 6 \cdot 4 = 26$. Direto: $(-3)^2 + (-1)^2 + 4^2 = 26$.
>
> Bastam três números guardados: $n$, $m$ e $S$. É o método de Welford.

**18.** Para descobrir atípicos, troque o desvio pelo **MAD**: a mediana das distâncias à mediana. Compare os dois em 10, 11, 12, 13, 14 e em 10, 11, 12, 13, 1000.

> [!resposta] Ver a resolução
>
> **Primeira lista.** Mediana 12. Distâncias: 2, 1, 0, 1, 2. Em ordem: 0, 1, **1**, 2, 2. MAD = 1.
>
> Desvio: quadrados $4 + 1 + 0 + 1 + 4 = 10$, e $\sqrt{\frac{10}{4}} \approx 1,6$.
>
> **Segunda lista.** Mediana ainda 12. Distâncias: 2, 1, 0, 1, 988. Em ordem: 0, 1, **1**, 2, 988. MAD = **1**.
>
> Desvio: a média pulou para $209,2$, e o desvio, para cerca de **442**.
>
> Um dado enlouqueceu, e o desvio foi junto. O MAD nem viu, porque só olha quem está no meio.
>
> Para enganar o MAD, é preciso estragar metade dos dados.

**19.** Uma máquina dá peças com desvio 0,1 mm, e o cliente aceita $\pm 0,3$ mm. Quantas em um milhão saem fora? E se o desvio cair pela **metade**?

> [!resposta] Ver a resolução
>
> Meça a folga em desvios.
>
> **Hoje:** $\frac{0,3}{0,1} = 3$ desvios para cada lado. Fora de 3 desvios, na normal, ficam $0,27\%$:
>
> $$
> 0,0027 \cdot 1.000.000 = 2700
> $$
>
> **Com desvio 0,05:** $\frac{0,3}{0,05} = 6$ desvios. Fora deles ficam cerca de $2 \cdot 10^{-9}$: em um milhão, **0,002** peça. Uma a cada 500 milhões.
>
> O desvio caiu pela metade, e os defeitos foram divididos por mais de um milhão. A cauda da normal cai depressa demais. É o “seis sigma” das fábricas.

**20.** Mostre que, em qualquer lista de $n$ dados, nenhum $z$ passa de $\sqrt{n - 1}$ (desvio com $n$).

> [!resposta] Ver a resolução
>
> Seja $d$ a distância do dado mais longe até a média.
>
> **Os outros.** Todas as distâncias somam zero, então as outras $n - 1$ somam $-d$.
>
> **O mínimo dos quadrados deles.** Com a soma fixa, os quadrados somam o menos possível quando todas são iguais, $-\frac{d}{n - 1}$ cada:
>
> $$
> (n - 1) \cdot \frac{d^2}{(n - 1)^2} = \frac{d^2}{n - 1}
> $$
>
> **Junte.** A soma de todos os quadrados é $n\sigma^2$:
>
> $$
> n\sigma^2 \ge d^2 + \frac{d^2}{n - 1} = \frac{n\,d^2}{n - 1}
> $$
>
> Corte o $n$: $\frac{d^2}{\sigma^2} \le n - 1$. A raiz dá $\lvert z \rvert \le \sqrt{n - 1}$.
>
> Com 10 dados, o máximo é 3. A regra “$z > 3$ é atípico” **nunca** apita.

## Errou algum? Volte aqui

- **1:** [Amplitude e desvio médio](/conceitos/amplitude-e-desvio-medio)
- **2, 11, 16 e 17:** [Variância](/conceitos/variancia)
- **3, 6 e 19:** [Desvio padrão](/conceitos/desvio-padrao)
- **4, 7 e 12:** [Propriedades da média e do desvio](/conceitos/propriedades-da-media-e-do-desvio)
- **5 e 9:** [Quartis e percentis](/conceitos/quartis-e-percentis)
- **8:** [Coeficiente de variação](/conceitos/coeficiente-de-variacao)
- **10, 13, 18 e 20:** [Valores atípicos](/conceitos/valores-atipicos)
- **14 e 15:** [Assimetria e curtose](/conceitos/assimetria-e-curtose)
