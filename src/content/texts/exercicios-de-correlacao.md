> [!analogia] O sorvete e o afogamento
>
> Nos meses em que se vende mais sorvete, mais gente se afoga. Proibir sorvete salva vidas? Claro que não: o **calor** enche as sorveterias e as praias. Correlação é ver dois amigos sempre juntos. Pode ser que um chame o outro. Pode ser que um terceiro convide os dois.

## Fácil

**1.** $r = -0,95$. A relação é forte ou fraca? Para que lado?

> [!resposta] Ver a resolução
>
> **Forte**, e quando um sobe o outro desce.

**2.** $r$ pode dar 1,3?

> [!resposta] Ver a resolução
>
> **Não**: fica entre $-1$ e $1$. Refaça a conta.

**3.** Os pontos estão todos na reta $y = 2x + 1$. Quanto é $r$?

> [!resposta] Ver a resolução
>
> **1**. A inclinação não importa, só se é reta e se sobe.

**4.** As horas de estudo e as notas têm $r = 0,7$. Trocar horas por minutos muda $r$?

> [!resposta] Ver a resolução
>
> **Não**: ele não tem unidade.

**5.** Bombeiros a mais em um incêndio andam junto com estragos maiores. Os bombeiros estragam?

> [!resposta] Ver a resolução
>
> Não: incêndio **grande** chama mais bombeiros e estraga mais.

## Médio

**6.** Ache $r$ para os pontos $(1, 2)$, $(2, 3)$, $(3, 7)$.

> [!resposta] Ver a resolução
>
> Médias 2 e 4. Produtos: $(-1)(-2) + 0 + 1 \cdot 3 = 5$.
>
> Quadrados: 2 e $4 + 1 + 9 = 14$.
>
> $\frac{5}{\sqrt{28}} \approx 0,94$

**7.** Ache o $\rho$ de Spearman para $x = 1, 2, 3, 4$ e $y = 1, 10, 100, 1000$.

> [!resposta] Ver a resolução
>
> A ordem é a mesma: **1**. O de Pearson dá menos ($\approx 0,8$), porque não é reta.

**8.** De 200 vacinados, 10 adoeceram. De 200 não vacinados, 40. Ache o risco relativo.

> [!resposta] Ver a resolução
>
> $\frac{5\%}{20\%} = 0,25$: um quarto do risco. (Eficácia de 75%.)

**9.** Com os mesmos dados, ache a razão de chances.

> [!resposta] Ver a resolução
>
> Odds: $\frac{10}{190}$ e $\frac{40}{160}$.
>
> $\frac{10 \cdot 160}{190 \cdot 40} \approx 0,21$

**10.** Em uma tabela de 300 pessoas, 100 são canhotas, e 60 das 300 tocam violão. Quantas canhotas violonistas se esperariam, sem relação?

> [!resposta] Ver a resolução
>
> $\frac{100 \cdot 60}{300} = 20$

## Difícil

**11.** Os pontos $(-2, 4)$, $(-1, 1)$, $(0, 0)$, $(1, 1)$, $(2, 4)$ têm que $r$? Há relação?

> [!resposta] Ver a resolução
>
> $\sum xy = -8 - 1 + 0 + 1 + 8 = 0$: $r = 0$.
>
> Mas $y = x^2$: relação **perfeita**. Desenhe sempre.

**12.** O hospital A cura 90% dos leves e 40% dos graves; o B, 85% e 30%. A atendeu 100 leves e 400 graves; B, 400 leves e 100 graves. Quem parece melhor no total?

> [!resposta] Ver a resolução
>
> A: $\frac{90 + 160}{500} = 50\%$. B: $\frac{340 + 30}{500} = 74\%$.
>
> B **parece** melhor, e A é melhor nos dois grupos. A recebe os casos difíceis.

**13.** Nesse caso, como comparar de forma justa?

> [!resposta] Ver a resolução
>
> Use a **mesma mistura** para os dois: por exemplo, metade de cada.
>
> A: $\frac{90 + 40}{2} = 65\%$. B: $\frac{85 + 30}{2} = 57,5\%$. É a padronização.

