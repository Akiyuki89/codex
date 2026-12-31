> [!analogia] A foto do quarto
>
> Dá para fotografar o mesmo quarto de três jeitos: de cima parece arrumado, do canto parece enorme, de perto do cesto de roupa é um desastre. Nenhuma foto **mentiu**. Gráficos são fotos dos dados. Aprenda a escolher o ângulo certo e a desconfiar do ângulo dos outros.

```figura
titulo: O boxplot de 2 a 20
plano: -1 23 -1.2 2.4
eixos: x
segmento verde: 2 1 5 1
segmento verde: 2 0.7 2 1.3
retangulo verde: 5 0.4 7 1.2
segmento ambar: 8 0.4 8 1.6
segmento verde: 12 1 20 1
segmento verde: 20 0.7 20 1.3
texto neutro: 2 -0.6 | mínimo
texto neutro: 8 2 | mediana
texto neutro: 20 -0.6 | máximo
```

## Fácil

**1.** Que gráfico mostra o preço da gasolina mês a mês?

> [!resposta] Ver a resolução
>
> **Linha**: o tempo tem ordem.

**2.** E o número de alunos por esporte preferido?

> [!resposta] Ver a resolução
>
> **Barras**: são categorias.

**3.** No boxplot do desenho, qual a mediana e qual o $IQR$?

> [!resposta] Ver a resolução
>
> Mediana 8; $IQR = 12 - 5 = 7$.

**4.** Nesse boxplot, que fração dos dados está acima de 12?

> [!resposta] Ver a resolução
>
> Um quarto: **25%**.

**5.** Um gráfico de barras começa em 95. As barras valem 96 e 98. Quantas vezes a segunda **parece** maior?

> [!resposta] Ver a resolução
>
> Alturas 1 e 3: parece **o triplo**, e é só 2% maior.

## Médio

**6.** Um histograma tem a faixa de 0 a 5 com 20 dados e a de 5 a 20 com 30. Que altura deve ter cada barra?

> [!resposta] Ver a resolução
>
> Dados por unidade: $\frac{20}{5} = 4$ e $\frac{30}{15} = 2$.
>
> A de 30 dados é mais **baixa** e mais larga.

**7.** Um gráfico de setores tem fatias de 35%, 40% e 45%. O que há de errado?

> [!resposta] Ver a resolução
>
> Somam **120%**. Provavelmente as pessoas podiam marcar mais de uma opção: use barras.

**8.** Uma pizza em 3D aumenta a fatia da frente. Por quê?

> [!resposta] Ver a resolução
>
> A perspectiva mostra o que está perto maior, e ainda pinta a lateral. O olho soma tudo. Fuja dela.

**9.** Um histograma tem dois morros. O que suspeitar?

> [!resposta] Ver a resolução
>
> Dois **grupos** misturados, como alturas de homens e mulheres. Separe e desenhe de novo.

**10.** Cem dados: quantas faixas pela regra da raiz? E pela de Sturges, $1 + \log_2 n$?

> [!resposta] Ver a resolução
>
> Raiz: **10**. Sturges: $1 + 6,6 \approx 8$. São pontos de partida; teste outras.

## Difícil

**11.** Um gráfico mostra lucros **acumulados** sempre subindo. A empresa vai bem?

> [!resposta] Ver a resolução
>
> Não dá para saber: acumulado só desce com prejuízo.
>
> Olhe a **inclinação**. Se ela diminui, o lucro de cada mês está caindo.

**12.** Duas linhas, com dois eixos verticais diferentes, se cruzam em 2020. O que esse cruzamento significa?

> [!resposta] Ver a resolução
>
> **Nada**. Mude a escala de um eixo, e o cruzamento anda para onde você quiser.
>
> Use dois gráficos, um embaixo do outro, ou transforme em índice (começo $= 100$).

**13.** Um ícone de casa representa o preço, e dobrou de altura e de largura para mostrar que o preço dobrou. Qual o exagero? Como deveria ser?

