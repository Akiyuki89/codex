> [!analogia] O tribunal
>
> O réu é inocente até prova em contrário. A promotoria mostra as provas, e o júri pergunta: “se ele fosse **inocente**, isto seria comum ou espantoso?”. Espantoso demais: culpado. Se não, sai livre, e isso não é o mesmo que provar que é santo. No teste, o réu é a hipótese nula.

## Fácil

**1.** Uma empresa diz que o pacote tem 500 g. Você quer testar. Escreva $H_0$.

> [!resposta] Ver a resolução
>
> $\mu = 500$

**2.** $p = 0,02$ e $\alpha = 0,05$. O que se faz?

> [!resposta] Ver a resolução
>
> $0,02 < 0,05$: **rejeita** $H_0$.

**3.** Rejeitar uma nula que era verdade é que tipo de erro?

> [!resposta] Ver a resolução
>
> Tipo **1**: alarme falso.

**4.** $\bar{x} = 12$, $\mu_0 = 10$, erro padrão 0,8. Calcule $z$.

> [!resposta] Ver a resolução
>
> $\frac{2}{0,8} = 2,5$

**5.** Para comparar a pressão das **mesmas** pessoas antes e depois, que teste usar?

> [!resposta] Ver a resolução
>
> O **pareado**.

## Médio

**6.** Nesse $z = 2,5$, ache o valor-p dos dois lados.

> [!resposta] Ver a resolução
>
> $2 \cdot P(Z > 2,5) \approx 2 \cdot 0,0062 = 0,012$

**7.** Um dado é lançado 60 vezes e dá 5, 8, 9, 8, 10 e 20. Calcule o qui-quadrado (limite 11,07, com 5 graus).

> [!resposta] Ver a resolução
>
> Esperado: 10 em cada. $\frac{25 + 4 + 1 + 4 + 0 + 100}{10} = 13,4$.
>
> Passa do limite: o dado parece **viciado**.

**8.** Diferenças (depois menos antes): 3, 1, 4, 2, 0. Calcule $t$.

> [!resposta] Ver a resolução
>
> Média 2; $s^2 = \frac{1 + 1 + 4 + 0 + 4}{4} = 2,5$, $s \approx 1,58$.
>
> $t = \frac{2}{1,58/\sqrt{5}} \approx 2,83$.
>
> O limite com 4 graus é 2,78: rejeita por pouco.

**9.** Um teste tem poder 80% e $\alpha = 5\%$. De 100 estudos de efeitos **reais**, quantos vão falhar em achar?

> [!resposta] Ver a resolução
>
> $\beta = 20\%$: uns **20**.

**10.** Site A: 50 compras em 1.000. Site B: 70 em 1.000. Calcule $z$.

> [!resposta] Ver a resolução
>
> Junto: $\frac{120}{2000} = 6\%$. Erro: $\sqrt{0,06 \cdot 0,94 \cdot \frac{2}{1000}} \approx 0,0106$.
>
> $\frac{0,02}{0,0106} \approx 1,88$: por pouco, não chega a 1,96.

## Difícil

**11.** Uma moeda deu 9 caras em 10. Ache o valor-p exato, dos dois lados.

> [!resposta] Ver a resolução
>
> 9 ou 10 caras, 0 ou 1: $\frac{2(10 + 1)}{1024} \approx 2,1\%$

**12.** Três grupos de 3 dados: (1, 2, 3), (2, 3, 4), (6, 7, 8). Calcule $F$.

> [!resposta] Ver a resolução
>
> Médias 2, 3, 7; geral 4. Entre: $3(4 + 1 + 9) = 42$, com 2 graus: 21.
>
> Dentro: $2 + 2 + 2 = 6$, com 6 graus: 1.
>
> $F = 21$: enorme.

**13.** Um estudo com 1 milhão de pessoas acha uma diferença de altura de 0,05 cm, com $p = 0,0001$. Ela importa?

> [!resposta] Ver a resolução
>
> Existe, mas é **minúscula**: com desvio de 8 cm, $d \approx 0,006$.
>
> Valor-p mede surpresa, não tamanho. Com gente bastante, qualquer nada fica “significativo”.

**14.** Quantas pessoas por grupo para notar $d = 0,5$ com poder 80%? (Use $n \approx \frac{16}{d^2}$.) E para notar $d = 0,1$?

