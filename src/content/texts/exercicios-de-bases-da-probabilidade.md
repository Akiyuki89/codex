> [!analogia] O bolo inteiro
>
> Pense na certeza como um bolo inteiro, 100%. Cada resultado possível leva uma fatia, e as fatias juntas dão o bolo. Quer a chance de um evento? Junte as fatias dele. Quer a chance de ele **não** acontecer? É o que sobrou no prato.

## Fácil

**1.** Um dado comum é lançado. Qual a chance de sair mais que 4?

> [!resposta] Ver a resolução
>
> 5 ou 6: $\frac{2}{6} = \frac{1}{3}$.

**2.** Uma urna tem 3 bolas verdes e 7 azuis. Chance de tirar uma verde?

> [!resposta] Ver a resolução
>
> $\frac{3}{10} = 30\%$

**3.** A chance de chover é 35%. E a de não chover?

> [!resposta] Ver a resolução
>
> $100\% - 35\% = 65\%$

**4.** Duas moedas são lançadas. Escreva o espaço amostral.

> [!resposta] Ver a resolução
>
> $\{CC, CK, KC, KK\}$: quatro resultados iguais em chance.

**5.** Uma chance pode dar $-0,1$? E 1?

> [!resposta] Ver a resolução
>
> Negativa, **nunca**. 1 pode: é a certeza.

## Médio

**6.** Uma carta de baralho é sorteada. Chance de ser rei **ou** de espadas?

> [!resposta] Ver a resolução
>
> 4 reis mais 13 de espadas, menos o rei de espadas, contado duas vezes: 16.
>
> $\frac{16}{52} = \frac{4}{13}$

**7.** Dois dados. Chance de a soma ser 7?

> [!resposta] Ver a resolução
>
> 6 casos em 36: $\frac{1}{6}$

**8.** Três dados são lançados. Chance de sair pelo menos um 6?

> [!resposta] Ver a resolução
>
> Nenhum 6: $\left(\frac{5}{6}\right)^3 = \frac{125}{216}$.
>
> $1 - \frac{125}{216} = \frac{91}{216} \approx 42\%$

**9.** As odds de um time vencer são 2 para 3. Qual a probabilidade?

> [!resposta] Ver a resolução
>
> $\frac{2}{2 + 3} = 40\%$

**10.** De 4 homens e 3 mulheres, dois são sorteados. Chance de serem duas mulheres?

> [!resposta] Ver a resolução
>
> $\frac{\binom{3}{2}}{\binom{7}{2}} = \frac{3}{21} = \frac{1}{7}$

## Difícil

**11.** Dois dados. Chance de os números serem **diferentes** e a soma ser par?

> [!resposta] Ver a resolução
>
> Soma par: 18 casos. Desses, 6 têm números iguais.
>
> $\frac{12}{36} = \frac{1}{3}$

**12.** Qual a chance de acertar as 6 dezenas da Mega-Sena com um jogo simples?

> [!resposta] Ver a resolução
>
> $\binom{60}{6} = 50.063.860$.
>
> Uma em **50 milhões**: menos de $0,000002\%$.

**13.** Um dardo cai ao acaso em um alvo de raio 3. Chance de cair a menos de 1 do centro?

> [!resposta] Ver a resolução
>
> Razão das áreas: $\frac{\pi \cdot 1^2}{\pi \cdot 3^2} = \frac{1}{9}$.
>
> Não é $\frac{1}{3}$: área cresce com o quadrado.

**14.** Cinco cartas de um baralho. Chance de serem todas do **mesmo naipe**?

> [!resposta] Ver a resolução
>
> $\frac{4\binom{13}{5}}{\binom{52}{5}} = \frac{5.148}{2.598.960} \approx 0,2\%$

**15.** $P(A) = 0,6$ e $P(B) = 0,7$. Entre que valores está $P(A \cap B)$?

> [!resposta] Ver a resolução
>
> No máximo, a menor: $0,6$.
>
> $P(A \cup B) \le 1$ obriga $0,6 + 0,7 - P(A \cap B) \le 1$: no mínimo $0,3$.
>
> Entre **0,3 e 0,6**.

