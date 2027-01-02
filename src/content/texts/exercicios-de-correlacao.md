> [!analogia] O sorvete e o afogamento
>
> Nos meses em que se vende mais sorvete, mais gente se afoga. Proibir sorvete salva vidas? Claro que não: o **calor** enche as sorveterias e as praias. Correlação é ver dois amigos sempre juntos. Pode ser que um chame o outro. Pode ser que um terceiro convide os dois.

## Um exercício feito do começo ao fim

Uma conta que não está na lista: **ache o $r$ dos pontos $(1, 5)$, $(2, 4)$, $(3, 4)$ e $(4, 3)$.**

```conta
Do desvio de cada ponto até o r
\bar{x} = 2,5 \qquad \bar{y} = 4 | os centros: some e divida por 4
-1,5;\ -0,5;\ 0,5;\ 1,5 | desvios de $x$: cada $x$ menos 2,5
1;\ 0;\ 0;\ -1 | desvios de $y$: cada $y$ menos 4
-1,5 + 0 + 0 - 1,5 = -3 | multiplique aos pares e some: negativo, andam ao contrário
2,25 + 0,25 + 0,25 + 2,25 = 5 | soma dos quadrados dos desvios de $x$
1 + 0 + 0 + 1 = 2 | o mesmo para $y$
r = \frac{-3}{\sqrt{5 \cdot 2}} \approx -0,95 | dividir tira as unidades: descida forte, quase uma reta
```

## Fácil

**1.** $r = -0,95$. A relação é forte ou fraca? Para que lado?

> [!resposta] Ver a resolução
>
> O tamanho, sem o sinal, diz a força: $0,95$ é quase 1, e a relação é **forte**.
>
> O sinal diz a direção: negativo, quando um sobe o outro **desce**.

**2.** $r$ pode dar 1,3?

> [!resposta] Ver a resolução
>
> **Não.** $r$ é a covariância dividida pelo maior valor que ela poderia ter, $\sigma_x\sigma_y$. Uma parte não passa do todo.
>
> Ele fica entre $-1$ e $1$. Se deu 1,3, há erro: em geral, um desvio calculado com $n$ e a covariância com $n - 1$.

**3.** Os pontos estão todos na reta $y = 2x + 1$. Quanto é $r$?

> [!resposta] Ver a resolução
>
> Estão todos em uma reta que sobe: $r = 1$.
>
> Veja a conta: se $y = 2x + 1$, cada desvio de $y$ é o dobro do de $x$. A covariância fica $2\sigma_x^2$, e dividir por $\sigma_x \cdot 2\sigma_x$ dá 1.
>
> O 2 cancela: a inclinação não importa, só se é reta e se sobe.

**4.** As horas de estudo e as notas têm $r = 0,7$. Trocar horas por minutos muda $r$?

> [!resposta] Ver a resolução
>
> Minutos = 60 vezes horas. A covariância fica 60 vezes maior, e o desvio das horas também:
>
> $$
> \frac{60 \cdot \text{Cov}}{60\,\sigma_x \cdot \sigma_y} = r
> $$
>
> **Não muda**: $r$ não tem unidade.

**5.** Bombeiros a mais em um incêndio andam junto com estragos maiores. Os bombeiros estragam?

> [!resposta] Ver a resolução
>
> Procure um terceiro que mexa nos dois: o **tamanho do incêndio**. Incêndio grande chama mais bombeiros e estraga mais.
>
> Compare incêndios do mesmo tamanho, com mais e com menos bombeiros. Aí os estragos devem cair.

## Médio

**6.** Ache $r$ para os pontos $(1, 2)$, $(2, 3)$, $(3, 7)$.

> [!resposta] Ver a resolução
>
> **Médias:** $\frac{1 + 2 + 3}{3} = 2$ e $\frac{2 + 3 + 7}{3} = 4$.
>
> **Desvios:** $x$: $-1, 0, 1$. $y$: $-2, -1, 3$.
>
> **Produtos:** $(-1)(-2) + 0 \cdot (-1) + 1 \cdot 3 = 5$.
>
> **Quadrados:** $1 + 0 + 1 = 2$ e $4 + 1 + 9 = 14$.
>
> $$
> r = \frac{5}{\sqrt{2 \cdot 14}} = \frac{5}{\sqrt{28}} \approx 0,94
> $$

**7.** Ache o $\rho$ de Spearman para $x = 1, 2, 3, 4$ e $y = 1, 10, 100, 1000$.

> [!resposta] Ver a resolução
>
> Spearman troca os valores pela posição na fila. $x$: 1, 2, 3, 4. $y$: 1, 2, 3, 4. As posições são iguais.
>
> $$
> \rho = 1
> $$
>
> O de Pearson usa os valores e dá perto de $0,8$: os pontos sobem sempre, mas em curva, e não em reta.

**8.** De 200 vacinados, 10 adoeceram. De 200 não vacinados, 40. Ache o risco relativo.

