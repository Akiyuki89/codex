> [!analogia] O caranguejo na praia
>
> A cada segundo, um passo para a esquerda ou para a direita, ao acaso. Onde ele estará em uma hora? Ninguém sabe. Mas **a que distância**, mais ou menos, isso se sabe: a raiz do número de passos. Os processos aleatórios são assim: o caminho é segredo, o comportamento não é.

## Um exercício feito do começo ao fim

Uma pergunta que não está na lista: **uma máquina que funciona hoje quebra amanhã com chance 0,1. Quebrada, é consertada no dia seguinte com chance 0,5. Que fração dos dias ela funciona, com o passar do tempo?**

```conta
O equilíbrio entre sair e voltar
f = \text{fração dos dias em que funciona} | dê nome ao que procura; quebrada fica $1 - f$
0,1 \cdot f | a parte dos dias em que ela sai de “funciona”
0,5 \cdot (1 - f) | a parte em que ela volta
0,1f = 0,5(1 - f) | no equilíbrio, o que sai é igual ao que entra
0,6f = 0,5 | abra o parêntese e some $0,5f$ dos dois lados
f = \frac{5}{6} \approx 83\% | funciona 5 dias em cada 6
\tfrac{5}{6} \cdot 0,9 + \tfrac{1}{6} \cdot 0,5 = \tfrac{5}{6} | prova real: um dia depois, a fração é a mesma
```

## Fácil

**1.** Um passeio de 100 passos de tamanho 1. Qual a distância típica do começo?

> [!resposta] Ver a resolução
>
> Cada passo é $+1$ ou $-1$: média 0 e variância 1. São 100 passos independentes, e as variâncias somam: 100.
>
> $$
> \sqrt{100} = 10
> $$
>
> Não é 100, porque idas e voltas se cancelam, e não é 0, porque não se cancelam exatamente.

**2.** Chegam 6 pessoas por hora (Poisson). Tempo médio entre duas chegadas?

> [!resposta] Ver a resolução
>
> Seis pessoas em 60 minutos:
>
> $$
> \frac{60}{6} = 10 \text{ minutos}
> $$
>
> É a média. As esperas são exponenciais: muitas curtas e algumas bem longas.

**3.** Uma loja recebe 20 pessoas por hora, e cada uma fica meia hora. Quantas há dentro, em média?

> [!resposta] Ver a resolução
>
> Lei de Little: quantos há dentro = quantos chegam por hora × quanto tempo cada um fica. Use a mesma unidade, horas:
>
> $$
> 20 \cdot 0,5 = 10
> $$
>
> Confira: quem está dentro agora chegou na última meia hora, e nela chegaram 10.

**4.** Quantos bits de surpresa tem um resultado de chance $\frac{1}{8}$?

> [!resposta] Ver a resolução
>
> A surpresa é $\log_2\frac{1}{p}$: quantas perguntas de sim ou não são precisas.
>
> $$
> \log_2 8 = 3
> $$
>
> Porque $2^3 = 8$: com três “metades” você acha 1 entre 8.

**5.** Em um jogo justo, você tem 80. Qual a média da próxima rodada?

> [!resposta] Ver a resolução
>
> Jogo justo: ganhar e perder se equilibram, e a média do que vem é o que você já tem.
>
> Apostando 10 meio a meio: $\frac{90 + 70}{2} = 80$.
>
> Média **80**. Isso se chama martingal.

## Médio

**6.** Todo dia, sol segue sol com 0,8 e chuva segue chuva com 0,6. Hoje faz sol. Chance de sol **depois de amanhã**?

> [!resposta] Ver a resolução
>
> Há dois caminhos para sol em dois dias.
>
> **Sol amanhã e sol depois:** $0,8 \cdot 0,8 = 0,64$.
>
> **Chuva amanhã e sol depois:** sol vira chuva com $0,2$, e chuva vira sol com $1 - 0,6 = 0,4$: $0,2 \cdot 0,4 = 0,08$.
>
> $$
> 0,64 + 0,08 = 0,72 = 72\%
> $$

**7.** Na mesma cidade, que fração dos dias tem sol, com o passar do tempo?

