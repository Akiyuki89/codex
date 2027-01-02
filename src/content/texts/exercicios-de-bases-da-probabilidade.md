> [!analogia] O bolo inteiro
>
> Pense na certeza como um bolo inteiro, 100%. Cada resultado possível leva uma fatia, e as fatias juntas dão o bolo. Quer a chance de um evento? Junte as fatias dele. Quer a chance de ele **não** acontecer? É o que sobrou no prato.

## Um exercício feito do começo ao fim

Um problema que não está na lista: **dois dados são lançados. Qual a chance de o maior dos dois ser exatamente 4?**

```conta
Contar tudo, contar os bons, dividir
6 \cdot 6 = 36 | todos os resultados (primeiro, segundo); cada um tem a mesma chance
4 \cdot 4 = 16 | os dois até 4: o maior é **no máximo** 4
3 \cdot 3 = 9 | os dois até 3: aqui o maior não chega a 4
16 - 9 = 7 | sobram os que têm pelo menos um 4 e nada acima
P = \frac{7}{36} \approx 19\% | bons sobre total
3 + 3 + 1 = 7 | prova real: 4 só no primeiro dado, 3 casos; só no segundo, 3; nos dois, 1
```

## Fácil

**1.** Um dado comum é lançado. Qual a chance de sair mais que 4?

> [!resposta] Ver a resolução
>
> Os 6 lados têm a mesma chance. Mais que 4 são o 5 e o 6: 2 bons.
>
> $$
> \frac{2}{6} = \frac{1}{3} \approx 33\%
> $$

**2.** Uma urna tem 3 bolas verdes e 7 azuis. Chance de tirar uma verde?

> [!resposta] Ver a resolução
>
> Ao todo são $3 + 7 = 10$ bolas, e 3 são verdes. Cada bola tem a mesma chance:
>
> $$
> \frac{3}{10} = 30\%
> $$
>
> O erro comum é $\frac{3}{7}$, que compara verdes com azuis, e não com o total.

**3.** A chance de chover é 35%. E a de não chover?

> [!resposta] Ver a resolução
>
> Chover e não chover cobrem tudo, sem se misturar: as duas chances somam 100%.
>
> $$
> 100\% - 35\% = 65\%
> $$

**4.** Duas moedas são lançadas. Escreva o espaço amostral.

> [!resposta] Ver a resolução
>
> Para cada resultado da primeira (C ou K) há dois da segunda: $2 \cdot 2 = 4$.
>
> $\{CC, CK, KC, KK\}$. Cada um tem chance $\frac{1}{4}$.
>
> CK e KC são diferentes: em um, a cara saiu na primeira moeda; no outro, na segunda. Por isso uma cara e uma coroa tem chance $\frac{2}{4}$, e não $\frac{1}{3}$.

**5.** Uma chance pode dar $-0,1$? E 1?

> [!resposta] Ver a resolução
>
> Chance é bons sobre total. Os bons são de zero até todos, então a fração fica entre 0 e 1.
>
> Negativa, **nunca**: não há menos de zero casos bons. **1 pode**: todos os casos são bons, é a certeza. Exemplo: sair menos que 7 em um dado, $\frac{6}{6}$.

## Médio

**6.** Uma carta de baralho é sorteada. Chance de ser rei **ou** de espadas?

> [!resposta] Ver a resolução
>
> São 4 reis e 13 cartas de espadas: $4 + 13 = 17$. O rei de espadas está nas duas listas e foi contado duas vezes. Tire uma: 16.
>
> $$
> \frac{16}{52} = \frac{4}{13} \approx 31\%
> $$
>
> Divida em cima e embaixo por 4 para simplificar.

**7.** Dois dados. Chance de a soma ser 7?

