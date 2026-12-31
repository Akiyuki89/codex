> [!analogia] O caranguejo na praia
>
> A cada segundo, um passo para a esquerda ou para a direita, ao acaso. Onde ele estará em uma hora? Ninguém sabe. Mas **a que distância**, mais ou menos, isso se sabe: a raiz do número de passos. Os processos aleatórios são assim: o caminho é segredo, o comportamento não é.

## Fácil

**1.** Um passeio de 100 passos de tamanho 1. Qual a distância típica do começo?

> [!resposta] Ver a resolução
>
> $\sqrt{100} = 10$

**2.** Chegam 6 pessoas por hora (Poisson). Tempo médio entre duas chegadas?

> [!resposta] Ver a resolução
>
> $\frac{60}{6} = 10$ minutos

**3.** Uma loja recebe 20 pessoas por hora, e cada uma fica meia hora. Quantas há dentro, em média?

> [!resposta] Ver a resolução
>
> Little: $20 \cdot 0,5 = 10$

**4.** Quantos bits de surpresa tem um resultado de chance $\frac{1}{8}$?

> [!resposta] Ver a resolução
>
> $\log_2 8 = 3$

**5.** Em um jogo justo, você tem 80. Qual a média da próxima rodada?

> [!resposta] Ver a resolução
>
> **80**: é um martingal.

## Médio

**6.** Todo dia, sol segue sol com 0,8 e chuva segue chuva com 0,6. Hoje faz sol. Chance de sol **depois de amanhã**?

> [!resposta] Ver a resolução
>
> Sol, sol: $0,64$. Chuva, sol: $0,2 \cdot 0,4 = 0,08$.
>
> $72\%$

**7.** Na mesma cidade, que fração dos dias tem sol, com o passar do tempo?

> [!resposta] Ver a resolução
>
> O que sai do sol é o que entra: $0,2s = 0,4(1 - s)$.
>
> $s = \frac{2}{3}$

**8.** Passageiros chegam a 12 por hora. Chance de chegarem exatamente 2 em 10 minutos?

> [!resposta] Ver a resolução
>
> $\lambda = 2$: $e^{-2} \cdot \frac{4}{2} \approx 27\%$

**9.** Um caixa atende 10 por hora, e chegam 8 por hora (exponenciais). Quantas pessoas no sistema, e quanto tempo cada uma fica?

> [!resposta] Ver a resolução
>
> $\frac{\lambda}{\mu - \lambda} = \frac{8}{2} = 4$ pessoas.
>
> Little: $\frac{4}{8}$ de hora, 30 minutos.

**10.** Ache a entropia de um sorteio com chances $\frac{1}{2}, \frac{1}{4}, \frac{1}{4}$.

> [!resposta] Ver a resolução
>
> $\frac{1}{2} \cdot 1 + \frac{1}{4} \cdot 2 + \frac{1}{4} \cdot 2 = 1,5$ bit

## Difícil

**11.** Na fila do exercício 9, as chegadas sobem de 8 para 9 por hora. O que acontece?

> [!resposta] Ver a resolução
>
> $\frac{9}{1} = 9$ pessoas, 1 hora cada.
>
> Mais 12% de gente **dobrou** o tempo. Perto do limite, a fila explode.

**12.** Um passeio começa em 0. Chance de voltar a 0 no passo 6?

> [!resposta] Ver a resolução
>
> Três para cada lado: $\frac{\binom{6}{3}}{64} = \frac{20}{64} \approx 31\%$.

**13.** Em um processo de Poisson, chegou exatamente 1 pessoa entre 0 e 10 minutos. Qual a distribuição do instante em que ela chegou?

> [!resposta] Ver a resolução
>
> $P(\text{antes de } t \mid 1) = \frac{\lambda te^{-\lambda t} \cdot e^{-\lambda(10 - t)}}{10\lambda e^{-10\lambda}} = \frac{t}{10}$.
>
> **Uniforme**: nenhum minuto é especial.

**14.** $B(t)$ é um movimento browniano. Ache $\text{Cov}(B(2), B(5))$ e a correlação.

> [!resposta] Ver a resolução
>
> $B(5) = B(2) + $ um pedaço novo, independente.
>
> Covariância: $\text{Var}(B(2)) = 2$.
>
> Correlação: $\frac{2}{\sqrt{2 \cdot 5}} \approx 0,63$

