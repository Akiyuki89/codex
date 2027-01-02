> [!definicao]
>
> Os **ângulos notáveis** são $30°$, $45°$ e $60°$. Para eles, seno, cosseno e tangente têm valores **exatos** e simples, que aparecem em quase todo exercício.

| | $30°$ | $45°$ | $60°$ |
| --- | --- | --- | --- |
| seno | $\frac{1}{2}$ | $\frac{\sqrt{2}}{2}$ | $\frac{\sqrt{3}}{2}$ |
| cosseno | $\frac{\sqrt{3}}{2}$ | $\frac{\sqrt{2}}{2}$ | $\frac{1}{2}$ |
| tangente | $\frac{\sqrt{3}}{3}$ | $1$ | $\sqrt{3}$ |

> [!analogia] Dois recortes de papel
>
> Você não precisa decorar a tabela. Precisa de **duas folhas**. Uma quadrada, dobrada na diagonal. Outra em forma de triângulo com os três lados iguais, dobrada ao meio. Todos os números da tabela estão nessas duas dobras.

```figura
titulo: As duas dobras
plano: -1 9 -1 4.4
altura: igual
eixos: nenhum
passo: Quadrado de lado 1, cortado na diagonal: dois ângulos de 45°.
poligono neutro: 0.5 0 3.5 0 3.5 3 0.5 3
poligono verde: 0.5 0 3.5 0 3.5 3
arco ambar: 0.5 0 0.8 0 45 | 45° @ 1.9 0.4
texto verde: 2 -0.6 | 1
texto verde: 4 1.5 | 1
texto ambar: 1.4 2 | √2
passo: Triângulo de lados 2, cortado ao meio: 30° e 60°.
poligono neutro: 0.5 0 4.5 0 2.5 2*raiz(3)
poligono lilas: 0.5 0 2.5 0 2.5 2*raiz(3)
arco ambar: 0.5 0 0.6 0 60 | 60° @ 1.5 0.45
texto lilas: 1.5 -0.6 | 1
texto lilas: 3 1.3 | √3
texto ambar: 0.9 1.9 | 2
```

## De onde sai o 45

Pegue um quadrado de lado 1 e corte na diagonal. Os catetos medem 1 e 1. Por Pitágoras:

$$
c = \sqrt{1^2 + 1^2} = \sqrt{2}
$$

O corte divide o ângulo reto ao meio: $45°$. Agora leia as divisões:

```conta
Os três valores de $45°$
\operatorname{sen} 45° = \frac{1}{\sqrt{2}} | oposto 1, hipotenusa $\sqrt{2}$
= \frac{1}{\sqrt{2}} \cdot \frac{\sqrt{2}}{\sqrt{2}} = \frac{\sqrt{2}}{2} | multiplique em cima e embaixo por $\sqrt{2}$
\cos 45° = \frac{\sqrt{2}}{2} | o adjacente também é 1: igual ao seno
\tg 45° = \frac{1}{1} = 1 | oposto sobre adjacente
```

A segunda linha multiplicou em cima e embaixo por $\sqrt{2}$, só para tirar a raiz de baixo. O número é o mesmo: cerca de $0,707$.

## De onde saem o 30 e o 60

Pegue um triângulo com os três lados iguais a 2. Os ângulos são todos de $60°$. Corte ao meio, de cima a baixo:

- a **hipotenusa** continua sendo um lado inteiro: 2;
- a **base** ficou pela metade: 1;
- a **altura**, por Pitágoras: $\sqrt{2^2 - 1^2} = \sqrt{3}$;
- o ângulo de baixo é $60°$, e o de cima, cortado ao meio, é $30°$.

```conta
A altura, aberta
2^2 = 1^2 + h^2 | o lado inteiro é a hipotenusa; a meia base, um cateto
h^2 = 4 - 1 = 3 | passe o 1
h = \sqrt{3} | tire a raiz
```

Do canto de $60°$, o oposto é $\sqrt{3}$ e o adjacente é 1:

$$
\operatorname{sen} 60° = \frac{\sqrt{3}}{2} \qquad \cos 60° = \frac{1}{2} \qquad \tg 60° = \sqrt{3}
$$

Do canto de $30°$, eles trocam de papel:

$$
\operatorname{sen} 30° = \frac{1}{2} \qquad \cos 30° = \frac{\sqrt{3}}{2} \qquad \tg 30° = \frac{1}{\sqrt{3}} = \frac{\sqrt{3}}{3}
$$