> [!resposta] Ver a resolução
>
> São $6 \cdot 6 = 36$ pares. Somam 7: $(1,6), (2,5), (3,4), (4,3), (5,2), (6,1)$.
>
> $$
> \frac{6}{36} = \frac{1}{6}
> $$
>
> É a soma mais provável: seja qual for o primeiro dado, há sempre um número do segundo que completa 7.

**8.** Três dados são lançados. Chance de sair pelo menos um 6?

> [!resposta] Ver a resolução
>
> “Pelo menos um” é o contrário de “nenhum”. Conte o contrário.
>
> Em um dado, não sair 6 tem chance $\frac{5}{6}$. Nos três, sem um influenciar o outro:
>
> $$
> \left(\frac{5}{6}\right)^3 = \frac{125}{216}
> $$
>
> Tire de 1: $\frac{216 - 125}{216} = \frac{91}{216} \approx 42\%$.
>
> Somar $\frac{1}{6}$ três vezes daria 50%, e está errado: conta duas vezes os casos com dois 6.

**9.** As odds de um time vencer são 2 para 3. Qual a probabilidade?

> [!resposta] Ver a resolução
>
> Odds de 2 para 3 quer dizer: a cada 5 partes, 2 são de vencer e 3 de perder.
>
> $$
> \frac{2}{2 + 3} = \frac{2}{5} = 40\%
> $$
>
> Prova real: perder é 60%, e $\frac{40}{60} = \frac{2}{3}$.

**10.** De 4 homens e 3 mulheres, dois são sorteados. Chance de serem duas mulheres?

> [!resposta] Ver a resolução
>
> Duplas possíveis: $\binom{7}{2} = \frac{7 \cdot 6}{2} = 21$. Duplas de mulheres: $\binom{3}{2} = 3$.
>
> $$
> \frac{3}{21} = \frac{1}{7} \approx 14\%
> $$
>
> **Por outro caminho**, uma de cada vez: a primeira é mulher, $\frac{3}{7}$; a segunda também, $\frac{2}{6}$. $\frac{3}{7} \cdot \frac{2}{6} = \frac{1}{7}$.

## Difícil

**11.** Dois dados. Chance de os números serem **diferentes** e a soma ser par?

> [!resposta] Ver a resolução
>
> A soma é par quando os dois são pares ou os dois são ímpares: $3 \cdot 3 + 3 \cdot 3 = 18$ casos.
>
> Desses, tire os que têm números iguais: $(1,1), (2,2), \ldots, (6,6)$, 6 casos, todos com soma par.
>
> $$
> \frac{18 - 6}{36} = \frac{12}{36} = \frac{1}{3}
> $$

**12.** Qual a chance de acertar as 6 dezenas da Mega-Sena com um jogo simples?

> [!resposta] Ver a resolução
>
> O sorteio tira 6 de 60, e a ordem não importa:
>
> $$
> \binom{60}{6} = \frac{60 \cdot 59 \cdot 58 \cdot 57 \cdot 56 \cdot 55}{720}
> $$
>
> $= 50.063.860$. Um jogo simples tem só um desses.
>
> A chance é $\frac{1}{50.063.860}$: uma em **50 milhões**, menos de $0,000002\%$.

**13.** Um dardo cai ao acaso em um alvo de raio 3. Chance de cair a menos de 1 do centro?

> [!resposta] Ver a resolução
>
> O dardo cai em qualquer ponto com a mesma chance, então compare **áreas**.
>
> Alvo todo: $\pi \cdot 3^2 = 9\pi$. Parte boa: $\pi \cdot 1^2 = \pi$.
>
> $$
> \frac{\pi}{9\pi} = \frac{1}{9} \approx 11\%
> $$
>
> Não é $\frac{1}{3}$: o raio é um terço, mas a área cresce com o quadrado.

**14.** Cinco cartas de um baralho. Chance de serem todas do **mesmo naipe**?