**15.** Duas filas com um caixa cada, recebendo 4 por hora e atendendo 5; ou **um** caixa duas vezes mais rápido, com a fila toda. Compare o tempo.

> [!resposta] Ver a resolução
>
> Separadas: $\frac{1}{5 - 4} = 1$ hora.
>
> Junto: $\frac{1}{10 - 8} = 30$ minutos.
>
> Metade: juntando tudo, nunca há um caixa parado enquanto o outro sofre.

## Muito difícil

**16.** Um sapo está no degrau 1 de uma escada de 0 a 4. A cada salto, sobe ou desce um, meio a meio; em 0 e em 4 ele para. Quantos saltos dura, em média? Use que $S_n^2 - n$ é um martingal.

> [!resposta] Ver a resolução
>
> Chance de chegar a 4: $\frac{1}{4}$ ($S_n$ é martingal).
>
> A média de $S^2 - n$ não muda: no começo, 1. No fim: $\frac{1}{4} \cdot 16 - E(T)$.
>
> $E(T) = 4 - 1 = 3$ saltos.

**17.** Um macaco digita letras ao acaso, entre só A e B. Quanto tempo, em média, até aparecer ABA? Use apostadores.

> [!resposta] Ver a resolução
>
> A cada letra, entra um apostador novo com 1 real: aposta em A; se ganha, tem 2 e aposta tudo em B; ganha, 4, em A: 8.
>
> Jogo justo: a média do que entrou é a do que está na mesa. Quando sai ABA, um tem **8**, e o que acabou de entrar (viu o último A) tem **2**.
>
> $8 + 2 = 10$ letras. As sobreposições da palavra com ela mesma é que contam.

**18.** Uma moeda viciada dá cara com $p$. Mostre que a entropia é máxima com $p = \frac{1}{2}$.

> [!resposta] Ver a resolução
>
> $H = -p\log_2 p - (1 - p)\log_2(1 - p)$.
>
> $H' = \log_2\frac{1 - p}{p} = 0$ em $p = \frac{1}{2}$, e $H'' < 0$.
>
> $H = 1$ bit. A moeda justa é a mais difícil de adivinhar.

**19.** Você tem 12 moedas; uma é falsa, mais leve **ou** mais pesada. Mostre pela entropia que são precisas pelo menos 3 pesagens em uma balança de pratos.

> [!resposta] Ver a resolução
>
> São $12 \cdot 2 = 24$ situações.
>
> Cada pesagem tem 3 respostas: esquerda, direita, igual. Em 2, dá para separar 9 situações; em 3, 27.
>
> $9 < 24 \le 27$: pelo menos **3**. (E 3 bastam, com jeito.)

**20.** Mostre que um passeio em linha reta volta ao começo **com certeza**, mas que a espera média é infinita.

> [!resposta] Ver a resolução
>
> A chance de estar em 0 no passo $2n$ é $\frac{\binom{2n}{n}}{4^n} \approx \frac{1}{\sqrt{\pi n}}$, cuja soma é infinita: voltas esperadas infinitas.
>
> Se houvesse chance $q > 0$ de nunca voltar, o número de voltas teria média finita, $\frac{1 - q}{q}$. Então $q = 0$.
>
> Mas a chance de ainda não ter voltado até $2n$ também é $\frac{\binom{2n}{n}}{4^n}$, e somar isso dá infinito: a espera **média** é infinita. Certo e, em média, nunca.

## Errou algum? Volte aqui

- **1, 12 e 20:** [Passeio aleatório](/conceitos/passeio-aleatorio)
- **2, 8 e 13:** [Processo de Poisson](/conceitos/processo-de-poisson)
- **3, 9, 11 e 15:** [Filas e a lei de Little](/conceitos/filas-e-lei-de-little)
- **4, 10, 18 e 19:** [Entropia: medir a surpresa](/conceitos/entropia-e-surpresa)
- **5, 16 e 17:** [Martingais: o jogo justo](/conceitos/martingais)
- **6 e 7:** [Cadeias de Markov](/conceitos/cadeias-de-markov)
- **14:** [Movimento browniano](/conceitos/movimento-browniano)
