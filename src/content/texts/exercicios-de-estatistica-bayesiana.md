> [!analogia] O palpite do pescador
>
> O pescador velho olha o céu e já tem um palpite: 70% de chance de chuva. Aí sente o vento virar. Não joga o palpite fora nem ignora o vento: **junta** os dois. Com mais sinais, ajusta de novo. Quem nunca muda de ideia não é teimoso só com os outros: é cego para os dados.

```figura
titulo: A crença depois dos dados
plano: -0.05 1.08 -0.5 5
controle: k 0 10 7 1
leitura: {k} acertos em 10; média da crença {(k+1)/12}
curva neutro: 1 0 1
curva verde: gama(12)/(gama(k+1)*gama(11-k))*x^k*(1-x)^(10-k) 0 1
segmento ambar: (k+1)/12 0 (k+1)/12 4.4
```

## Fácil

**1.** As odds eram 1 para 4, e a pista tem fator 8. Quais as novas odds?

> [!resposta] Ver a resolução
>
> $\frac{1}{4} \cdot 8 = 2$: **2 para 1**.

**2.** E a probabilidade?

> [!resposta] Ver a resolução
>
> $\frac{2}{3} \approx 67\%$

**3.** Crença Beta(1, 1), e vieram 3 acertos e 1 erro. Nova crença?

> [!resposta] Ver a resolução
>
> Beta(**4**, **2**)

**4.** Qual a média dela?

> [!resposta] Ver a resolução
>
> $\frac{4}{6} = \frac{2}{3}$

**5.** Um fator de Bayes igual a 1 diz o quê?

> [!resposta] Ver a resolução
>
> Que a pista **não ajuda**: ela é igualmente comum nos dois casos.

## Médio

**6.** Duas moedas em um saco: uma justa e uma com 80% de cara. Você tira uma e sai cara. Chance de ser a viciada?

> [!resposta] Ver a resolução
>
> Pesos: $0,5$ e $0,8$. $\frac{0,8}{1,3} \approx 62\%$

**7.** E se saírem três caras seguidas?

> [!resposta] Ver a resolução
>
> Razão: $1,6^3 = 4,096$.
>
> $\frac{4,096}{5,096} \approx 80\%$

**8.** Priori normal com média 100 e desvio 10. Uma medida deu 120, com desvio 10. Posteriori?

> [!resposta] Ver a resolução
>
> Precisões iguais: média no meio, **110**.
>
> Variância $\frac{1}{0,01 + 0,01} = 50$: desvio $\approx 7,1$.

**9.** Dois vendedores: um com 5 estrelas em 2 avaliações, outro com 90% positivas em 200. Compare pela média da Beta, partindo de (1, 1).

> [!resposta] Ver a resolução
>
> Primeiro: $\frac{3}{4} = 75\%$. Segundo: $\frac{181}{202} \approx 90\%$.
>
> O **segundo**.

**10.** Um filtro tem odds iniciais de 1 para 1. As palavras têm razões 5, 0,2 e 3. Chance de spam?

> [!resposta] Ver a resolução
>
> $5 \cdot 0,2 \cdot 3 = 3$: $\frac{3}{4} = 75\%$

## Difícil

**11.** Com priori Beta(1, 1) e 7 acertos em 10, compare a média, a moda da posteriori e a máxima verossimilhança.

> [!resposta] Ver a resolução
>
> Beta(8, 4): média $\frac{8}{12} \approx 0,67$; moda $\frac{7}{10} = 0,7$.
>
> Máxima verossimilhança: $0,7$, igual à **moda**, porque a priori era plana.

**12.** Posteriori normal, média 5, desvio 2. Chance de o efeito ser positivo?

> [!resposta] Ver a resolução
>
> $P(Z > -2,5) \approx 99,4\%$. A estatística bayesiana pode responder isto; o valor-p, não.

**13.** Ache a chance de o **próximo** ser acerto, tendo crença Beta($a$, $b$). E a de os **dois** próximos serem?

> [!resposta] Ver a resolução
>
> Um: $\frac{a}{a + b}$.
>
> Dois: depois do primeiro, a crença vira Beta($a + 1$, $b$): $\frac{a}{a + b} \cdot \frac{a + 1}{a + b + 1}$.
>
> Maior que o quadrado da primeira: um acerto aumenta a fé no outro.

**14.** Priori Beta(20, 20) contra Beta(1, 1), e vieram 16 acertos em 20. Ache as médias. E com 1.600 em 2.000?