> [!resposta] Ver a resolução
>
> Mãos possíveis: $\binom{52}{5} = 2.598.960$.
>
> Boas: escolha o naipe, 4 jeitos, e 5 das 13 cartas dele, $\binom{13}{5} = 1.287$. Total: $4 \cdot 1.287 = 5.148$.
>
> $$
> \frac{5.148}{2.598.960} \approx 0,00198
> $$
>
> Cerca de $0,2\%$, uma vez a cada 505 mãos.

**15.** $P(A) = 0,6$ e $P(B) = 0,7$. Entre que valores está $P(A \cap B)$?

> [!resposta] Ver a resolução
>
> **No máximo.** A parte comum está dentro de $A$ e dentro de $B$, e não passa da menor: $0,6$. Acontece quando $A$ está inteiro em $B$.
>
> **No mínimo.** Use a fórmula da união, que não passa de 1:
>
> $$
> 0,6 + 0,7 - P(A \cap B) \le 1
> $$
>
> $1,3 - P(A \cap B) \le 1$, então $P(A \cap B) \ge 0,3$. As duas fatias somam 130%: 30% têm de se sobrepor.
>
> Entre **0,3 e 0,6**.

## Muito difícil

**16.** Você e um amigo marcam de se encontrar entre 12h e 13h. Cada um chega em um instante ao acaso e espera 15 minutos. Chance de se encontrarem?

> [!resposta] Ver a resolução
>
> Meça em horas. Os dois horários, $x$ e $y$, formam um ponto em um quadrado de lado 1, todo igual em chance. 15 minutos são $\frac{1}{4}$.
>
> Encontram-se se $\lvert x - y \rvert \le \frac{1}{4}$: uma faixa em volta da diagonal.
>
> Conte o que fica **fora**. São dois triângulos retângulos, nos cantos, com catetos $1 - \frac{1}{4} = \frac{3}{4}$. Juntos formam um quadrado de lado $\frac{3}{4}$:
>
> $$
> \left(\frac{3}{4}\right)^2 = \frac{9}{16}
> $$
>
> Dentro: $1 - \frac{9}{16} = \frac{7}{16} \approx 44\%$.

**17.** Um jogador do século 17 comparou: pelo menos um 6 em **4** lançamentos de um dado; ou pelo menos um duplo 6 em **24** lançamentos de dois. Qual é melhor?

> [!resposta] Ver a resolução
>
> Nos dois jogos, conte o contrário: não sair nenhuma vez.
>
> **Um dado, 4 vezes:** não sai 6 com chance $\left(\frac{5}{6}\right)^4 = \frac{625}{1296} \approx 0,482$. Sai pelo menos um: $51,8\%$.
>
> **Dois dados, 24 vezes:** o duplo 6 é 1 caso em 36. Não sai com chance $\left(\frac{35}{36}\right)^{24} \approx 0,509$. Sai pelo menos um: $49,1\%$.
>
> O primeiro passa de metade e ganha dinheiro. O segundo fica abaixo e perde.
>
> A proporção $\frac{4}{6} = \frac{24}{36}$ enganava: ela conta quantos se espera em média, e não a chance de ter pelo menos um. Essa dúvida ajudou a criar a teoria das probabilidades.

**18.** Um palito é quebrado em dois pontos ao acaso. Chance de os três pedaços formarem um **triângulo**?

> [!resposta] Ver a resolução
>
> O palito mede 1. Os cortes são $x < y$, e os pedaços, $x$, $\ y - x$ e $1 - y$.
>
> Três pedaços fecham um triângulo quando cada um é menor que a soma dos outros dois. Como a soma é 1, cada um tem de ser **menor que $\frac{1}{2}$**.
>
> Isso dá: $x < \frac{1}{2}$; $\ y - x < \frac{1}{2}$; e $1 - y < \frac{1}{2}$, ou seja, $y > \frac{1}{2}$.
>
> No desenho, os pontos com $x < y$ formam um triângulo de área $\frac{1}{2}$. As três condições recortam dentro dele o triângulo de cantos $\left(0, \frac{1}{2}\right)$, $\left(\frac{1}{2}, \frac{1}{2}\right)$ e $\left(\frac{1}{2}, 1\right)$: área $\frac{1}{2} \cdot \frac{1}{2} \cdot \frac{1}{2} = \frac{1}{8}$.
>
> $$
> \frac{1/8}{1/2} = \frac{1}{4}
> $$