> [!resposta] Ver a resolução
>
> **Risco dos vacinados:** $\frac{10}{200} = 5\%$. **Dos outros:** $\frac{40}{200} = 20\%$.
>
> $$
> \frac{5\%}{20\%} = 0,25
> $$
>
> O vacinado tem **um quarto** do risco. A parte evitada é $1 - 0,25 = 75\%$: a eficácia.

**9.** Com os mesmos dados, ache a razão de chances.

> [!resposta] Ver a resolução
>
> Odds é quem adoeceu sobre quem **não** adoeceu.
>
> Vacinados: $\frac{10}{190}$. Outros: $\frac{40}{160}$.
>
> $$
> \frac{10/190}{40/160} = \frac{10 \cdot 160}{190 \cdot 40} \approx 0,21
> $$
>
> Fica perto do risco relativo, $0,25$, mas não é igual. Quanto mais rara a doença, mais os dois se aproximam.

**10.** Em uma tabela de 300 pessoas, 100 são canhotas, e 60 das 300 tocam violão. Quantas canhotas violonistas se esperariam, sem relação?

> [!resposta] Ver a resolução
>
> Sem relação, a fração de violonistas entre os canhotos é a mesma do geral: $\frac{60}{300} = 20\%$.
>
> $$
> 100 \cdot \frac{60}{300} = 20
> $$
>
> Se aparecerem muito mais ou muito menos que 20, há indício de relação.

## Difícil

**11.** Os pontos $(-2, 4)$, $(-1, 1)$, $(0, 0)$, $(1, 1)$, $(2, 4)$ têm que $r$? Há relação?

> [!resposta] Ver a resolução
>
> **Médias:** a de $x$ é 0. Então a soma dos produtos dos desvios é $\sum xy$:
>
> $$
> -8 - 1 + 0 + 1 + 8 = 0
> $$
>
> Logo $r = 0$.
>
> Mas $y = x^2$ em todos os pontos: a relação é **perfeita**, só que não é reta. A descida da esquerda cancela a subida da direita. Desenhe sempre.

**12.** O hospital A cura 90% dos leves e 40% dos graves; o B, 85% e 30%. A atendeu 100 leves e 400 graves; B, 400 leves e 100 graves. Quem parece melhor no total?

> [!resposta] Ver a resolução
>
> **Hospital A:** 90% de 100 são 90; 40% de 400 são 160. Total $\frac{250}{500} = 50\%$.
>
> **Hospital B:** 85% de 400 são 340; 30% de 100 são 30. Total $\frac{370}{500} = 74\%$.
>
> B **parece** melhor. Mas A ganha nos leves (90 contra 85) e nos graves (40 contra 30).
>
> A atende quase só casos graves, que curam menos em qualquer lugar. É o paradoxo de Simpson.

**13.** Nesse caso, como comparar de forma justa?

> [!resposta] Ver a resolução
>
> Dê aos dois a **mesma mistura** de pacientes. Por exemplo, metade leve e metade grave:
>
> **A:** $\frac{90 + 40}{2} = 65\%$. **B:** $\frac{85 + 30}{2} = 57,5\%$.
>
> Agora A aparece na frente, como nos dois grupos. Isso se chama padronização.
>
> Com outra mistura, os números mudam, mas A continua na frente, porque vence em cada grupo.

**14.** Nove pontos formam uma nuvem redonda e pequena em volta de $(0, 0)$, com correlação zero. Um décimo está em $(100, 100)$. O que acontece com $r$?

> [!resposta] Ver a resolução
>
> O ponto distante puxa as médias e domina as somas. Os nove são quase um ponto só, em $(0, 0)$. Ficam dois lugares, e por dois pontos passa uma reta: $r$ vai para perto de **1**.
>
> Na conta: o décimo fica a 90 da média nos dois eixos, com produto $90 \cdot 90 = 8100$. Os outros nove, a $-10$ cada: $9 \cdot 100 = 900$. A nuvem pequena não pesa nada perto disso.
>
> Com Spearman, o décimo seria o posto 10 nos dois: mais um posto, e não uma distância enorme. Mudaria pouco.

**15.** Uma faculdade aceita quem é muito bom em esporte **ou** em notas. Entre os aceitos, esporte e notas têm correlação negativa. Por quê, se na cidade não têm nenhuma?

> [!resposta] Ver a resolução
>
> Divida os jovens da cidade em quatro: bom ou ruim em esporte, bom ou ruim em notas. Sem relação, 25 de cada em 100.
>
> **Quem entra?** Todos, menos os 25 ruins nos dois. Ficam 75.
>
> **Entre os aceitos ruins de esporte:** são 25, e **todos** têm boas notas. Foi por elas que entraram: 100%.
>
> **Entre os aceitos bons de esporte:** são 50, e 25 têm boas notas: 50%.
>
> Ser ruim em um passou a anunciar que é bom no outro: correlação negativa. A **escolha** criou a relação.
>
> É o viés de seleção, ou paradoxo de Berkson. Olhar só famosos, só doentes internados ou só empresas vivas faz o mesmo.

## Muito difícil

**16.** $r_{XY} = 0,8$ e $r_{YZ} = 0,8$. $X$ e $Z$ podem ter correlação zero? Qual o mínimo?