> [!resposta] Ver a resolução
>
> 20 dados: $\frac{36}{60} = 0,60$ e $\frac{17}{22} \approx 0,77$: discordam.
>
> 2.000: $\frac{1620}{2040} \approx 0,794$ e $\frac{1601}{2002} \approx 0,800$.
>
> Muitos dados **apagam** a priori.

**15.** Uma testemunha acerta a cor de um táxi em 80% das vezes, e disse “azul”. Na cidade, 15% são azuis e 85% verdes. Chance de ser azul?

> [!resposta] Ver a resolução
>
> Azul e disse azul: $0,15 \cdot 0,8 = 0,12$. Verde e disse azul: $0,85 \cdot 0,2 = 0,17$.
>
> $\frac{0,12}{0,29} \approx 41\%$: mais provável que fosse **verde**! Quase todo mundo esquece os 15%.

## Muito difícil

**16.** Compare $H_1$: “a moeda tem $p$ qualquer, uniforme” com $H_0$: “$p = \frac{1}{2}$”, para 6 caras em 10.

> [!resposta] Ver a resolução
>
> Em $H_1$: $\int_0^1 \binom{10}{6}p^6(1 - p)^4\,dp = \frac{1}{11} \approx 0,091$.
>
> Em $H_0$: $\frac{210}{1024} \approx 0,205$.
>
> Fator $\approx 0,44$: os dados **apoiam** a moeda justa, mais de 2 para 1. $H_1$ paga por prometer qualquer coisa: é a navalha de Occam, em conta.

**17.** Com priori Beta($a$, $b$) e $k$ acertos em $n$, mostre que a média da posteriori é uma **mistura** da priori com os dados.

> [!resposta] Ver a resolução
>
> $\frac{a + k}{a + b + n} = w \cdot \frac{a}{a + b} + (1 - w)\frac{k}{n}$, com $w = \frac{a + b}{a + b + n}$.
>
> A priori vale por $a + b$ dados imaginários. É um cabo de guerra, e $n$ cresce.

**18.** Dez jogadores têm taxas reais com média 0,26 e desvio 0,02. Um deles acertou 0,40 em 45 tentativas. Estime a taxa real dele.

> [!resposta] Ver a resolução
>
> Variância do acaso: $\frac{0,26 \cdot 0,74}{45} \approx 0,0043$; das taxas: $0,0004$.
>
> Peso dos dados: $\frac{0,0004}{0,0004 + 0,0043} \approx 0,086$.
>
> $0,26 + 0,086 \cdot 0,14 \approx 0,272$.
>
> Quase tudo foi **sorte**. Encolher para a média do grupo erra menos.

**19.** Site A: crença Beta(3, 2). Site B: Beta(2, 2). Ache a chance de A ser melhor que B.

> [!resposta] Ver a resolução
>
> $P(A > B) = \int_0^1 12x^2(1 - x) \cdot F_B(x)\,dx$, com $F_B(x) = 3x^2 - 2x^3$.
>
> $12\int_0^1 (3x^4 - 5x^5 + 2x^6)\,dx = 12\left(\frac{3}{5} - \frac{5}{6} + \frac{2}{7}\right) = \frac{22}{35} \approx 63\%$.
>
> É a pergunta que o dono do site quer fazer: uma chance direta.

**20.** Você procura um objeto em 2 caixas, com chances 0,7 e 0,3. Quando está na caixa 1, uma busca o acha com chance 0,5; na caixa 2, com 0,9. Procurou na 1 e não achou. Onde procurar agora?

> [!resposta] Ver a resolução
>
> Caixa 1: $0,7 \cdot 0,5 = 0,35$. Caixa 2: $0,3$. Total 0,65: chances $\approx 0,54$ e $0,46$.
>
> Chance de **achar**: $0,54 \cdot 0,5 = 0,27$ e $0,46 \cdot 0,9 = 0,42$.
>
> Vá para a **2**, mesmo sendo menos provável. Assim já se acharam navios e aviões no fundo do mar.

## Errou algum? Volte aqui

- **1, 5 e 16:** [Fator de Bayes](/conceitos/fator-de-bayes)
- **2, 6, 7, 15, 18 e 20:** [Estatística bayesiana](/conceitos/estatistica-bayesiana)
- **3, 4, 9, 13, 14 e 17:** [Atualizar uma taxa com a beta](/conceitos/atualizar-uma-taxa-com-a-beta)
- **8, 11 e 19:** [Priori, verossimilhança e posteriori](/conceitos/priori-verossimilhanca-e-posteriori)
- **10:** [Filtro de spam com Bayes](/conceitos/filtro-de-spam-com-bayes)
- **12:** [Intervalo de credibilidade](/conceitos/intervalo-de-credibilidade)
