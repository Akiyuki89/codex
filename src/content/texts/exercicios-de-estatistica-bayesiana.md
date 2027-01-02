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

## Um exercício feito do começo ao fim

Um caso que não está na lista: **em 1% das noites alguém tenta entrar na loja. O alarme toca em 95% dessas noites e em 2% das noites comuns. Tocou. Qual a chance de ser invasão?**

```conta
Atualizar a crença com odds
1 : 99 | as odds de antes: 1 noite de invasão para 99 comuns
\frac{0,95}{0,02} = 47,5 | o fator da pista: o alarme é 47,5 vezes mais comum em invasão
\frac{1}{99} \cdot 47,5 \approx 0,48 | odds novas = odds antigas vezes o fator
\frac{0,48}{1 + 0,48} \approx 0,324 | de odds para chance: parte sobre o total das partes
10.000 \to 100 \cdot 0,95 = 95 | prova real em 10 mil noites: 95 alarmes de invasão
9.900 \cdot 0,02 = 198 | e 198 alarmes falsos
\frac{95}{95 + 198} \approx 32\% | o mesmo: a chance subiu de 1% para 32%, e ainda é mais provável ser falso
```

## Fácil

**1.** As odds eram 1 para 4, e a pista tem fator 8. Quais as novas odds?

> [!resposta] Ver a resolução
>
> Com odds, atualizar é multiplicar:
>
> $$
> \frac{1}{4} \cdot 8 = 2
> $$
>
> **2 para 1**: a hipótese que era menos provável passou na frente.

**2.** E a probabilidade?

> [!resposta] Ver a resolução
>
> Odds de 2 para 1 são 2 partes a favor em 3 partes ao todo:
>
> $$
> \frac{2}{2 + 1} = \frac{2}{3} \approx 67\%
> $$

**3.** Crença Beta(1, 1), e vieram 3 acertos e 1 erro. Nova crença?

> [!resposta] Ver a resolução
>
> Na Beta, cada acerto soma 1 no primeiro número, e cada erro, 1 no segundo:
>
> $$
> 1 + 3 = 4 \qquad 1 + 1 = 2
> $$
>
> Beta(**4**, **2**).

**4.** Qual a média dela?

> [!resposta] Ver a resolução
>
> A média da Beta($a$, $b$) é $\frac{a}{a + b}$:
>
> $$
> \frac{4}{4 + 2} = \frac{2}{3}
> $$
>
> Nos dados puros, $\frac{3}{4}$. A crença inicial puxou um pouco para o meio.

**5.** Um fator de Bayes igual a 1 diz o quê?

> [!resposta] Ver a resolução
>
> O fator é a razão entre a chance da pista em uma hipótese e na outra. Se dá 1, ela é igualmente comum nos dois casos.
>
> Multiplicar as odds por 1 não muda nada: a pista **não ajuda**.

## Médio

**6.** Duas moedas em um saco: uma justa e uma com 80% de cara. Você tira uma e sai cara. Chance de ser a viciada?

> [!resposta] Ver a resolução
>
> As moedas têm a mesma chance de sair do saco. O que distingue é a chance de dar cara: $0,5$ na justa e $0,8$ na viciada.
>
> $$
> \frac{0,5 \cdot 0,8}{0,5 \cdot 0,8 + 0,5 \cdot 0,5} = \frac{0,8}{1,3} \approx 62\%
> $$
>
> O $\frac{1}{2}$ do saco está em todos os termos e corta.

**7.** E se saírem três caras seguidas?

> [!resposta] Ver a resolução
>
> Cada cara multiplica as odds por $\frac{0,8}{0,5} = 1,6$. Começou em 1 para 1. Três caras:
>
> $$
> 1,6 \cdot 1,6 \cdot 1,6 = 4,096
> $$
>
> De odds para chance: $\frac{4,096}{1 + 4,096} \approx 0,80$.
>
> **80%**. Cada pista sozinha é fraca, e elas se acumulam.

**8.** Priori normal com média 100 e desvio 10. Uma medida deu 120, com desvio 10. Posteriori?

