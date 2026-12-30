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

O corte divide o ângulo reto ao meio: $45°$. Agora é só ler as divisões:

$$
\operatorname{sen} 45° = \cos 45° = \frac{1}{\sqrt{2}} = \frac{\sqrt{2}}{2} \qquad\qquad \tg 45° = \frac{1}{1} = 1
$$

A última passagem multiplicou em cima e embaixo por $\sqrt{2}$, só para tirar a raiz de baixo. O número é o mesmo: cerca de $0,707$.

## De onde saem o 30 e o 60

Pegue um triângulo com os três lados iguais a 2. Os ângulos são todos de $60°$. Corte ao meio, de cima a baixo:

- a **hipotenusa** continua sendo um lado inteiro: 2;
- a **base** ficou pela metade: 1;
- a **altura**, por Pitágoras: $\sqrt{2^2 - 1^2} = \sqrt{3}$;
- o ângulo de baixo é $60°$, e o de cima, cortado ao meio, é $30°$.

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

$$
h = 10 \cdot \operatorname{sen} 60° = 10 \cdot \frac{\sqrt{3}}{2} = 5\sqrt{3} \approx 8,7
$$

**A diagonal de um quadrado mede 12. Quanto mede o lado?**

$$
\ell = 12 \cdot \operatorname{sen} 45° = 12 \cdot \frac{\sqrt{2}}{2} = 6\sqrt{2} \approx 8,5
$$

## Indo mais fundo: e os outros ângulos?

Também existem valores exatos para $15°$, $18°$, $75°$ e vários outros, só que mais feios. Os de $15°$ e $75°$ saem somando e subtraindo $45°$ e $30°$, com as fórmulas da [soma de ângulos](/conceitos/soma-e-diferenca-de-angulos).

Já o seno de $1°$ não tem escrita simples só com raízes de números reais. Por isso, durante séculos, tabelas enormes foram calculadas à mão, com muitas casas, e a calculadora hoje faz aproximações.

## Treine

**1.** Calcule $\operatorname{sen} 30° + \cos 60° + \tg 45°$.

> [!resposta] Ver a resposta
>
> $\frac{1}{2} + \frac{1}{2} + 1 = 2$.

**2.** Um triângulo retângulo tem um ângulo de $60°$ e a hipotenusa 14. Quanto medem os catetos?

> [!resposta] Ver a resposta
>
> O oposto: $14 \cdot \frac{\sqrt{3}}{2} = 7\sqrt{3} \approx 12,1$. O adjacente: $14 \cdot \frac{1}{2} = 7$.

**3.** Que ângulo agudo tem tangente $\sqrt{3}$?

> [!resposta] Ver a resposta
>
> $60°$.
