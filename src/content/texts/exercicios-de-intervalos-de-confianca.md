> [!analogia] A rede e o peixe
>
> O peixe está parado no fundo, e você não o vê. Você joga a **rede**. Com 95% de confiança, 95 de cada 100 jogadas pegam o peixe. Depois de jogar, ou pegou ou não pegou: o peixe não se mexe, quem se mexeu foi a rede. O intervalo de confiança é a rede.

```figura
titulo: Mais dados, rede menor
plano: -4 4 -0.6 2
eixos: x
controle: n 1 100 4 1
leitura: n = {n}; meia largura {1.96/n^0.5}
segmento ambar: -1.96/n^0.5 1 1.96/n^0.5 1
segmento ambar: -1.96/n^0.5 0.8 -1.96/n^0.5 1.2
segmento ambar: 1.96/n^0.5 0.8 1.96/n^0.5 1.2
ponto verde: 0 1
```

## Fácil

**1.** Média 80, erro padrão 2. Intervalo de 95%?

> [!resposta] Ver a resolução
>
> $80 \pm 1,96 \cdot 2$: de cerca de **76,1** a **83,9**.

**2.** Uma pesquisa dá 44%, com margem de 3 pontos. Qual o intervalo?

> [!resposta] Ver a resolução
>
> De **41%** a **47%**.

**3.** Subir a confiança de 95% para 99% deixa o intervalo mais largo ou mais estreito?

> [!resposta] Ver a resolução
>
> Mais **largo**: rede maior para errar menos.

**4.** Para a margem cair à metade, quantas vezes mais entrevistas?

> [!resposta] Ver a resolução
>
> **Quatro**.

**5.** O intervalo para a diferença de dois tratamentos vai de 2 a 7. O zero está dentro? O que sugere?

> [!resposta] Ver a resolução
>
> **Não** está: os dados apontam uma diferença real.

## Médio

**6.** $n = 100$, $\bar{x} = 25$, $s = 5$. Intervalo de 95%?

> [!resposta] Ver a resolução
>
> Erro $0,5$: $25 \pm 0,98$, de 24,0 a 26,0.

**7.** Margem de erro de uma pesquisa com 1.600 pessoas e resultado perto de 50%?

> [!resposta] Ver a resolução
>
> $1,96\sqrt{\frac{0,25}{1600}} = 1,96 \cdot 0,0125 \approx 2,5$ pontos

**8.** $\sigma = 15$. Quantos dados para uma margem de 3, com 95%?

> [!resposta] Ver a resolução
>
> $\left(\frac{1,96 \cdot 15}{3}\right)^2 = 9,8^2 = 96,04$: **97**, sempre para cima.

**9.** Nove dados, média 50, $s = 6$. Intervalo de 95%? (t com 8 graus: 2,31)

> [!resposta] Ver a resolução
>
> $50 \pm 2,31 \cdot 2$: de 45,4 a 54,6

**10.** “Há 95% de chance de a média verdadeira estar entre 76 e 84.” O que está errado na frase?

> [!resposta] Ver a resolução
>
> A média verdadeira é fixa: está ou não está.
>
> Os 95% são do **método**: de cada 100 intervalos assim, uns 95 acertam. (Para falar de chance do parâmetro, use a estatística bayesiana.)

## Difícil

**11.** Dois candidatos têm 42% e 38% na mesma pesquisa de 1.000 pessoas. Ache a margem da **diferença**.

> [!resposta] Ver a resolução
>
> $\text{Var} = \frac{p_1 + p_2 - (p_1 - p_2)^2}{n} = \frac{0,80 - 0,0016}{1000}$: erro $\approx 2,83$ pontos.
>
> Margem $\approx 5,5$: quase o dobro da margem de cada um. Os 4 pontos **não** garantem a liderança.

**12.** Amostra 2, 4, 6. Em um bootstrap, qual a chance de a reamostra ter média 2? E média 4?

> [!resposta] Ver a resolução
>
> $\frac{1}{27}$: só com (2, 2, 2).
>
> Média 4, soma 12: (2, 4, 6) em $3! = 6$ ordens, mais (4, 4, 4): $\frac{7}{27}$

**13.** Em 60 peças, **nenhum** defeito. Que taxa de defeito ainda é possível, com 95% de confiança?