> [!resposta] Ver a resolução
>
> Na normal, trabalhe com a **precisão**, que é 1 sobre a variância: $\frac{1}{10^2} = 0,01$ para a crença e $0,01$ para a medida.
>
> **Média:** pesada pelas precisões, que são iguais: $\frac{100 + 120}{2} = 110$.
>
> **Precisão nova:** somam, $0,02$. Variância:
>
> $$
> \frac{1}{0,02} = 50
> $$
>
> Desvio $\sqrt{50} \approx 7,1$. Menor que 10: duas fontes dão mais certeza que uma.

**9.** Dois vendedores: um com 5 estrelas em 2 avaliações, outro com 90% positivas em 200. Compare pela média da Beta, partindo de (1, 1).

> [!resposta] Ver a resolução
>
> Parta de Beta(1, 1) nos dois: um acerto e um erro imaginários.
>
> **Primeiro:** 2 positivas: Beta(3, 1), média $\frac{3}{4} = 75\%$.
>
> **Segundo:** 180 positivas e 20 negativas: Beta(181, 21), média $\frac{181}{202} \approx 90\%$.
>
> O **segundo**. Duas avaliações perfeitas dizem pouco.

**10.** Um filtro tem odds iniciais de 1 para 1. As palavras têm razões 5, 0,2 e 3. Chance de spam?

> [!resposta] Ver a resolução
>
> Cada palavra multiplica as odds pela sua razão. Supondo que as palavras são independentes:
>
> $$
> 1 \cdot 5 \cdot 0,2 \cdot 3 = 3
> $$
>
> 3 para 1: $\frac{3}{4} = 75\%$.
>
> A segunda palavra, com razão menor que 1, falou a favor da mensagem boa.

## Difícil

**11.** Com priori Beta(1, 1) e 7 acertos em 10, compare a média, a moda da posteriori e a máxima verossimilhança.

> [!resposta] Ver a resolução
>
> **Posteriori:** $1 + 7 = 8$ e $1 + 3 = 4$: Beta(8, 4).
>
> **Média:** $\frac{8}{12} \approx 0,67$.
>
> **Moda**, o ponto mais alto: $\frac{a - 1}{a + b - 2} = \frac{7}{10} = 0,7$.
>
> **Máxima verossimilhança:** $\frac{7}{10} = 0,7$.
>
> As duas últimas coincidem porque a priori era plana: multiplicar por uma constante não muda onde está o topo.

**12.** Posteriori normal, média 5, desvio 2. Chance de o efeito ser positivo?

> [!resposta] Ver a resolução
>
> O zero está a $\frac{0 - 5}{2} = -2,5$ desvios da média. Ser positivo é estar acima dele:
>
> $$
> P(Z > -2,5) = P(Z < 2,5) \approx 0,994
> $$
>
> **99,4%**. É uma frase sobre o efeito, dita diretamente. O valor-p não responde a isso: ele fala dos dados, supondo que o efeito é zero.

**13.** Ache a chance de o **próximo** ser acerto, tendo crença Beta($a$, $b$). E a de os **dois** próximos serem?

> [!resposta] Ver a resolução
>
> **O próximo.** Não se sabe $p$, e a chance é a média da crença:
>
> $$
> \frac{a}{a + b}
> $$
>
> **Os dois próximos.** Um de cada vez. Depois do primeiro acerto, a crença passa a Beta($a + 1$, $b$), e a média dela é $\frac{a + 1}{a + b + 1}$. Multiplique:
>
> $$
> \frac{a}{a + b} \cdot \frac{a + 1}{a + b + 1}
> $$
>
> **É maior que o quadrado da primeira**, porque $\frac{a + 1}{a + b + 1} > \frac{a}{a + b}$: um acerto aumenta a fé no outro.
>
> Exemplo com Beta(1, 1): $\frac{1}{2} \cdot \frac{2}{3} = \frac{1}{3}$, e não $\frac{1}{4}$.

**14.** Priori Beta(20, 20) contra Beta(1, 1), e vieram 16 acertos em 20. Ache as médias. E com 1.600 em 2.000?

