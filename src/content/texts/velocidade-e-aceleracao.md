> [!definicao]
>
> Se $s(t)$ é a **posição** no instante $t$, a **velocidade** é a derivada, e a **aceleração** é a segunda derivada:

$$
v(t) = s'(t) \qquad\qquad a(t) = v'(t) = s''(t)
$$

> [!analogia] O elevador
>
> A **posição** é o andar. A **velocidade** diz quantos andares por segundo, e o sinal diz se sobe ou desce. A **aceleração** é o frio na barriga: você só a sente quando a velocidade **muda**, na saída e na chegada. No meio do trajeto, em velocidade constante, parece parado.

```figura
titulo: A mesma bola em três gráficos
plano: 0 4.2 -26 26
altura: 290
marcas: 1 10
passo: Posição: sobe 20 metros e volta.
curva verde: 20*x-5*x^2 0 4
ponto ambar: 2 20 | topo @ 2 23.5
passo: Velocidade: começa em 20, cai sempre, e é zero no topo.
curva neutro: 20*x-5*x^2 0 4
curva lilas: 20-10*x 0 4
ponto ambar: 2 0
passo: Aceleração: −10 o tempo todo, até no topo.
curva neutro: 20*x-5*x^2 0 4
curva neutro: 20-10*x 0 4
curva erro: -10 0 4 | gravidade @ 1 -14.5
```

## Exemplo: a bola para cima

**$s(t) = 20t - 5t^2$, em metros e segundos.**

```conta
O voo inteiro, com duas derivadas
v(t) = s'(t) = 20 - 10t | derive a posição
a(t) = v'(t) = -10 | derive a velocidade: a gravidade, constante
v(0) = 20\ \text{m/s} | sai para cima a 20 metros por segundo
20 - 10t = 0 \Rightarrow t = 2\ \text{s} | no ponto mais alto, a velocidade é zero
s(2) = 40 - 20 = 20\ \text{m} | a altura máxima
20t - 5t^2 = 5t(4 - t) = 0 \Rightarrow t = 4\ \text{s} | volta ao chão: posição zero
v(4) = 20 - 40 = -20\ \text{m/s} | o sinal diz que está descendo
```

Volta com a **mesma rapidez** com que saiu, no sentido contrário.

> [!nao] “No topo, a aceleração é zero”
>
> No topo, a **velocidade** é zero. A aceleração continua $-10$. Se fosse zero também, a bola ficaria parada no ar.

## Sentido e rapidez

- $v > 0$: anda no sentido positivo.
- $v < 0$: anda no contrário.
- A **rapidez** é $\lvert v \rvert$: o número do velocímetro, sem sinal.

## Está acelerando ou freando?

Depende dos **dois** sinais:

| $v$ | $a$ | O que acontece |
| --- | --- | --- |
| $+$ | $+$ | ganha rapidez para a frente |
| $+$ | $-$ | freia |
| $-$ | $-$ | ganha rapidez para trás |
| $-$ | $+$ | freia, andando para trás |

> [!nao] Aceleração negativa não é sempre freada
>
> A bola que cai tem $a = -10$ e fica cada vez **mais rápida**. Sinais iguais aceleram. Diferentes, freiam.

## Quando muda de sentido

**$s(t) = t^3 - 6t^2 + 9t$, com $t \ge 0$.**

```conta
Achar as viradas
v(t) = 3t^2 - 12t + 9 | derive a posição
= 3(t^2 - 4t + 3) = 3(t - 1)(t - 3) | evidência; soma 4, produto 3
v = 0 \text{ em } t = 1 \text{ e } t = 3 | os instantes em que para
v(0) = 9 \quad v(2) = -3 \quad v(4) = 9 | vai, volta e vai de novo
s(1) = 1 - 6 + 9 = 4 \qquad s(3) = 27 - 54 + 27 = 0 | onde estava em cada virada
```

| $t$ | $0$ | $1$ | $3$ | $4$ |
| --- | --- | --- | --- | --- |
| $s$ | $0$ | $4$ | $0$ | $4$ |

- **Deslocamento** de 0 a 4: $4 - 0 = 4$ m.
- **Distância percorrida**: $\lvert 4 - 0 \rvert + \lvert 0 - 4 \rvert + \lvert 4 - 0 \rvert = 12$ m.

> [!atencao] São coisas diferentes
>
> O deslocamento compara o começo e o fim. A distância soma cada trecho, sem sinal. Para calculá-la, **parta** nos instantes em que $v = 0$.

## A mola: a aceleração puxa de volta

Um peso em uma mola tem $s(t) = A\cos(\omega t)$. Derive duas vezes:

```conta
Duas derivadas da mola
s = A\cos(\omega t) | $A$ e $\omega$ são números fixos
v = A \cdot (-\sen(\omega t)) \cdot \omega = -A\omega\sen(\omega t) | cosseno vira menos seno, vezes a derivada de dentro
a = -A\omega \cdot \cos(\omega t) \cdot \omega = -A\omega^2\cos(\omega t) | derive de novo: outro $\omega$ sai
a = -\omega^2 s | o que sobrou é a própria posição
```

Com $A = 3$ cm e $\omega = 2$: na ponta, $s = 3$ e $a = -4 \cdot 3 = -12$ cm/s². No centro, $s = 0$ e $a = 0$.

A aceleração é sempre **contrária** à posição, e proporcional a ela. Quanto mais longe do centro, mais forte o puxão de volta. Essa frase, $s'' = -\omega^2 s$, descreve toda [oscilação](/conceitos/massa-mola-e-amortecimento).

## Indo mais fundo: a frase que fundou a física

Durante quase dois mil anos, pensou-se que a **força** causava a **velocidade**: parou de empurrar, para. Newton mudou a derivada de lugar. A força causa a **aceleração**:

$$
F = m \cdot s''(t)
$$

É uma troca de primeira derivada por segunda, e o universo ficou calculável. Conhecendo as forças agora, sabe-se $s''$. Conhecendo $s''$, dá para voltar, integrando duas vezes, e prever $s(t)$: eclipses, foguetes, marés, pontes. A pergunta “por que o disco no gelo continua deslizando?” tem resposta de uma linha: sem força, $s'' = 0$, e a velocidade é **constante**, não nula.

O Cálculo nasceu para isso. Newton precisava dele para escrever essa frase.

## Treine

**1.** $s(t) = t^2 - 8t$. Quando para? Qual é a aceleração?

> [!resposta] Ver a resposta
>
> $v = 2t - 8$. Para quando $2t - 8 = 0$: **$t = 4$**.
>
> $a = v' = $ **2**, constante.

**2.** Em um instante, $v = -3$ e $a = -2$. Está freando?

> [!resposta] Ver a resposta
>
> Não. Sinais iguais: ganha rapidez, no sentido negativo.

**3.** Uma pedra cai com $s(t) = 80 - 5t^2$. Com que velocidade bate no chão?

> [!resposta] Ver a resposta
>
> Chega ao chão quando $80 - 5t^2 = 0$: $t^2 = 16$, $t = 4$ s.
>
> $v(t) = -10t$, então $v(4)$ = **−40 m/s**. São 144 km/h, para baixo.
