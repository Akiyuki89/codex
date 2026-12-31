> [!definicao]
>
> Quando há dois quantificadores, **a ordem importa**. Em $\forall x\, \exists y$, o $y$ pode **depender** do $x$. Em $\exists y\, \forall x$, um **mesmo** $y$ serve para todos.

> [!analogia] Mães
>
> “**Para toda** pessoa, **existe** uma mãe.” Claro: cada um tem a sua. Agora troque: “**existe** uma mãe **para toda** pessoa”. Uma mulher só, mãe da humanidade inteira! Mesmas palavras, outra ordem, e a frase passou de óbvia para absurda.

```figura
titulo: Cada um com o seu, ou um para todos
plano: 0 10 0 5.6
altura: 240
eixos: nenhum
passo: Para todo x existe y: cada um tem o seu.
seta verde: 2 4.6 7.45 4.6
seta verde: 2 2.9 7.45 2.9
seta verde: 2 1.2 7.45 1.2
disco neutro: 1.5 4.6 0.5 | a
disco neutro: 1.5 2.9 0.5 | b
disco neutro: 1.5 1.2 0.5 | c
disco verde: 8 4.6 0.22
disco verde: 8 2.9 0.22
disco verde: 8 1.2 0.22
passo: Existe y para todo x: um só serve para todos.
seta ambar: 1.98 4.47 7.47 3.04
seta ambar: 2 2.9 7.45 2.9
seta ambar: 1.98 1.33 7.47 2.76
disco neutro: 1.5 4.6 0.5 | a
disco neutro: 1.5 2.9 0.5 | b
disco neutro: 1.5 1.2 0.5 | c
disco neutro: 8 4.6 0.22
disco ambar: 8 2.9 0.22
disco neutro: 8 1.2 0.22
```

## Leia como um jogo

$\forall x\, \exists y\, (y > x)$, com inteiros.

- O adversário joga primeiro: escolhe $x = 100$.
- Você responde: $y = 101$. Ganhou.
- Para **qualquer** $x$ dele, você tem resposta. **Verdadeira.**

$\exists y\, \forall x\, (y > x)$:

- Agora **você** joga primeiro: escolhe $y = 1.000$.
- Ele responde $x = 2.000$. Perdeu.
- Não há $y$ que ganhe sempre. **Falsa**: não existe o maior número.

> [!sim] Quem escolhe por último leva vantagem
>
> Ele já viu a jogada do outro.

## Quando pode trocar

- $\forall x\, \forall y$: pode trocar.
- $\exists x\, \exists y$: pode trocar.
- $\forall$ com $\exists$: **não** pode.

E vale um sentido: se existe um $y$ que serve para todos, então cada $x$ tem o seu. A volta falha.

$$
\exists y\, \forall x\, P(x, y) \;\Rightarrow\; \forall x\, \exists y\, P(x, y)
$$

## Negar

Vá trocando um por um, da esquerda para a direita:

$$
\neg\,\forall x\, \exists y\, P(x, y) \equiv \exists x\, \forall y\, \neg P(x, y)
$$

“Todo cadeado tem uma chave que o abre.” Negação: “existe um cadeado que **nenhuma** chave abre”.

## O exemplo mais famoso

A [definição de limite](/conceitos/definicao-formal-de-limite) é: **para todo** $\varepsilon > 0$ **existe** $\delta > 0$… O adversário escolhe o tamanho do alvo ($\varepsilon$), e você responde com a mira ($\delta$). Trocar a ordem estragaria tudo: a mira teria de servir para qualquer alvo.

## Treine

**1.** Com reais: $\forall x\, \exists y\,(x + y = 0)$. V ou F?

> [!resposta] Ver a resposta
>
> **V**: responda $y = -x$.

**2.** E $\exists y\, \forall x\,(x + y = 0)$?

> [!resposta] Ver a resposta
>
> **F**: um só $y$ não anula todos.

**3.** E $\exists y\, \forall x\,(x \cdot y = 0)$?

> [!resposta] Ver a resposta
>
> **V**: $y = 0$ serve para todos.