> [!resposta] Ver a resolução
>
> A área ficou 4 vezes maior.
>
> Para área em dobro, multiplique cada lado por $\sqrt{2} \approx 1,41$. Ou use uma barra.

**14.** O PIB de um país cresceu de 100 para 200 em 10 anos, e o de outro, de 10 para 30. Em que escala o segundo aparece crescendo mais depressa?

> [!resposta] Ver a resolução
>
> Na **logarítmica**: distâncias iguais são vezes iguais, e $\ln 3 > \ln 2$.
>
> Na comum, o primeiro sobe 100 e o segundo só 20.

**15.** Quatro conjuntos têm a mesma média, o mesmo desvio, a mesma correlação e a mesma reta. São iguais?

> [!resposta] Ver a resolução
>
> **Não**. O quarteto de Anscombe tem uma nuvem, uma curva, uma reta com um ponto fora e uma coluna com um ponto longe.
>
> Os números resumem; o desenho mostra. Desenhe **antes** de calcular.

## Muito difícil

**16.** Dois boxplots são idênticos. Os dados podem ser bem diferentes?

> [!resposta] Ver a resolução
>
> **Podem**. Dentro da caixa, os pontos podem estar espalhados por igual ou juntos em dois montes, um em cada ponta: os cinco números são os mesmos.
>
> A caixa esconde a **forma**. Mostre os pontos junto, se forem poucos.

**17.** O dono de um site mostra: “visitas subiram 50% em março”. Março teve 31 dias, fevereiro, 28, e em 2 dias de março houve uma promoção. O que pedir?

> [!resposta] Ver a resolução
>
> Visitas por **dia**: tire o efeito do tamanho do mês ($\frac{31}{28}$ já dá 11%).
>
> A série diária: 2 dias de pico podem ser tudo.
>
> E o mesmo mês do ano passado.

**18.** Um mapa pinta cada cidade pela taxa de uma doença rara. As mais altas são cidadezinhas. As mais **baixas**, também. Por quê?

> [!resposta] Ver a resolução
>
> Com poucas pessoas, a taxa balança muito: um caso em 500 já é 200 por 100 mil, e zero casos é 0.
>
> O desvio cai com $\sqrt{n}$. As cidades grandes ficam no meio.
>
> Não é o ar do campo, que faz bem e mal: é o **tamanho da amostra**.

**19.** Mude a largura das faixas de um histograma e o desenho muda. Que largura minimiza o erro? Use a regra de Freedman e Diaconis, $\dfrac{2 \cdot IQR}{\sqrt[3]{n}}$, para $IQR = 20$ e $n = 1000$, e explique a raiz cúbica.

> [!resposta] Ver a resolução
>
> $\frac{40}{10} = 4$.
>
> Faixas largas borram: erro proporcional a $h$, e ao quadrado, $h^2$. Faixas finas tremem: erro proporcional a $\frac{1}{nh}$.
>
> O mínimo de $ah^2 + \frac{b}{nh}$ é em $h$ proporcional a $n^{-1/3}$.

**20.** Em um boxplot de dados **normais**, que porcentagem aparece como “atípica”? Em 1.000 dados bons, quantos pontos soltos?

> [!resposta] Ver a resolução
>
> $Q_3 = 0,674\sigma$, $IQR = 1,349\sigma$. Cerca: $0,674 + 1,5 \cdot 1,349 = 2,698\sigma$.
>
> Fora dos dois lados: cerca de **0,7%**.
>
> Uns 7 pontos em mil, sem nada de errado com eles. Ponto fora da caixa é convite para olhar, não para apagar.

## Errou algum? Volte aqui

- **1, 2, 14 e 15:** [Qual gráfico usar](/conceitos/qual-grafico-usar)
- **3, 4, 16 e 20:** [Boxplot](/conceitos/boxplot)
- **6, 9, 10 e 19:** [Histograma](/conceitos/histograma)
- **5, 7, 8, 11, 12, 13, 17 e 18:** [Gráficos que enganam](/conceitos/graficos-que-enganam)
