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

## Um exercício feito do começo ao fim

Uma pesquisa que não está na lista: **de 300 alunos sorteados, 120 vão a pé para a escola. Ache o intervalo de 95% para a proporção em toda a rede.**

```conta
Da amostra até o intervalo
\hat{p} = \frac{120}{300} = 0,40 | o centro do intervalo: o que a amostra disse
\hat{p}(1 - \hat{p}) = 0,4 \cdot 0,6 = 0,24 | a variância de uma resposta que vale 0 ou 1
\sqrt{\frac{0,24}{300}} = \sqrt{0,0008} \approx 0,0283 | o erro padrão: quanto a proporção balança de amostra em amostra
1,96 \cdot 0,0283 \approx 0,055 | a margem: 95% das amostras erram menos que isso
0,40 - 0,055 \quad\text{a}\quad 0,40 + 0,055 | some e subtraia a margem
34,5\% \text{ a } 45,5\% | o intervalo: o método acerta em 95 de cada 100 amostras
```

## Fácil

**1.** Média 80, erro padrão 2. Intervalo de 95%?

> [!resposta] Ver a resolução
>
> A margem é $1,96$ erro padrão:
>
> $$
> 1,96 \cdot 2 = 3,92
> $$
>
> $80 - 3,92 = 76,08$ e $80 + 3,92 = 83,92$: de cerca de **76,1** a **83,9**.

**2.** Uma pesquisa dá 44%, com margem de 3 pontos. Qual o intervalo?

> [!resposta] Ver a resolução
>
> Tire e some a margem: $44 - 3 = 41$ e $44 + 3 = 47$.
>
> De **41%** a **47%**. Um candidato que precisa de 50% não está dentro.

**3.** Subir a confiança de 95% para 99% deixa o intervalo mais largo ou mais estreito?

> [!resposta] Ver a resolução
>
> Mais **largo**. Para 99%, o multiplicador passa de 1,96 para 2,58.
>
> Rede maior erra menos o peixe, e diz menos sobre onde ele está.

**4.** Para a margem cair à metade, quantas vezes mais entrevistas?

> [!resposta] Ver a resolução
>
> A margem é proporcional a $\frac{1}{\sqrt{n}}$. Para cair à metade, $\sqrt{n}$ tem de dobrar, e $n$, multiplicar por $2^2$:
>
> **Quatro** vezes.

**5.** O intervalo para a diferença de dois tratamentos vai de 2 a 7. O zero está dentro? O que sugere?

> [!resposta] Ver a resolução
>
> De 2 a 7 só há números positivos: o zero **não** está dentro.
>
> Zero seria “nenhuma diferença”. Como ficou fora, os dados apontam uma diferença real, de 2 a 7 a favor de um lado.

## Médio

**6.** $n = 100$, $\bar{x} = 25$, $s = 5$. Intervalo de 95%?

> [!resposta] Ver a resolução
>
> **Erro padrão:** $\frac{5}{\sqrt{100}} = 0,5$.
>
> **Margem:** $1,96 \cdot 0,5 = 0,98$.
>
> $$
> 25 \pm 0,98
> $$
>
> De **24,0 a 26,0**.

**7.** Margem de erro de uma pesquisa com 1.600 pessoas e resultado perto de 50%?

> [!resposta] Ver a resolução
>
> Com $p = 0,5$, $p(1 - p) = 0,25$, que é o maior valor possível: o pior caso.
>
> $$
> 1,96\sqrt{\frac{0,25}{1600}} = 1,96 \cdot \frac{0,5}{40} = 1,96 \cdot 0,0125
> $$
>
> Dá $0,0245$: cerca de **2,5 pontos**.

**8.** $\sigma = 15$. Quantos dados para uma margem de 3, com 95%?

> [!resposta] Ver a resolução
>
> Escreva a margem e isole $n$:
>
> $$
> 1,96 \cdot \frac{15}{\sqrt{n}} = 3
> $$
>
> $\sqrt{n} = \frac{1,96 \cdot 15}{3} = 9,8$. Ao quadrado: $96,04$.
>
> Com 96 a margem passaria um pouquinho de 3. Arredonde para cima: **97**.

**9.** Nove dados, média 50, $s = 6$. Intervalo de 95%? (t com 8 graus: 2,31)

> [!resposta] Ver a resolução
>
> Poucos dados e desvio estimado: use a t, com $9 - 1 = 8$ graus.
>
> **Erro padrão:** $\frac{6}{\sqrt{9}} = 2$. **Margem:** $2,31 \cdot 2 = 4,62$.
>
> $$
> 50 \pm 4,62
> $$
>
> De **45,4 a 54,6**. Com 1,96 daria de 46,1 a 53,9, estreito demais para tão pouco dado.

**10.** “Há 95% de chance de a média verdadeira estar entre 76 e 84.” O que está errado na frase?

> [!resposta] Ver a resolução
>
> A média verdadeira é um número **fixo**. Ela está entre 76 e 84, ou não está. Não há sorteio nela.
>
> Quem foi sorteada foi a amostra, e com ela o intervalo. Os 95% são do **método**: de cada 100 intervalos feitos assim, uns 95 pegam a média.
>
> O certo: “este intervalo veio de um método que acerta em 95% das vezes”.
>
> Para falar da chance do parâmetro, use a estatística bayesiana, que pede uma crença inicial.