> [!resposta] Ver a resolução
>
> Seja $s$ a fração de dias de sol. No equilíbrio, as trocas de sol para chuva empatam com as de chuva para sol:
>
> $$
> 0,2s = 0,4(1 - s)
> $$
>
> $0,2s = 0,4 - 0,4s$, então $0,6s = 0,4$ e $s = \frac{2}{3}$.
>
> Prova real: $\frac{2}{3} \cdot 0,8 + \frac{1}{3} \cdot 0,4 = \frac{2}{3}$.

**8.** Passageiros chegam a 12 por hora. Chance de chegarem exatamente 2 em 10 minutos?

> [!resposta] Ver a resolução
>
> Ajuste a média ao tempo: 12 por hora são $12 \cdot \frac{10}{60} = 2$ em 10 minutos.
>
> $$
> P(2) = e^{-2} \cdot \frac{2^2}{2!} = 2e^{-2} \approx 27\%
> $$

**9.** Um caixa atende 10 por hora, e chegam 8 por hora (exponenciais). Quantas pessoas no sistema, e quanto tempo cada uma fica?

> [!resposta] Ver a resolução
>
> É a fila M/M/1. A taxa de atendimento é $\mu = 10$, e a de chegada, $\lambda = 8$.
>
> $$
> \frac{\lambda}{\mu - \lambda} = \frac{8}{10 - 8} = 4 \text{ pessoas}
> $$
>
> **O tempo**, por Little: pessoas = chegadas × tempo. Então $4 = 8 \cdot T$, e $T = \frac{1}{2}$ hora.
>
> Cada um fica **30 minutos**, embora o atendimento leve 6. O resto é fila, porque as chegadas vêm em blocos.

**10.** Ache a entropia de um sorteio com chances $\frac{1}{2}, \frac{1}{4}, \frac{1}{4}$.

> [!resposta] Ver a resolução
>
> Some chance vezes surpresa. As surpresas são $\log_2 2 = 1$, $\log_2 4 = 2$ e $2$.
>
> $$
> \frac{1}{2} \cdot 1 + \frac{1}{4} \cdot 2 + \frac{1}{4} \cdot 2 = 1,5
> $$
>
> **1,5 bit** por sorteio. Um código que faz isso: 0, 10 e 11.

## Difícil

**11.** Na fila do exercício 9, as chegadas sobem de 8 para 9 por hora. O que acontece?

> [!resposta] Ver a resolução
>
> Troque $\lambda$ por 9 na mesma fórmula:
>
> $$
> \frac{9}{10 - 9} = 9 \text{ pessoas}
> $$
>
> **Tempo:** $\frac{9}{9} = 1$ hora. Antes eram 4 pessoas e meia hora.
>
> Foram 12% a mais de gente, e o tempo **dobrou**. O que manda é a folga $\mu - \lambda$, que caiu de 2 para 1. Perto do limite, a fila explode.

**12.** Um passeio começa em 0. Chance de voltar a 0 no passo 6?

> [!resposta] Ver a resolução
>
> Para voltar a 0 em 6 passos, são 3 para um lado e 3 para o outro. Escolha quais são os da direita: $\binom{6}{3} = 20$.
>
> Caminhos ao todo: $2^6 = 64$.
>
> $$
> \frac{20}{64} = \frac{5}{16} \approx 31\%
> $$

**13.** Em um processo de Poisson, chegou exatamente 1 pessoa entre 0 e 10 minutos. Qual a distribuição do instante em que ela chegou?

> [!resposta] Ver a resolução
>
> Ache a chance de ela ter chegado antes de $t$, sabendo que chegou exatamente uma em 10 minutos.
>
> **Em cima:** uma chegada até $t$, $\lambda te^{-\lambda t}$, e nenhuma depois, $e^{-\lambda(10 - t)}$. O produto é $\lambda te^{-10\lambda}$.
>
> **Embaixo:** uma chegada em 10 minutos, $10\lambda e^{-10\lambda}$.
>
> $$
> \frac{\lambda te^{-10\lambda}}{10\lambda e^{-10\lambda}} = \frac{t}{10}
> $$
>
> Essa é a acumulada da **uniforme** de 0 a 10. Nenhum minuto é especial.

