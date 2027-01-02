> [!definicao]
>
> Um teste **não paramétrico** não supõe que os dados vêm da normal ou de outra distribuição conhecida. Em geral, trabalha com os **postos** (a ordem) ou com **embaralhamentos**.

> [!analogia] Corrida sem cronômetro
>
> O cronômetro quebrou. Você só sabe a **ordem de chegada**: Azul, Azul, Vermelho, Azul, Vermelho, Vermelho. Mesmo sem tempos, dá para dizer que os azuis foram melhores: estão quase todos na frente. E se um vermelho parou para tomar café e chegou duas horas depois? Continua sendo só “o último”.

```figura
titulo: Embaralhar para ver o acaso
plano: 0 10 -0.4 7.6
altura: 270
eixos: nenhum
passo: Os dados: verdes 3, 5, 6 e lilases 8, 9, 12. Diferença das médias: 5.
circulo verde: 1.3 4.6 0.62 | 3
circulo verde: 2.8 4.6 0.62 | 5
circulo verde: 4.3 4.6 0.62 | 6
circulo lilas: 5.8 4.6 0.62 | 8
circulo lilas: 7.3 4.6 0.62 | 9
circulo lilas: 8.8 4.6 0.62 | 12
texto ambar: 5 2.6 | diferença 5
passo: Se a cor não importasse, poderia ter sido assim: diferença 0,33.
circulo verde: 1.3 4.6 0.62 | 3
circulo lilas: 2.8 4.6 0.62 | 5
circulo verde: 4.3 4.6 0.62 | 6
circulo lilas: 5.8 4.6 0.62 | 8
circulo lilas: 7.3 4.6 0.62 | 9
circulo verde: 8.8 4.6 0.62 | 12
texto ambar: 5 2.6 | diferença 0,33
passo: De 20 colorações possíveis, só 2 dão diferença de 5 ou mais.
circulo verde: 1.3 4.6 0.62 | 3
circulo verde: 2.8 4.6 0.62 | 5
circulo verde: 4.3 4.6 0.62 | 6
circulo lilas: 5.8 4.6 0.62 | 8
circulo lilas: 7.3 4.6 0.62 | 9
circulo lilas: 8.8 4.6 0.62 | 12
texto ambar: 5 2.6 | valor-p: 2/20 = 10%
```

## Permutação: a ideia mais simples

### 1. Calcule a diferença real

$\frac{29}{3} - \frac{14}{3} = 5$

### 2. Embaralhe as etiquetas

há $\binom{6}{3} = 20$ jeitos de escolher os verdes

### 3. Conte os tão extremos quanto o real

2, um de cada lado

### 4. Valor-p

$\frac{2}{20} = 10\%$

```conta
Os 20 embaralhamentos
3, 5, 6, 8, 9, 12 | todos os valores, sem as etiquetas
\binom{6}{3} = \frac{6 \cdot 5 \cdot 4}{3 \cdot 2 \cdot 1} = 20 | quais três recebem a etiqueta verde
\{3, 5, 6\}:\quad \frac{29 - 14}{3} = 5 | o real: os três menores juntos
\{8, 9, 12\}:\quad \frac{14 - 29}{3} = -5 | o espelho dele
\{3, 5, 8\}:\quad \frac{27 - 16}{3} \approx 3,7 | o mais extremo depois desses: já não chega a 5
\frac{2}{20} = 0,10 | o valor-p
```

Com três dados em cada grupo, 10% é o **menor** valor-p possível: não há como provar nada com 3 contra 3. Com muitos dados, sorteiam-se uns 10 mil embaralhamentos em vez de todos.

## Mann-Whitney: contar vitórias

Compare **cada** verde com **cada** lilás. Quem é maior?

**Verdes 3, 5, 9 e lilases 6, 8, 12.** São $3 \cdot 3 = 9$ duelos. Os lilases ganham do 3 (três vezes), do 5 (três) e do 9 (uma): $U = 7$ de 9.

$\frac{7}{9} \approx 78\%$ é a chance de um lilás sorteado ganhar de um verde sorteado. O esperado, sem diferença, é 50%.

```conta
Duelo por duelo
6 > 3, \quad 6 > 5, \quad 6 < 9 | o lilás 6 ganha duas
8 > 3, \quad 8 > 5, \quad 8 < 9 | o 8 ganha duas
12 > 3, \quad 12 > 5, \quad 12 > 9 | o 12 ganha três
U = 2 + 2 + 3 = 7 | vitórias dos lilases
```

```conta
O mesmo pelos postos
3, 5, 6, 8, 9, 12 \to 1, 2, 3, 4, 5, 6 | a fila de todos
3 + 4 + 6 = 13 | os postos dos lilases 6, 8 e 12
1 + 2 + 3 = 6 | a menor soma possível para três postos
U = 13 - 6 = 7 | o que passa do mínimo são as vitórias sobre os verdes
```

## Que teste no lugar de qual

| Em vez de | Use |
| --- | --- |
| [t de dois grupos](/conceitos/comparar-duas-medias) | Mann-Whitney |
| [t pareado](/conceitos/teste-pareado) | Wilcoxon, ou sinais |
| [ANOVA](/conceitos/anova) | Kruskal-Wallis |
| [Pearson](/conceitos/correlacao-de-pearson) | [Spearman](/conceitos/correlacao-de-spearman) |

**Teste dos sinais:** de 10 pessoas, 9 melhoraram. Se nada mudasse, seria moeda: $p = \frac{2 \cdot 11}{1024} \approx 2{,}1\%$. Só isso.

```conta
O teste dos sinais, aberto
\binom{10}{9} + \binom{10}{10} = 10 + 1 = 11 | 9 ou 10 melhoras, em moedas honestas
2 \cdot 11 = 22 | conte também o lado oposto: 9 ou 10 pioras
\frac{22}{2^{10}} = \frac{22}{1\,024} \approx 0,021 | 2,1%
```

## Quanto se perde?

Quase nada: com dados perfeitamente normais, Mann-Whitney precisa de uns 5% a mais de dados. Com caudas pesadas, ele **ganha** do teste t.

> [!atencao] Não compara médias
>
> Mann-Whitney testa se um grupo tende a dar valores maiores. Dois grupos podem ter médias bem diferentes e nenhuma diferença nos postos, por causa de um milionário. Não escreva “a média é maior”.

> [!atencao] Ainda exigem independência
>
> “Não paramétrico” não quer dizer “sem condições”. Dados dependentes estragam todos.

> [!nao] Quando usar
>
> Notas de satisfação, amostra pequena e torta, extremos que não podem ser retirados. Com 40 ou mais dados por grupo, o teste t costuma aguentar bem.

## Treine

**1.** De 8 pares, 8 melhoraram. Valor-p do teste dos sinais?

> [!resposta] Ver a resposta
>
> Só 1 sequência tem 8 melhoras, e 1 tem 8 pioras, em $2^8 = 256$.
>
> $$
> \frac{2}{256} \approx 0{,}8\%
> $$

**2.** Grupos de 4 e 4. Quantas colorações?

> [!resposta] Ver a resposta
>
> $$
> \binom{8}{4} = \frac{8 \cdot 7 \cdot 6 \cdot 5}{24} = 70
> $$
>
> O menor p dos dois lados é $\frac{2}{70} \approx 2{,}9\%$.

**3.** O maior dado passa de 50 para 5000. O que muda em Mann-Whitney?

> [!resposta] Ver a resposta
>
> Nada: continua sendo o maior.