**14.** Nove pontos formam uma nuvem redonda e pequena em volta de $(0, 0)$, com correlação zero. Um décimo está em $(100, 100)$. O que acontece com $r$?

> [!resposta] Ver a resolução
>
> Vai para perto de **1**. Um ponto só fez tudo.
>
> Com Spearman, seria um posto a mais: mudaria pouco.

**15.** Uma faculdade aceita quem é muito bom em esporte **ou** em notas. Entre os aceitos, esporte e notas têm correlação negativa. Por quê, se na cidade não têm nenhuma?

> [!resposta] Ver a resolução
>
> Se um aceito é ruim de esporte, então as notas **têm** de ser boas: foi por elas que entrou.
>
> A escolha criou a relação. É o viés de seleção, ou paradoxo de Berkson. Olhar só famosos, só doentes internados ou só empresas vivas faz o mesmo.

## Muito difícil

**16.** $r_{XY} = 0,8$ e $r_{YZ} = 0,8$. $X$ e $Z$ podem ter correlação zero? Qual o mínimo?

> [!resposta] Ver a resolução
>
> Os três ângulos têm $\cos = r$. $\cos\theta = 0,8$: $\theta \approx 36,9°$.
>
> $X$ e $Z$ estão a no máximo $73,7°$: $\cos = 2 \cdot 0,64 - 1 = 0,28$.
>
> **Não**: no mínimo 0,28. Mas com 0,7 e 0,7, já poderia dar $-0,02$.

**17.** $x$ foi medido com um erro que tem a mesma variância que ele. A correlação verdadeira com $y$ é 0,8. Que valor você vai observar?

> [!resposta] Ver a resolução
>
> A covariância não muda (o erro é independente), mas a variância de $x$ **dobra**.
>
> $\frac{0,8}{\sqrt{2}} \approx 0,57$.
>
> Medir mal enfraquece toda correlação. Achar pouco pode ser falta de régua, e não de relação.

**18.** Você mede 20 coisas em 30 pessoas e olha todos os pares. Cada par sem relação tem 5% de chance de parecer relacionado. Quantos “achados” esperar por puro acaso?

> [!resposta] Ver a resolução
>
> $\binom{20}{2} = 190$ pares: $190 \cdot 0,05 = 9,5$.
>
> Uns **dez**, sem haver nada. Diga sempre quantos pares olhou.

**19.** Preço do pão em Londres e nível do mar em Veneza sobem há séculos, com $r \approx 0,9$. O que fazer para saber se há ligação?

> [!resposta] Ver a resolução
>
> As duas **crescem com o tempo**: qualquer dupla assim tem correlação alta.
>
> Compare as **mudanças** de um ano para o outro. Se a correlação das diferenças some, era só o relógio.

**20.** Um remédio é dado aos mais doentes. Entre os tratados, morrem 30%; entre os outros, 10%. Os doentes graves são 80% dos tratados e 20% dos outros; em cada grupo, com e sem remédio: graves 35% e 45%, leves 10% e $x$. Ache $x$. O remédio ajuda?

> [!resposta] Ver a resolução
>
> Tratados: $0,8 \cdot 35 + 0,2 \cdot 10 = 30$. Confere.
>
> Outros: $0,2 \cdot 45 + 0,8x = 10$: $x = 1,25\%$.
>
> Nos graves, ajuda (35 contra 45). Nos leves, **atrapalha** (10 contra 1,25).
>
> O total escondia as duas coisas. Nem “sim” nem “não”: depende de quem.

## Errou algum? Volte aqui

- **1, 2, 3, 4, 6, 16 e 17:** [Correlação de Pearson](/conceitos/correlacao-de-pearson)
- **5, 15, 18 e 19:** [Correlação não é causa](/conceitos/correlacao-nao-e-causa)
- **7:** [Correlação de Spearman](/conceitos/correlacao-de-spearman)
- **8, 9 e 10:** [Tabela de contingência](/conceitos/tabela-de-contingencia)
- **11 e 14:** [Gráfico de dispersão](/conceitos/grafico-de-dispersao)
- **12, 13 e 20:** [Paradoxo de Simpson](/conceitos/paradoxo-de-simpson)