**14.** $B(t)$ é um movimento browniano. Ache $\text{Cov}(B(2), B(5))$ e a correlação.

> [!resposta] Ver a resolução
>
> Separe o caminho: $B(5) = B(2) + D$, em que $D$ é o que acontece de 2 a 5, independente do passado.
>
> **Covariância:**
>
> $$
> \text{Cov}(B(2), B(2) + D) = \text{Var}(B(2)) + 0 = 2
> $$
>
> No browniano, a variância é o próprio tempo.
>
> **Correlação:** divida pelos desvios, $\sqrt{2}$ e $\sqrt{5}$:
>
> $$
> \frac{2}{\sqrt{2} \cdot \sqrt{5}} = \frac{2}{\sqrt{10}} \approx 0,63
> $$
>
> O trecho em comum, de 0 a 2, é o que liga os dois.

**15.** Duas filas com um caixa cada, recebendo 4 por hora e atendendo 5; ou **um** caixa duas vezes mais rápido, com a fila toda. Compare o tempo.

> [!resposta] Ver a resolução
>
> O tempo no sistema é $\frac{1}{\mu - \lambda}$.
>
> **Separadas:** cada fila recebe 4 e atende 5: $\frac{1}{5 - 4} = 1$ hora.
>
> **Junto:** o caixa rápido atende $2 \cdot 5 = 10$ e recebe $4 + 4 = 8$: $\frac{1}{10 - 8} = \frac{1}{2}$ hora.
>
> **Metade** do tempo, com a mesma capacidade total. Nas filas separadas, um caixa às vezes fica parado enquanto o outro sofre. Juntando tudo, isso não acontece.

## Muito difícil

**16.** Um sapo está no degrau 1 de uma escada de 0 a 4. A cada salto, sobe ou desce um, meio a meio; em 0 e em 4 ele para. Quantos saltos dura, em média? Use que $S_n^2 - n$ é um martingal.

> [!resposta] Ver a resolução
>
> Seja $S_n$ o degrau e $T$ o número de saltos até parar.
>
> **Onde ele para.** $S_n$ é martingal: a média do degrau não muda, e começou em 1. No fim ele vale 4 com chance $p$, ou 0: $4p = 1$, e $p = \frac{1}{4}$.
>
> **Quanto dura.** $S_n^2 - n$ também não muda em média. No começo: $1^2 - 0 = 1$.
>
> No fim: $\frac{1}{4} \cdot 4^2 + \frac{3}{4} \cdot 0 - E(T) = 4 - E(T)$.
>
> $$
> 4 - E(T) = 1
> $$
>
> $E(T) = 3$ **saltos**.
>
> Confira por equações: do 1, $e_1 = 1 + \frac{e_2}{2}$; do 2, por simetria, $e_2 = 1 + e_1$. Junte: $e_1 = 1 + \frac{1 + e_1}{2}$, e $e_1 = 3$.

**17.** Um macaco digita letras ao acaso, entre só A e B. Quanto tempo, em média, até aparecer ABA? Use apostadores.

> [!resposta] Ver a resolução
>
> **Os apostadores.** A cada letra, entra um novo com 1 real e aposta que sai A. Se ganha, tem 2 e aposta tudo em B. Se ganha, tem 4 e aposta em A. Se ganha, tem 8. Errou, sai sem nada.
>
> **Jogo justo.** A média do dinheiro que entrou é igual à média do que está na mesa no fim. Se demora $T$ letras, entraram $T$ reais.
>
> **O que há na mesa quando sai ABA:**
>
> Quem entrou 3 letras atrás acertou tudo: **8**.
>
> Quem entrou 2 letras atrás apostou em A, e saiu B: 0.
>
> Quem entrou agora viu o último A: **2**.
>
> $$
> E(T) = 8 + 2 = 10
> $$
>
> Em média, **10 letras**. O 2 a mais vem de ABA terminar como começa: são as sobreposições da palavra com ela mesma que contam. Para ABB seriam 8.

**18.** Uma moeda viciada dá cara com $p$. Mostre que a entropia é máxima com $p = \frac{1}{2}$.