## Muito difícil

**16.** Você e um amigo marcam de se encontrar entre 12h e 13h. Cada um chega em um instante ao acaso e espera 15 minutos. Chance de se encontrarem?

> [!resposta] Ver a resolução
>
> Um quadrado de lado 1 hora, com os dois horários. Encontram-se se $|x - y| \le \frac{1}{4}$.
>
> Fora ficam dois triângulos de catetos $\frac{3}{4}$: área $\left(\frac{3}{4}\right)^2 = \frac{9}{16}$.
>
> $1 - \frac{9}{16} = \frac{7}{16} \approx 44\%$

**17.** Um jogador do século 17 comparou: pelo menos um 6 em **4** lançamentos de um dado; ou pelo menos um duplo 6 em **24** lançamentos de dois. Qual é melhor?

> [!resposta] Ver a resolução
>
> $1 - \left(\frac{5}{6}\right)^4 \approx 51,8\%$.
>
> $1 - \left(\frac{35}{36}\right)^{24} \approx 49,1\%$.
>
> O primeiro ganha dinheiro; o segundo perde. A proporção $\frac{4}{6} = \frac{24}{36}$ enganava. Essa dúvida ajudou a criar a teoria das probabilidades.

**18.** Um palito é quebrado em dois pontos ao acaso. Chance de os três pedaços formarem um **triângulo**?

> [!resposta] Ver a resolução
>
> Nenhum pedaço pode ter mais de metade.
>
> No quadrado dos cortes $(x, y)$, com $x < y$: precisa $x < \frac{1}{2}$, $y > \frac{1}{2}$ e $y - x < \frac{1}{2}$.
>
> É um triângulo de área $\frac{1}{8}$, dentro de um de área $\frac{1}{2}$: chance $\frac{1}{4}$.

**19.** Cem pessoas embarcam em um avião de 100 lugares. A primeira perdeu o cartão e senta ao acaso. Cada uma das outras senta no seu lugar ou, se ocupado, em um ao acaso. Chance de a última achar o **seu** livre?

> [!resposta] Ver a resolução
>
> Alguém sem lugar escolhe ao acaso. Só dois lugares decidem a história: o da **primeira** pessoa e o da **última**.
>
> Se ocuparem o da primeira, tudo se arruma. Se ocuparem o da última, ela perde. Qualquer outro só adia.
>
> A cada escolha, os dois têm a mesma chance: $\frac{1}{2}$.

**20.** Uma agulha de comprimento 1 cai em um chão de tábuas de largura 1. Mostre que ela cruza uma linha com chance $\frac{2}{\pi}$.

> [!resposta] Ver a resolução
>
> Seja $d$ a distância do centro à linha mais perto (0 a $\frac{1}{2}$) e $\theta$ o ângulo com ela (0 a $\pi$). Cruza se $d \le \frac{1}{2}\operatorname{sen}\theta$.
>
> Área boa: $\int_0^{\pi} \frac{1}{2}\operatorname{sen}\theta\,d\theta = 1$. Área toda: $\frac{\pi}{2}$.
>
> $\frac{2}{\pi} \approx 64\%$. Jogando agulhas no chão, dá para medir $\pi$: é a agulha de Buffon.

## Errou algum? Volte aqui

- **1, 2, 5 e 12:** [O que é probabilidade](/conceitos/probabilidade)
- **4, 7 e 11:** [Espaço amostral e eventos](/conceitos/espaco-amostral-e-eventos)
- **3 e 15:** [Propriedades da probabilidade](/conceitos/propriedades-da-probabilidade)
- **6:** [Probabilidade da união](/conceitos/probabilidade-da-uniao)
- **8 e 17:** [Probabilidade de pelo menos um](/conceitos/probabilidade-de-pelo-menos-um)
- **9:** [Chance e odds](/conceitos/chance-e-odds)
- **10, 14 e 19:** [Probabilidade com combinatória](/conceitos/probabilidade-com-combinatoria)
- **13, 16, 18 e 20:** [Probabilidade geométrica](/conceitos/probabilidade-geometrica)
