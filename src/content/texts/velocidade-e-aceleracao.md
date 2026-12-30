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

$$
v(t) = 20 - 10t \qquad\qquad a(t) = -10
$$

### 1. Velocidade inicial

$v(0) = 20$ m/s, para cima

### 2. Ponto mais alto

$v(t) = 0$ em $t = 2$

### 3. Altura máxima

$s(2) = 20$ m

### 4. Volta ao chão

$s(t) = 0$ em $t = 4$, com $v(4) = -20$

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

**$s(t) = t^3 - 6t^2 + 9t$, com $t \ge 0$.** $v(t) = 3(t - 1)(t - 3)$. Ela troca de sinal em 1 e em 3: a partícula vai, volta e vai de novo.

| $t$ | $0$ | $1$ | $3$ | $4$ |
| --- | --- | --- | --- | --- |
| $s$ | $0$ | $4$ | $0$ | $4$ |

- **Deslocamento** de 0 a 4: $4 - 0 = 4$ m.
- **Distância percorrida**: $4 + 4 + 4 = 12$ m.

> [!atencao] São coisas diferentes
>
> O deslocamento compara o começo e o fim. A distância soma cada trecho, sem sinal. Para calculá-la, **parta** nos instantes em que $v = 0$.

## A mola: a aceleração puxa de volta

Um peso em uma mola tem $s(t) = A\cos(\omega t)$. Derive duas vezes:

$$
v = -A\omega\operatorname{sen}(\omega t) \qquad\qquad a = -A\omega^2\cos(\omega t) = -\omega^2 s
$$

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
> $v = 2t - 8 = 0$ em $t = 4$. Aceleração **2**, constante.

**2.** Em um instante, $v = -3$ e $a = -2$. Está freando?

> [!resposta] Ver a resposta
>
> Não. Sinais iguais: ganha rapidez, no sentido negativo.

**3.** Uma pedra cai com $s(t) = 80 - 5t^2$. Com que velocidade bate no chão?

> [!resposta] Ver a resposta
>
> $s = 0$ em $t = 4$. $v(4) = -40$ m/s.