## Difícil

**11.** Dois candidatos têm 42% e 38% na mesma pesquisa de 1.000 pessoas. Ache a margem da **diferença**.

> [!resposta] Ver a resolução
>
> Os dois saem da **mesma** pesquisa: quem vota em um não vota no outro, e as proporções são ligadas. Um voto vale $+1$, $-1$ ou $0$ na diferença.
>
> **Variância de um voto:** a média dos quadrados é $0,42 + 0,38 = 0,80$; o quadrado da média, $0,04^2 = 0,0016$.
>
> **Erro padrão da diferença:**
>
> $$
> \sqrt{\frac{0,80 - 0,0016}{1000}} \approx 0,0283
> $$
>
> **Margem:** $1,96 \cdot 2,83 \approx 5,5$ pontos.
>
> A de cada candidato sozinho é de uns 3 pontos. A da diferença é quase o dobro.
>
> A vantagem é de 4 e a margem, de 5,5: os 4 pontos **não** garantem a liderança.

**12.** Amostra 2, 4, 6. Em um bootstrap, qual a chance de a reamostra ter média 2? E média 4?

> [!resposta] Ver a resolução
>
> Reamostrar é sortear 3 vezes **com** reposição: $3 \cdot 3 \cdot 3 = 27$ listas, todas com a mesma chance.
>
> **Média 2:** a soma tem de ser 6, e o menor número é 2. Só (2, 2, 2): $\frac{1}{27}$.
>
> **Média 4:** soma 12. Serve (4, 4, 4), uma lista, e os números 2, 4, 6 em qualquer ordem, $3! = 6$ listas.
>
> $$
> \frac{1 + 6}{27} = \frac{7}{27} \approx 26\%
> $$

**13.** Em 60 peças, **nenhum** defeito. Que taxa de defeito ainda é possível, com 95% de confiança?

> [!resposta] Ver a resolução
>
> Pergunte: que taxas $p$ ainda tornam “nenhum defeito em 60” não muito raro? A chance disso é $(1 - p)^{60}$. O limite é quando ela cai a 5%:
>
> $$
> (1 - p)^{60} = 0,05
> $$
>
> Tire a raiz 60: $1 - p = 0,05^{1/60} \approx 0,951$. Logo $p \approx 4,9\%$.
>
> **O atalho.** Para $p$ pequeno, $\ln(1 - p) \approx -p$. Então $60p \approx -\ln 0,05 \approx 3$, e $p \approx \frac{3}{60} = 5\%$: a regra dos três.
>
> Nenhum defeito em 60 é compatível com até 5% de defeitos. “Zero” nunca quer dizer impossível.

**14.** Dois intervalos de 95% **se cruzam** um pouco: $10 \pm 2$ e $13 \pm 2$. A diferença pode ser significativa?

> [!resposta] Ver a resolução
>
> **Erro padrão de cada um:** a margem 2 é $1,96$ erro, então $\frac{2}{1,96} \approx 1,02$.
>
> **Erro da diferença:** as variâncias somam: $\sqrt{1,02^2 + 1,02^2} = 1,02\sqrt{2} \approx 1,44$.
>
> $$
> z = \frac{13 - 10}{1,44} \approx 2,08
> $$
>
> Passa de 1,96: **sim**, é significativa, mesmo com os intervalos se cruzando entre 11 e 12.
>
> Por quê: para os intervalos não se cruzarem, a diferença teria de passar de $2 + 2 = 4$. O certo é $2\sqrt{2} \approx 2,8$. Os dois não erram para lados opostos ao mesmo tempo, em geral.
>
> Calcule sempre o intervalo da **diferença**.

**15.** Vinte pesquisas independentes, cada uma com intervalo de 95%. Chance de **todas** acertarem?

> [!resposta] Ver a resolução
>
> Cada uma acerta com $0,95$, e são independentes:
>
> $$
> 0,95^{20} \approx 0,36
> $$
>
> **36%**. É mais provável que pelo menos uma erre: 64%. Em média, erra $20 \cdot 0,05 = 1$.

## Muito difícil

**16.** O tempo de resposta tem cauda longa. Como montar um intervalo para a média usando o logaritmo? O que você obtém ao desfazer?

> [!resposta] Ver a resolução
>
> **Os passos.** Troque cada tempo $x$ por $\ln x$: a cauda encolhe, e a média dos logaritmos é quase normal. Faça o intervalo ali. Depois aplique $e^{(\cdot)}$ nas duas pontas.
>
> **O que volta.** A média dos logaritmos, desfeita, é:
>
> $$
> e^{\frac{\ln x_1 + \cdots + \ln x_n}{n}} = \sqrt[n]{x_1 \cdots x_n}
> $$
>
> É a média **geométrica**, e não a comum.
>
> Exemplo com 1, 10 e 100: a comum é 37. Pelo logaritmo, $\sqrt[3]{1000} = 10$.
>
> Se os logaritmos forem simétricos, a geométrica é a mediana, que conta bem o tempo de uma pessoa típica. Mas para o tempo **total** do sistema, é a comum que vale. Diga qual é.