> [!resposta] Ver a resolução
>
> $(1 - p)^{60} = 0,05$: $p \approx 4,9\%$.
>
> Atalho: $\frac{3}{n} = 5\%$. É a regra dos três. “Zero” nunca quer dizer impossível.

**14.** Dois intervalos de 95% **se cruzam** um pouco: $10 \pm 2$ e $13 \pm 2$. A diferença pode ser significativa?

> [!resposta] Ver a resolução
>
> Erros padrão: cerca de 1,02 cada. Diferença: 3, com erro $1,02\sqrt{2} \approx 1,44$.
>
> $\frac{3}{1,44} \approx 2,08 > 1,96$: **sim**.
>
> Olhar se os intervalos se cruzam é rigoroso demais. Calcule o da diferença.

**15.** Vinte pesquisas independentes, cada uma com intervalo de 95%. Chance de **todas** acertarem?

> [!resposta] Ver a resolução
>
> $0,95^{20} \approx 36\%$. É mais provável que pelo menos uma erre.

## Muito difícil

**16.** O tempo de resposta tem cauda longa. Como montar um intervalo para a média usando o logaritmo? O que você obtém ao desfazer?

> [!resposta] Ver a resolução
>
> Faça o intervalo da média de $\ln x$ e aplique $e^{(\cdot)}$ nas pontas.
>
> Volta um intervalo para a média **geométrica** (que é a mediana, se o log for simétrico), e não para a média comum.
>
> Diga qual é, para não confundir.

**17.** Deduza o intervalo de Wilson: resolva $|\hat{p} - p| \le z\sqrt{\frac{p(1 - p)}{n}}$ em $p$. Use com 0 acertos em 10 e $z = 1,96$.

> [!resposta] Ver a resolução
>
> Ao quadrado: $n(\hat{p} - p)^2 \le z^2p(1 - p)$.
>
> Com $\hat{p} = 0$: $np^2 \le z^2p - z^2p^2$, então $0 \le p \le \frac{z^2}{n + z^2}$.
>
> $\frac{3,84}{13,84} \approx 28\%$.
>
> A fórmula comum daria $0 \pm 0$, um absurdo: ela usa o $\hat{p}$ onde devia estar o $p$.

**18.** Mostre que, em uma amostra de $n$, cada dado fica fora de uma reamostra do bootstrap com chance perto de 37%. Para que servem os que ficam de fora?

> [!resposta] Ver a resolução
>
> $\left(1 - \frac{1}{n}\right)^n \to e^{-1} \approx 0,368$.
>
> Servem de **prova**: o modelo treinado na reamostra nunca os viu. É como as florestas aleatórias medem o próprio erro.

**19.** Ache um intervalo para a **mediana** com 10 dados em ordem, sem supor nenhuma forma. Qual a confiança de “do 2º ao 9º”?

> [!resposta] Ver a resolução
>
> Cada dado cai abaixo da mediana com $\frac{1}{2}$: binomial.
>
> Falha se no máximo 1 ou no mínimo 9 ficam abaixo: $\frac{2(1 + 10)}{1024} \approx 2,1\%$.
>
> Confiança **97,9%**, para qualquer distribuição contínua.

**20.** Uma pesquisa por internet tem 1 milhão de respostas, mas quem apoia A responde 1,1 vez mais que os outros. Se a verdade é 50%, o que ela acha? Que amostra sorteada seria igual de boa?

> [!resposta] Ver a resolução
>
> $\frac{1,1}{2,1} \approx 52,4\%$, com margem de 0,1: erra por 2,4 pontos **com toda a confiança**.
>
> Uma sorteada com desvio de 2,4 pontos: $\frac{0,25}{n} = 0,024^2$, $n \approx 440$.
>
> Um milhão de respostas tortas vale o mesmo que 440 sorteadas.

## Errou algum? Volte aqui

- **1, 3, 5, 6, 10, 13, 14, 15, 16, 17 e 19:** [Intervalo de confiança](/conceitos/intervalo-de-confianca)
- **2, 7, 11 e 20:** [Margem de erro das pesquisas](/conceitos/margem-de-erro-das-pesquisas)
- **4 e 8:** [Tamanho da amostra](/conceitos/tamanho-da-amostra)
- **9:** [Intervalo com a t de Student](/conceitos/intervalo-com-a-t-de-student)
- **12 e 18:** [Bootstrap](/conceitos/bootstrap-em-estatistica)
