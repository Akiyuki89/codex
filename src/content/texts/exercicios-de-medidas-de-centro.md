> [!analogia] O bilionário no bar
>
> Dez amigos em um bar, cada um ganha uns 3 mil. Entra um **bilionário**. A renda média do bar vai a dezenas de milhões, e ninguém ficou mais rico. A mediana nem piscou. Quando alguém disser “em média”, pergunte quem entrou no bar.

## Fácil

**1.** Ache a média de 4, 8 e 9.

> [!resposta] Ver a resolução
>
> $\frac{21}{3} = 7$

**2.** Ache a mediana de 9, 2, 5.

> [!resposta] Ver a resolução
>
> Em ordem: 2, **5**, 9.

**3.** Ache a moda de 3, 5, 5, 7, 5, 3.

> [!resposta] Ver a resolução
>
> **5**, que aparece três vezes.

**4.** Ache a mediana de 1, 4, 6, 20.

> [!resposta] Ver a resolução
>
> $\frac{4 + 6}{2} = 5$

**5.** A média de 6 números é 8. Quanto eles somam?

> [!resposta] Ver a resolução
>
> $6 \cdot 8 = 48$

## Médio

**6.** Uma prova vale peso 2, e um trabalho, peso 3. Notas 5 e 9. Média?

> [!resposta] Ver a resolução
>
> $\frac{2 \cdot 5 + 3 \cdot 9}{5} = \frac{37}{5} = 7,4$

**7.** Um investimento rende 21% em um ano e perde 10% no outro. Qual o rendimento médio por ano?

> [!resposta] Ver a resolução
>
> $\sqrt{1,21 \cdot 0,9} = \sqrt{1,089} \approx 1,0436$: **4,4%**, e não 5,5%.

**8.** Fui a 60 km/h e voltei a 90 pelo mesmo caminho. Velocidade média?

> [!resposta] Ver a resolução
>
> Harmônica: $\frac{2}{\frac{1}{60} + \frac{1}{90}} = 72$ km/h, porque passei **mais tempo** devagar.

**9.** A média de 9 notas é 6. Que décima nota leva a média a 6,3?

> [!resposta] Ver a resolução
>
> Soma nova: 63. Soma antiga: 54. Nota **9**.

**10.** Salários: 2, 2, 3, 3, 3, 4, 40 (em mil). Compare média e mediana.

> [!resposta] Ver a resolução
>
> Média: $\frac{57}{7} \approx 8,1$. Mediana: **3**.
>
> Seis das sete pessoas ganham menos que a “média”.

## Difícil

**11.** A média de uma turma de 20 é 7. Entram 5 alunos, com média 5. Qual a nova média?

> [!resposta] Ver a resolução
>
> $\frac{140 + 25}{25} = 6,6$

**12.** Cinco números inteiros têm média 6, mediana 5 e moda única 4. Dê um exemplo.

> [!resposta] Ver a resolução
>
> Soma 30. A moda 4 aparece duas vezes: 4, 4, 5, $a$, $b$, com $a + b = 17$.
>
> Por exemplo, **4, 4, 5, 8, 9**.

**13.** Um fundo compra R\$ 600 de uma ação por mês, com preços 10, 20 e 30. Qual o preço médio pago por ação?

> [!resposta] Ver a resolução
>
> Ações: $60 + 30 + 20 = 110$. Gasto: 1.800.
>
> $\frac{1800}{110} \approx 16,36$: a média **harmônica**. É menor que 20, porque se compra mais quando está barato.

**14.** Que número $c$ faz a soma das **distâncias** a 1, 2 e 9 ser a menor? E a soma dos quadrados?

> [!resposta] Ver a resolução
>
> Distâncias: a mediana, **2** (dá 8).
>
> Quadrados: a média, **4**.

**15.** Todos os salários de uma empresa sobem 500 reais. E se subissem 10%? O que acontece com a média e com a mediana em cada caso?

> [!resposta] Ver a resolução
>
> Mais 500: as duas sobem 500. Mais 10%: as duas crescem 10%.
>
> Elas acompanham qualquer reta: $ax + b$ nos dados vira $ax + b$ no centro.

## Muito difícil

**16.** Mostre que $\sqrt{ab} \le \dfrac{a + b}{2}$ para $a, b \ge 0$. Quando dá igual?

> [!resposta] Ver a resolução
>
> $\left(\sqrt{a} - \sqrt{b}\right)^2 \ge 0$, ou seja, $a - 2\sqrt{ab} + b \ge 0$.
>
> Divida por 2 e arrume. Igual só com $a = b$.

**17.** Uma empresa abre uma filial, e o salário médio de **cada** cargo sobe, mas o da empresa toda cai. Como?

> [!resposta] Ver a resolução
>
> Mudou a **mistura**. Antes: 1 gerente a 10 mil e 1 auxiliar a 2 mil, média 6.
>
> Depois: 1 gerente a 11 e 4 auxiliares a 2,2: $\frac{19,8}{5} \approx 4$.
>
> Todos ganharam aumento, e a média caiu.

**18.** Mostre que a média e a mediana nunca se afastam mais de **um desvio padrão**.

> [!resposta] Ver a resolução
>
> $|\mu - m| = |E(X - m)| \le E|X - m|$.
>
> A mediana minimiza $E|X - c|$: isso é $\le E|X - \mu|$.
>
> E $E|X - \mu| \le \sqrt{E(X - \mu)^2} = \sigma$. Três passos curtos, e vale para **qualquer** conjunto de dados.

**19.** De 100 dados você sabe só a média, 50, e que nenhum é negativo. No máximo quantos passam de 200? E a mediana, até quanto pode ir?

> [!resposta] Ver a resolução
>
> Se $k$ passam de 200, somam mais de $200k$, e o total é 5.000: $k \le 24$.
>
> Mediana: 50 valores zero e 50 valores $100$ têm média 50 e mediana $\frac{0 + 100}{2}$. Com 49 zeros e 51 iguais a $\frac{5000}{51}$, ela vai a cerca de **98**.
>
> Menos do dobro da média.

**20.** Como achar a mediana de um milhão de números sem guardá-los, só com sorteio e uma passada? Diga a ideia e o erro.

> [!resposta] Ver a resolução
>
> Guarde uma amostra ao acaso de 10 mil e tome a mediana dela.
>
> A posição dela na fila tem desvio $\frac{0,5}{\sqrt{10000}} = 0,5\%$.
>
> Ela fica entre os percentis 49 e 51 em 95% das vezes. Para a média, basta somar; a mediana precisa de **ordem**, e por isso é mais cara.

## Errou algum? Volte aqui

- **1, 5, 9, 11 e 15:** [Média](/conceitos/media-aritmetica)
- **2, 4, 14, 18, 19 e 20:** [Mediana](/conceitos/mediana)
- **3 e 12:** [Moda](/conceitos/moda-estatistica)
- **6 e 17:** [Média ponderada](/conceitos/media-ponderada)
- **7, 8, 13 e 16:** [Médias geométrica e harmônica](/conceitos/medias-geometrica-e-harmonica)
- **10:** [Média, mediana ou moda: qual usar](/conceitos/media-mediana-ou-moda)