## O truque para montar a tabela

Escreva 1, 2, 3 para o seno. Ponha raiz em todos e divida por 2:

$$
\frac{\sqrt{1}}{2} \qquad \frac{\sqrt{2}}{2} \qquad \frac{\sqrt{3}}{2}
$$

Para o cosseno, a mesma lista **ao contrário**: 3, 2, 1. A tangente é a linha de cima dividida pela de baixo.

> [!sim] Dá para esticar o truque
>
> Comece no zero, e os extremos entram: $\frac{\sqrt{0}}{2} = 0$ é o seno de $0°$, e $\frac{\sqrt{4}}{2} = 1$, o de $90°$.

## Em números quebrados

| Exato | Aproximado |
| --- | --- |
| $\frac{\sqrt{2}}{2}$ | $0,707$ |
| $\frac{\sqrt{3}}{2}$ | $0,866$ |
| $\frac{\sqrt{3}}{3}$ | $0,577$ |
| $\sqrt{3}$ | $1,732$ |

> [!nao] Trocar 30 por 60
>
> Pense no desenho. A $30°$, a escada está **baixa**: sobe pouco, seno pequeno, $\frac{1}{2}$. A $60°$, está **alta**: seno grande, $0,87$. Se a sua tabela diz o contrário, você a escreveu invertida.

## Usar sem calculadora

**Um triângulo equilátero tem lado 10. Qual é a altura?** Ela é o oposto ao ângulo de $60°$:

```conta
A altura do equilátero
\operatorname{sen} 60° = \frac{h}{10} | a hipotenusa é o próprio lado
h = 10 \cdot \frac{\sqrt{3}}{2} = 5\sqrt{3} | isole e simplifique
h \approx 5 \cdot 1,732 \approx 8,7 | em decimal
5^2 + (5\sqrt{3})^2 = 25 + 75 = 100 = 10^2 | prova por Pitágoras, com a meia base 5
```

**A diagonal de um quadrado mede 12. Quanto mede o lado?**

```conta
O lado do quadrado
\operatorname{sen} 45° = \frac{\ell}{12} | a diagonal é a hipotenusa
\ell = 12 \cdot \frac{\sqrt{2}}{2} = 6\sqrt{2} | isole e simplifique
\ell \approx 6 \cdot 1,414 \approx 8,5 | em decimal
(6\sqrt{2})^2 + (6\sqrt{2})^2 = 72 + 72 = 144 = 12^2 | prova
```

## Indo mais fundo: e os outros ângulos?

Também existem valores exatos para $15°$, $18°$, $75°$ e vários outros, só que mais feios. Os de $15°$ e $75°$ saem somando e subtraindo $45°$ e $30°$, com as fórmulas da [soma de ângulos](/conceitos/soma-e-diferenca-de-angulos).

Já o seno de $1°$ não tem escrita simples só com raízes de números reais. Por isso, durante séculos, tabelas enormes foram calculadas à mão, com muitas casas, e a calculadora hoje faz aproximações.

## Treine

**1.** Calcule $\operatorname{sen} 30° + \cos 60° + \tg 45°$.

> [!resposta] Ver a resposta
>
> $\operatorname{sen} 30° = \frac{1}{2}$, $\cos 60° = \frac{1}{2}$ e $\tg 45° = 1$.
>
> $\frac{1}{2} + \frac{1}{2} + 1$ = **2**.

**2.** Um triângulo retângulo tem um ângulo de $60°$ e a hipotenusa 14. Quanto medem os catetos?

> [!resposta] Ver a resposta
>
> O oposto ao ângulo de $60°$: $14 \cdot \operatorname{sen} 60° = 14 \cdot \frac{\sqrt{3}}{2}$ = **$7\sqrt{3} \approx 12,1$**.
>
> O adjacente: $14 \cdot \cos 60° = 14 \cdot \frac{1}{2}$ = **7**.
>
> Prova: $(7\sqrt{3})^2 + 7^2 = 147 + 49 = 196 = 14^2$.

**3.** Que ângulo agudo tem tangente $\sqrt{3}$?

> [!resposta] Ver a resposta
>
> Procure na linha da tangente: $\sqrt{3}$ está na coluna do $60°$.
>
> Confira: $\tg 60° = \frac{\sqrt{3}}{2} \div \frac{1}{2} = \sqrt{3}$.
>
> **$60°$**.