> [!resposta] Ver a resolução
>
> A entropia é chance vezes surpresa, somada nos dois lados:
>
> $$
> H = -p\log_2 p - (1 - p)\log_2(1 - p)
> $$
>
> **Derive.** As partes que sobram de derivar os logaritmos se cancelam, e fica:
>
> $$
> H' = \log_2\frac{1 - p}{p}
> $$
>
> **Iguale a zero.** O logaritmo é zero quando o que está dentro é 1: $1 - p = p$, e $p = \frac{1}{2}$.
>
> **É máximo:** antes de $\frac{1}{2}$, a fração passa de 1 e $H'$ é positiva; depois, é negativa. Sobe e desce.
>
> O valor é $\frac{1}{2} \cdot 1 + \frac{1}{2} \cdot 1 = 1$ bit. Com $p = 0,9$ seria $0,47$. A moeda justa é a mais difícil de adivinhar.

**19.** Você tem 12 moedas; uma é falsa, mais leve **ou** mais pesada. Mostre pela entropia que são precisas pelo menos 3 pesagens em uma balança de pratos.

> [!resposta] Ver a resolução
>
> **Quantas situações.** A falsa pode ser qualquer das 12, e mais leve ou mais pesada: $12 \cdot 2 = 24$.
>
> **Quanto uma pesagem conta.** Há 3 respostas: desce a esquerda, desce a direita, ou fica igual. No máximo $\log_2 3 \approx 1,58$ bit.
>
> **Quanto é preciso saber:** $\log_2 24 \approx 4,58$ bits.
>
> $$
> \frac{4,58}{1,58} \approx 2,9
> $$
>
> Menos de 3 pesagens não chega. Em contagem: 2 pesagens dão $3 \cdot 3 = 9$ respostas, e $9 < 24$; 3 dão $27 \ge 24$.
>
> Pelo menos **3**. A conta só prova o mínimo; que 3 bastam, mostra-se exibindo as pesagens, e a primeira é 4 contra 4.

**20.** Mostre que um passeio em linha reta volta ao começo **com certeza**, mas que a espera média é infinita.

> [!resposta] Ver a resolução
>
> **Chance de estar em 0 no passo $2n$:** metade dos passos para cada lado, $\frac{\binom{2n}{n}}{4^n}$. Para $n$ grande, é perto de $\frac{1}{\sqrt{\pi n}}$.
>
> **Número médio de voltas:** some essas chances em todos os $n$. Como $\frac{1}{\sqrt{n}}$ cai devagar demais, a soma é **infinita**.
>
> **Então volta com certeza.** Suponha uma chance $q > 0$ de nunca mais voltar. A cada vez que está em 0, ele escapa com chance $q$, e o número médio de voltas seria $\frac{1 - q}{q}$, finito. Contradiz. Logo $q = 0$.
>
> **E a espera média?** Ela é a soma das chances de **ainda não** ter voltado. Um fato de contagem: a chance de não ter voltado até $2n$ é a mesma $\frac{\binom{2n}{n}}{4^n}$.
>
> Confira com $n = 1$: não ter voltado em 2 passos é andar duas vezes para o mesmo lado, $\frac{2}{4} = \frac{\binom{2}{1}}{4}$.
>
> A soma é de novo infinita: a espera **média** é infinita.
>
> Volta sempre, e a média das esperas não existe como número: umas poucas são tão longas que nenhuma média aguenta.

## Errou algum? Volte aqui

- **1, 12 e 20:** [Passeio aleatório](/conceitos/passeio-aleatorio)
- **2, 8 e 13:** [Processo de Poisson](/conceitos/processo-de-poisson)
- **3, 9, 11 e 15:** [Filas e a lei de Little](/conceitos/filas-e-lei-de-little)
- **4, 10, 18 e 19:** [Entropia: medir a surpresa](/conceitos/entropia-e-surpresa)
- **5, 16 e 17:** [Martingais: o jogo justo](/conceitos/martingais)
- **6 e 7:** [Cadeias de Markov](/conceitos/cadeias-de-markov)
- **14:** [Movimento browniano](/conceitos/movimento-browniano)