> [!resposta] Ver a resolução
>
> $\frac{16}{0,25} = 64$. E $\frac{16}{0,01} = 1.600$.
>
> Efeito 5 vezes menor, **25** vezes mais gente.

**15.** O mesmo dado permite testar “maior que” (um lado) ou “diferente de” (dois lados). Alguém viu que deu para cima e então escolheu um lado. Qual o erro real, se dizia 5%?

> [!resposta] Ver a resolução
>
> Se tivesse dado para baixo, escolheria o outro lado. São 5% de cada: **10%**.
>
> O lado se escolhe **antes** de olhar.

## Muito difícil

**16.** De 1.000 ideias testadas, 10% são verdadeiras. Com $\alpha = 5\%$ e poder 80%, que fração dos resultados “significativos” é **falsa**? E se o poder for 20%?

> [!resposta] Ver a resolução
>
> Verdadeiras achadas: 80. Falsas que apitam: $900 \cdot 0,05 = 45$. $\frac{45}{125} = 36\%$.
>
> Com poder 20%: $\frac{45}{65} \approx 69\%$.
>
> “$p < 0,05$” não é “5% de chance de estar errado”.

**17.** Mostre que, se a nula é verdadeira (e a estatística é contínua), o valor-p é **uniforme** entre 0 e 1.

> [!resposta] Ver a resolução
>
> Para um teste de cauda direita, $p = 1 - F(T)$.
>
> $P(p \le u) = P(F(T) \ge 1 - u) = u$, porque $F(T)$ é uniforme.
>
> Por isso 5% dos testes sem nada dão $p < 0,05$, e um $p$ de 0,9 é tão comum quanto um de 0,5.

**18.** Valores-p de 5 testes: 0,003; 0,012; 0,021; 0,04; 0,3. Com $\alpha = 5\%$, quais passam por Bonferroni? E por Benjamini e Hochberg?

> [!resposta] Ver a resolução
>
> Bonferroni: limite 0,01. Só **0,003**.
>
> BH: limites $0,01; 0,02; 0,03; 0,04; 0,05$. O último que passa é o 4º ($0,04 \le 0,04$): passam os **quatro** primeiros.
>
> Um evita qualquer alarme falso; o outro aceita que uns 5% dos achados sejam falsos.

**19.** Dois grupos de 3: (1, 2, 4) e (5, 7, 9). Faça um teste de **permutação**: misture os rótulos. Qual o menor valor-p possível, dos dois lados?

> [!resposta] Ver a resolução
>
> $\binom{6}{3} = 20$ divisões. A observada é a mais extrema, e a trocada também.
>
> $\frac{2}{20} = 0,1$.
>
> Com 3 e 3, **nunca** se chega a 5%, por mais claro que pareça. Com 4 e 4: $\frac{2}{70} \approx 2,9\%$.

**20.** Alguém espia os dados a cada 100 pessoas e para quando $p < 0,05$. Com 2 olhadas ($n = 100$ e $200$) e nenhuma diferença real, mostre que o alarme falso passa de 5%.

> [!resposta] Ver a resolução
>
> As duas estatísticas têm correlação $\sqrt{\frac{100}{200}} \approx 0,71$: não são a mesma.
>
> A chance de alguma passar está entre 5% (se fossem iguais) e 9,75% (se independentes): cerca de **8,3%**.
>
> Com 10 olhadas, perto de 19%. Quem espia sem parar acaba “achando” com certeza.

## Errou algum? Volte aqui

- **1, 4, 17 e 20:** [Teste de hipóteses](/conceitos/teste-de-hipoteses)
- **2, 6, 11 e 15:** [Valor-p](/conceitos/valor-p)
- **3 e 16:** [Erros tipo I e tipo II](/conceitos/erros-tipo-1-e-tipo-2)
- **5:** [Qual teste usar](/conceitos/qual-teste-usar)
- **7:** [Teste qui-quadrado](/conceitos/teste-qui-quadrado)
- **8:** [Teste pareado](/conceitos/teste-pareado)
- **9 e 14:** [Poder de um teste](/conceitos/poder-de-um-teste)
- **10:** [Teste para proporções](/conceitos/teste-para-proporcoes)
- **12:** [ANOVA](/conceitos/anova)
- **13:** [Tamanho do efeito](/conceitos/tamanho-do-efeito)
- **18:** [Comparações múltiplas](/conceitos/comparacoes-multiplas)
- **19:** [Testes não paramétricos](/conceitos/testes-nao-parametricos)