> [!resposta] Ver a resolução
>
> Some acertos e erros em cada priori.
>
> **20 dados** (16 e 4): Beta(36, 24), média $\frac{36}{60} = 0,60$; e Beta(17, 5), média $\frac{17}{22} \approx 0,77$. **Discordam** bastante.
>
> **2.000 dados** (1.600 e 400): $\frac{1620}{2040} \approx 0,794$ e $\frac{1601}{2002} \approx 0,800$. Quase iguais.
>
> A Beta(20, 20) vale por 40 dados imaginários. São muitos perto de 20, e poucos perto de 2.000.
>
> Muitos dados **apagam** a priori. Com poucos, ela manda, e é preciso defendê-la.

**15.** Uma testemunha acerta a cor de um táxi em 80% das vezes, e disse “azul”. Na cidade, 15% são azuis e 85% verdes. Chance de ser azul?

> [!resposta] Ver a resolução
>
> Há dois jeitos de a testemunha dizer “azul”.
>
> **Era azul e ela acertou:** $0,15 \cdot 0,8 = 0,12$.
>
> **Era verde e ela errou:** $0,85 \cdot 0,2 = 0,17$.
>
> $$
> \frac{0,12}{0,12 + 0,17} = \frac{0,12}{0,29} \approx 41\%
> $$
>
> Mais provável que fosse **verde**, mesmo com a testemunha acertando 80% das vezes!
>
> Em 100 táxis: 12 azuis bem vistos contra 17 verdes confundidos. Quase todo mundo esquece os 15%.

## Muito difícil

**16.** Compare $H_1$: “a moeda tem $p$ qualquer, uniforme” com $H_0$: “$p = \frac{1}{2}$”, para 6 caras em 10.

> [!resposta] Ver a resolução
>
> Compare a chance que cada hipótese dava para “6 caras em 10”.
>
> **$H_0$**, com $p = \frac{1}{2}$: $\binom{10}{6}\frac{1}{1024} = \frac{210}{1024} \approx 0,205$.
>
> **$H_1$**, com $p$ qualquer: tire a média em todos os $p$:
>
> $$
> \int_0^1 \binom{10}{6}p^6(1 - p)^4\,dp = \frac{1}{11} \approx 0,091
> $$
>
> Dá $\frac{1}{11}$ porque, com $p$ uniforme, os 11 resultados, de 0 a 10 caras, ficam igualmente prováveis.
>
> **O fator:** $\frac{0,091}{0,205} \approx 0,44$. Os dados **apoiam** a moeda justa, mais de 2 para 1.
>
> $H_1$ poderia explicar qualquer coisa, e por isso espalhou a aposta. Quem promete tudo ganha pouco quando acerta: é a navalha de Occam, em conta.

**17.** Com priori Beta($a$, $b$) e $k$ acertos em $n$, mostre que a média da posteriori é uma **mistura** da priori com os dados.

> [!resposta] Ver a resolução
>
> A posteriori é Beta($a + k$, $b + n - k$). A média dela:
>
> $$
> \frac{a + k}{a + b + n}
> $$
>
> **Separe a fração em duas:** $\frac{a}{a + b + n} + \frac{k}{a + b + n}$.
>
> **Faça aparecer a média da priori** na primeira: multiplique em cima e embaixo por $a + b$. Na segunda, por $n$:
>
> $$
> \frac{a + b}{a + b + n} \cdot \frac{a}{a + b} + \frac{n}{a + b + n} \cdot \frac{k}{n}
> $$
>
> Os dois pesos somam 1: é uma **mistura** da priori com os dados.
>
> A priori vale por $a + b$ dados imaginários. É um cabo de guerra, e o lado dos dados cresce com $n$.
>
> Exemplo: Beta(2, 2) com 8 acertos em 10: $\frac{4}{14} \cdot 0,5 + \frac{10}{14} \cdot 0,8 = \frac{10}{14} \approx 0,71$.

**18.** Dez jogadores têm taxas reais com média 0,26 e desvio 0,02. Um deles acertou 0,40 em 45 tentativas. Estime a taxa real dele.