**19.** Cem pessoas embarcam em um avião de 100 lugares. A primeira perdeu o cartão e senta ao acaso. Cada uma das outras senta no seu lugar ou, se ocupado, em um ao acaso. Chance de a última achar o **seu** livre?

> [!resposta] Ver a resolução
>
> Comece pequeno. **Com 2 pessoas:** a primeira senta ao acaso em um de 2 lugares. A última acha o seu com chance $\frac{1}{2}$.
>
> **Com 100.** Sempre que alguém acha o lugar ocupado, escolhe ao acaso. Há três tipos de escolha.
>
> O lugar da **primeira** pessoa: a confusão acaba, e todos os seguintes acham o seu, inclusive a última.
>
> O lugar da **última**: ela perde.
>
> O lugar de **outra** pessoa: a confusão passa para ela, e a história recomeça com menos gente.
>
> Em cada sorteio, o lugar da primeira e o da última têm a mesma chance de sair. Um dos dois acaba saindo antes do fim, e por simetria é $\frac{1}{2}$ para cada.
>
> Resposta: $\frac{1}{2}$. Com 3 pessoas: $\frac{1}{3}$ (lugar certo) $+ \frac{1}{3} \cdot \frac{1}{2}$ (senta no da segunda) $= \frac{1}{2}$.

**20.** Uma agulha de comprimento 1 cai em um chão de tábuas de largura 1. Mostre que ela cruza uma linha com chance $\frac{2}{\pi}$.

> [!resposta] Ver a resolução
>
> Só importam duas coisas: a distância $d$ do centro da agulha à linha mais perto, de 0 a $\frac{1}{2}$, e o ângulo $\theta$ com a linha, de 0 a $\pi$. Cada par tem a mesma chance: um retângulo de área $\frac{1}{2} \cdot \pi = \frac{\pi}{2}$.
>
> Metade da agulha mede $\frac{1}{2}$ e sobe $\frac{1}{2}\operatorname{sen}\theta$ na direção da linha. Ela **cruza** se $d \le \frac{1}{2}\operatorname{sen}\theta$.
>
> A área boa fica embaixo dessa curva:
>
> $$
> \int_0^{\pi} \frac{1}{2}\operatorname{sen}\theta\, d\theta = \frac{1}{2}\big[-\cos\theta\big]_0^{\pi} = \frac{1}{2}(1 + 1) = 1
> $$
>
> A chance é a razão das áreas:
>
> $$
> \frac{1}{\pi/2} = \frac{2}{\pi} \approx 64\%
> $$
>
> Jogando agulhas no chão e contando, dá para medir $\pi$: é a agulha de Buffon.

## Errou algum? Volte aqui

- **1, 2, 5 e 12:** [O que é probabilidade](/conceitos/probabilidade)
- **4, 7 e 11:** [Espaço amostral e eventos](/conceitos/espaco-amostral-e-eventos)
- **3 e 15:** [Propriedades da probabilidade](/conceitos/propriedades-da-probabilidade)
- **6:** [Probabilidade da união](/conceitos/probabilidade-da-uniao)
- **8 e 17:** [Probabilidade de pelo menos um](/conceitos/probabilidade-de-pelo-menos-um)
- **9:** [Chance e odds](/conceitos/chance-e-odds)
- **10, 14 e 19:** [Probabilidade com combinatória](/conceitos/probabilidade-com-combinatoria)
- **13, 16, 18 e 20:** [Probabilidade geométrica](/conceitos/probabilidade-geometrica)