> [!resposta] Ver a resolução
>
> Pense nas variáveis padronizadas como setas: a correlação é o **cosseno** do ângulo entre elas.
>
> **De $X$ a $Y$:** $\cos\theta = 0,8$, e $\theta \approx 36,9°$. De $Y$ a $Z$, o mesmo.
>
> **De $X$ a $Z$:** o ângulo é maior quando as duas setas abrem para lados opostos: $2\theta \approx 73,7°$. Não chega a 90°, que seria correlação zero.
>
> $$
> \cos 2\theta = 2\cos^2\theta - 1 = 2 \cdot 0,64 - 1 = 0,28
> $$
>
> **Não** pode ser zero: o mínimo é $0,28$.
>
> Com 0,7 e 0,7: $2 \cdot 0,49 - 1 = -0,02$. Aí já poderia. “Parecido com parecido” não é sempre parecido.

**17.** $x$ foi medido com um erro que tem a mesma variância que ele. A correlação verdadeira com $y$ é 0,8. Que valor você vai observar?

> [!resposta] Ver a resolução
>
> O que se mede é $x' = x + e$, com erro $e$ independente de tudo.
>
> **Covariância com $y$:** $\text{Cov}(x + e, y) = \text{Cov}(x, y) + 0$. Não muda.
>
> **Variância de $x'$:** $\sigma_x^2 + \sigma_x^2 = 2\sigma_x^2$. Dobra, e o desvio cresce $\sqrt{2}$ vezes.
>
> $$
> \frac{0,8}{\sqrt{2}} \approx 0,57
> $$
>
> Medir mal enfraquece toda correlação. Achar pouco pode ser falta de régua, e não de relação.

**18.** Você mede 20 coisas em 30 pessoas e olha todos os pares. Cada par sem relação tem 5% de chance de parecer relacionado. Quantos “achados” esperar por puro acaso?

> [!resposta] Ver a resolução
>
> **Quantos pares:** $\binom{20}{2} = \frac{20 \cdot 19}{2} = 190$.
>
> **Cada um** apita à toa com chance $0,05$. Em média:
>
> $$
> 190 \cdot 0,05 = 9,5
> $$
>
> Uns **dez** “achados”, sem haver nada.
>
> A chance de não achar nenhum, se fossem independentes, seria $0,95^{190} \approx 0,00006$. Diga sempre quantos pares olhou.

**19.** Preço do pão em Londres e nível do mar em Veneza sobem há séculos, com $r \approx 0,9$. O que fazer para saber se há ligação?

> [!resposta] Ver a resolução
>
> As duas **crescem com o tempo**. Duas coisas que só sobem têm $r$ alto, seja o que forem. Teste com 1, 2, 3, 4 e 10, 11, 13, 14: dá $0,99$.
>
> **Tire o tempo.** Compare as **mudanças** de um ano para o outro: quando o pão subiu mais que o normal, o mar também subiu mais que o normal?
>
> Nas listas do teste, as mudanças são 1, 1, 1 e 1, 2, 1: a primeira nem varia.
>
> Se a correlação das diferenças some, era só o relógio. Se fica, aí sim há algo para investigar.

**20.** Um remédio é dado aos mais doentes. Entre os tratados, morrem 30%; entre os outros, 10%. Os doentes graves são 80% dos tratados e 20% dos outros; em cada grupo, com e sem remédio: graves 35% e 45%, leves 10% e $x$. Ache $x$. O remédio ajuda?

> [!resposta] Ver a resolução
>
> **Confira os tratados:** 80% graves, com 35% de mortes, e 20% leves, com 10%:
>
> $$
> 0,8 \cdot 35 + 0,2 \cdot 10 = 28 + 2 = 30
> $$
>
> Bate com os 30% dados.
>
> **Ache $x$ nos outros:** 20% graves, com 45%, e 80% leves, com $x$:
>
> $$
> 0,2 \cdot 45 + 0,8x = 10
> $$
>
> $9 + 0,8x = 10$, então $x = \frac{1}{0,8} = 1,25\%$.
>
> **Compare dentro de cada grupo.** Graves: 35% com remédio, 45% sem: **ajuda**. Leves: 10% com, $1,25\%$ sem: **atrapalha**.
>
> O total (30 contra 10) não mostrava nenhuma das duas coisas. Nem “sim” nem “não”: depende de quem toma. Com esses números, ele é para os graves.

## Errou algum? Volte aqui

- **1, 2, 3, 4, 6, 16 e 17:** [Correlação de Pearson](/conceitos/correlacao-de-pearson)
- **5, 15, 18 e 19:** [Correlação não é causa](/conceitos/correlacao-nao-e-causa)
- **7:** [Correlação de Spearman](/conceitos/correlacao-de-spearman)
- **8, 9 e 10:** [Tabela de contingência](/conceitos/tabela-de-contingencia)
- **11 e 14:** [Gráfico de dispersão](/conceitos/grafico-de-dispersao)
- **12, 13 e 20:** [Paradoxo de Simpson](/conceitos/paradoxo-de-simpson)