> [!resposta] Ver a resolução
>
> O 0,40 tem duas partes: o talento dele e a sorte em 45 tentativas.
>
> **Variância da sorte:** $\frac{0,26 \cdot 0,74}{45} \approx 0,0043$.
>
> **Variância do talento** entre os jogadores: $0,02^2 = 0,0004$.
>
> **O peso dos dados** é a parte que é talento:
>
> $$
> \frac{0,0004}{0,0004 + 0,0043} \approx 0,086
> $$
>
> **A estimativa:** saia da média do grupo e ande só 8,6% da distância, que é $0,40 - 0,26 = 0,14$:
>
> $$
> 0,26 + 0,086 \cdot 0,14 \approx 0,272
> $$
>
> Quase tudo foi **sorte**: jogadores mudam pouco entre si, e 45 tentativas balançam muito. Encolher para a média do grupo erra menos.

**19.** Site A: crença Beta(3, 2). Site B: Beta(2, 2). Ache a chance de A ser melhor que B.

> [!resposta] Ver a resolução
>
> A é melhor se $B$ fica abaixo do valor de $A$. Para cada $x$ possível de $A$, multiplique a densidade dele pela chance de $B$ ser menor.
>
> **Densidade de A**, Beta(3, 2): $12x^2(1 - x)$.
>
> **Acumulada de B**, Beta(2, 2): a densidade é $6x(1 - x)$, e a integral de 0 a $x$ é $3x^2 - 2x^3$.
>
> $$
> P(A > B) = \int_0^1 12x^2(1 - x)(3x^2 - 2x^3)\,dx
> $$
>
> **Multiplique:** $(x^2 - x^3)(3x^2 - 2x^3) = 3x^4 - 5x^5 + 2x^6$.
>
> **Integre:** $12\left(\frac{3}{5} - \frac{5}{6} + \frac{2}{7}\right)$. Com denominador 210: $\frac{126 - 175 + 60}{210} = \frac{11}{210}$. Vezes 12: $\frac{132}{210} = \frac{22}{35}$.
>
> Cerca de **63%**. É a pergunta que o dono do site quer fazer: uma chance direta. E 63% é pouco para decidir.

**20.** Você procura um objeto em 2 caixas, com chances 0,7 e 0,3. Quando está na caixa 1, uma busca o acha com chance 0,5; na caixa 2, com 0,9. Procurou na 1 e não achou. Onde procurar agora?

> [!resposta] Ver a resolução
>
> **Atualize a crença.** “Procurei na 1 e não achei” pode ser:
>
> Está na 1 e a busca falhou: $0,7 \cdot 0,5 = 0,35$. Está na 2: $0,3 \cdot 1 = 0,3$. Total $0,65$.
>
> $$
> \frac{0,35}{0,65} \approx 0,54 \qquad \frac{0,3}{0,65} \approx 0,46
> $$
>
> A caixa 1 caiu de 0,7 para 0,54, e ainda é a mais provável.
>
> **Mas onde há mais chance de achar?** Estar lá **e** a busca funcionar:
>
> Caixa 1: $0,54 \cdot 0,5 = 0,27$. Caixa 2: $0,46 \cdot 0,9 \approx 0,42$.
>
> Vá para a **2**. O que conta não é onde é mais provável estar, e sim onde é mais provável **encontrar**.
>
> Assim já se acharam navios e aviões no fundo do mar: o mapa é refeito a cada busca sem resultado.

## Errou algum? Volte aqui

- **1, 5 e 16:** [Fator de Bayes](/conceitos/fator-de-bayes)
- **2, 6, 7, 15, 18 e 20:** [Estatística bayesiana](/conceitos/estatistica-bayesiana)
- **3, 4, 9, 13, 14 e 17:** [Atualizar uma taxa com a beta](/conceitos/atualizar-uma-taxa-com-a-beta)
- **8, 11 e 19:** [Priori, verossimilhança e posteriori](/conceitos/priori-verossimilhanca-e-posteriori)
- **10:** [Filtro de spam com Bayes](/conceitos/filtro-de-spam-com-bayes)
- **12:** [Intervalo de credibilidade](/conceitos/intervalo-de-credibilidade)