**17.** Deduza o intervalo de Wilson: resolva $|\hat{p} - p| \le z\sqrt{\frac{p(1 - p)}{n}}$ em $p$. Use com 0 acertos em 10 e $z = 1,96$.

> [!resposta] Ver a resolução
>
> **Eleve ao quadrado**, para tirar o módulo e a raiz:
>
> $$
> n(\hat{p} - p)^2 \le z^2p(1 - p)
> $$
>
> **Ponha $\hat{p} = 0$:** $np^2 \le z^2p - z^2p^2$.
>
> **Junte os $p^2$:** $(n + z^2)p^2 \le z^2p$. Para $p > 0$, divida por $p$:
>
> $$
> p \le \frac{z^2}{n + z^2}
> $$
>
> **Os números:** $z^2 = 3,84$ e $\frac{3,84}{13,84} \approx 0,28$. O intervalo vai de **0 a 28%**.
>
> A fórmula comum daria $0 \pm 1,96\sqrt{\frac{0 \cdot 1}{10}} = 0 \pm 0$: certeza de zero, com 10 tentativas. Um absurdo.
>
> Ela põe o $\hat{p}$ onde devia estar o $p$. Wilson resolve a equação de verdade.

**18.** Mostre que, em uma amostra de $n$, cada dado fica fora de uma reamostra do bootstrap com chance perto de 37%. Para que servem os que ficam de fora?

> [!resposta] Ver a resolução
>
> **Em um sorteio**, um dado certo fica de fora com chance $1 - \frac{1}{n}$.
>
> **Nos $n$ sorteios**, com reposição:
>
> $$
> \left(1 - \frac{1}{n}\right)^n \to e^{-1} \approx 0,368
> $$
>
> Com $n = 10$ já dá $0,349$; com $n = 100$, $0,366$.
>
> Cerca de **37%** ficam de fora de cada reamostra.
>
> **Para que servem:** de **prova**. Um modelo ajustado na reamostra nunca os viu, e o erro neles é honesto. É como as florestas aleatórias medem o próprio erro, sem separar dados à parte.

**19.** Ache um intervalo para a **mediana** com 10 dados em ordem, sem supor nenhuma forma. Qual a confiança de “do 2º ao 9º”?

> [!resposta] Ver a resolução
>
> Seja $m$ a mediana verdadeira. Cada dado cai abaixo dela com chance $\frac{1}{2}$, qualquer que seja a forma. Então o número de dados abaixo de $m$ é uma binomial com $n = 10$.
>
> **Quando “do 2º ao 9º” falha?** Se $m$ está antes do 2º dado: no máximo 1 ficou abaixo. Ou se está depois do 9º: pelo menos 9 ficaram abaixo.
>
> **Chance de 0 ou 1:** $\frac{1 + 10}{1024} = \frac{11}{1024}$. De 9 ou 10, a mesma, por simetria.
>
> $$
> \frac{22}{1024} \approx 2,1\%
> $$
>
> Confiança: $100 - 2,1 =$ **97,9%**.
>
> Nada se supôs sobre a forma: nem normal, nem simétrica. Só que a variável seja contínua, para não haver empates.

**20.** Uma pesquisa por internet tem 1 milhão de respostas, mas quem apoia A responde 1,1 vez mais que os outros. Se a verdade é 50%, o que ela acha? Que amostra sorteada seria igual de boa?

> [!resposta] Ver a resolução
>
> **O que ela acha.** Em 200 pessoas, 100 apoiam A. Para cada 100 respostas dos outros, vêm 110 dos de A:
>
> $$
> \frac{110}{210} \approx 52,4\%
> $$
>
> **A margem anunciada**, com 1 milhão: $1,96\sqrt{\frac{0,25}{1.000.000}} \approx 0,1$ ponto. O intervalo vai de 52,3% a 52,5%, e a verdade é 50%. Erra por 2,4 pontos **com toda a confiança**.
>
> **Uma amostra sorteada igual de boa** tem erro padrão de 2,4 pontos:
>
> $$
> \frac{0,25}{n} = 0,0238^2
> $$
>
> $n \approx 440$.
>
> Um milhão de respostas tortas vale o mesmo que **440** sorteadas. Mais respostas diminuem a variância, e não mexem no viés.

## Errou algum? Volte aqui

- **1, 3, 5, 6, 10, 13, 14, 15, 16, 17 e 19:** [Intervalo de confiança](/conceitos/intervalo-de-confianca)
- **2, 7, 11 e 20:** [Margem de erro das pesquisas](/conceitos/margem-de-erro-das-pesquisas)
- **4 e 8:** [Tamanho da amostra](/conceitos/tamanho-da-amostra)
- **9:** [Intervalo com a t de Student](/conceitos/intervalo-com-a-t-de-student)
- **12 e 18:** [Bootstrap](/conceitos/bootstrap-em-estatistica)
