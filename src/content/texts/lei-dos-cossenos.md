> [!definicao]
>
> A **lei dos cossenos** acha o terceiro lado de **qualquer** triângulo quando você conhece dois lados e o ângulo **entre** eles. É o teorema de Pitágoras com um **ajuste**.

$$
\ambar{a}^2 = \underbrace{\verde{b}^2 + \verde{c}^2}_{\text{Pitágoras}} - \underbrace{2\verde{bc} \cdot \cos \lilas{A}}_{\text{ajuste}}
$$

> [!analogia] O compasso aberto
>
> Segure um compasso com as pontas a $90°$ e meça a distância entre elas: é Pitágoras. **Feche** um pouco. As pontas se aproximam, então é preciso **descontar**. **Abra** além de $90°$, e elas se afastam: é preciso **acrescentar**. O ajuste faz exatamente isso.

```figura
titulo: O ângulo entre os lados decide o terceiro
plano: -4.6 6.6 -1.4 5
altura: igual
eixos: nenhum
passo: Ângulo reto, lados 3 e 4: o terceiro mede 5, por Pitágoras.
poligono neutro: 0 0 4 0 0 3
segmento ambar: 4 0 0 3 | 5 @ 2.6 2
arco lilas: 0 0 0.6 0 90 | 90° @ 0.9 0.8
texto verde: 2 -0.5 | 4
texto verde: -0.5 1.5 | 3
passo: Feche para 60°: o terceiro encolhe para 3,61.
poligono neutro: 0 0 4 0 3*cos(pi/3) 3*sen(pi/3)
segmento ambar: 4 0 3*cos(pi/3) 3*sen(pi/3) | 3,61 @ 3.6 1.6
arco lilas: 0 0 0.6 0 60 | 60° @ 1.15 0.55
texto verde: 2 -0.5 | 4
texto verde: 0.2 1.5 | 3
passo: Abra para 120°: ele estica para 6,08.
poligono neutro: 0 0 4 0 3*cos(2*pi/3) 3*sen(2*pi/3)
segmento ambar: 4 0 3*cos(2*pi/3) 3*sen(2*pi/3) | 6,08 @ 1.6 1.9
arco lilas: 0 0 0.6 0 120 | 120° @ 0.75 0.8
texto verde: 2 -0.5 | 4
texto verde: -1.3 1.1 | 3
```

## Entender o ajuste

O cosseno muda de sinal em $90°$, e é isso que faz o ajuste funcionar sozinho:

| Ângulo | Cosseno | O ajuste | O terceiro lado |
| --- | --- | --- | --- |
| menor que $90°$ | positivo | desconta | menor |
| igual a $90°$ | zero | some | Pitágoras |
| maior que $90°$ | negativo | acrescenta | maior |

No último caso, “menos um número negativo” vira **mais**.

> [!atencao] O cosseno de um ângulo maior que 90°
>
> No triângulo retângulo isso nem existe. Quem dá sentido a ele é o [ciclo trigonométrico](/conceitos/ciclo-trigonometrico). Por ora, use $\cos 120° = -\cos 60° = -\frac{1}{2}$: o valor do suplementar, com sinal de menos.

## Achar um lado

**Dois barcos saem do mesmo porto, com $60°$ entre os rumos. Um anda 5 km, e o outro, 8 km. A que distância estão?**

```conta
A distância entre os barcos
a^2 = 5^2 + 8^2 - 2 \cdot 5 \cdot 8 \cdot \cos 60° | dois lados e o ângulo entre eles
a^2 = 25 + 64 - 80 \cdot \frac{1}{2} | quadrados e o produto $2bc$
a^2 = 89 - 40 = 49 | a multiplicação vem antes da subtração
a = \sqrt{49} = 7 | estão a 7 km
```

> [!nao] A ordem das contas
>
> Em $89 - 80 \cdot \cos 60°$, a **multiplicação vem antes**. Fazer $89 - 80 = 9$ primeiro e multiplicar depois é um erro clássico.

## Achar um ângulo

Com os três lados, isole o cosseno:

```conta
Isolar o cosseno
a^2 = b^2 + c^2 - 2bc\cos A | a lei
2bc\cos A = b^2 + c^2 - a^2 | o ajuste vai para a esquerda, o $a^2$ para a direita
\cos A = \frac{b^2 + c^2 - a^2}{2bc} | divida por $2bc$
```

O lado que entra com **menos** é o que está **de frente** para o ângulo procurado.

**Lados 3, 5 e 7. Qual é o maior ângulo?** Ele está de frente para o 7:

```conta
O ângulo de frente para o 7
\cos A = \frac{3^2 + 5^2 - 7^2}{2 \cdot 3 \cdot 5} | o 7 entra com menos
= \frac{9 + 25 - 49}{30} = \frac{-15}{30} = -\frac{1}{2} | faça as contas
A = 180° - 60° = 120° | $\cos 60° = \frac{1}{2}$; com o menos, é o suplementar
```

O sinal já avisa: cosseno negativo, ângulo maior que $90°$. Aqui **não há** segunda resposta para testar, ao contrário da lei dos senos.

## Senos ou cossenos

| O que você tem | Lei |
| --- | --- |
| dois lados e o ângulo **entre** eles | cossenos |
| os três lados | cossenos |
| dois ângulos e um lado | [senos](/conceitos/lei-dos-senos) |
| dois lados e um ângulo de frente para um deles | senos |

> [!sim] A pergunta que decide
>
> “Tenho um lado e o ângulo **de frente** para ele?” Sim: senos. Não: cossenos.

## Por que é verdade

Ponha o canto $A$ no zero do plano, com o lado $c$ deitado. As outras duas pontas ficam em:

- $(c, 0)$, no fim do lado deitado;
- $(b\cos A, \; b\operatorname{sen} A)$: o lado $b$ anda $b\cos A$ para o lado e sobe $b\operatorname{sen} A$.

O lado $a$ é a **distância** entre elas. Pitágoras:

```conta
Da distância à lei
a^2 = (b\cos A - c)^2 + (b\operatorname{sen} A - 0)^2 | quanto anda para o lado e quanto sobe, ao quadrado
= b^2\cos^2 A - 2bc\cos A + c^2 + b^2\operatorname{sen}^2 A | abra os dois quadrados
= b^2(\cos^2 A + \operatorname{sen}^2 A) - 2bc\cos A + c^2 | junte os termos com $b^2$
= b^2 \cdot 1 - 2bc\cos A + c^2 | seno ao quadrado mais cosseno ao quadrado dá 1
a^2 = b^2 + c^2 - 2bc\cos A | ponha em ordem
```

A soma que vale 1 é a [relação fundamental](/conceitos/relacao-fundamental-da-trigonometria). Sobrou a lei.

## Indo mais fundo: quando três lados não fecham

Tente lados 2, 3 e 10. A fórmula daria $\cos A = \frac{4 + 9 - 100}{12} = -7,25$, e cosseno não passa de $-1$. O triângulo **não existe**: os lados de 2 e 3, esticados, não alcançam as pontas do de 10.

A regra geral é a **desigualdade triangular**: cada lado tem de ser menor que a soma dos outros dois. É a mesma ideia do atalho: ir direto nunca é mais longo do que dar a volta.

## Treine

**1.** $b = 7$, $c = 3$ e $A = 60°$. Quanto mede $a$?

> [!resposta] Ver a resposta
>
> $a^2 = 7^2 + 3^2 - 2 \cdot 7 \cdot 3 \cdot \cos 60°$.
>
> $a^2 = 49 + 9 - 42 \cdot \frac{1}{2} = 58 - 21 = 37$.
>
> $a = \sqrt{37} \approx$ **6,08**.

**2.** Um relógio tem ponteiros de 6 cm e 10 cm. Qual é a distância entre as pontas às 4 h?

> [!resposta] Ver a resposta
>
> Às 4 h, são quatro espaços de $30°$: $120°$, com $\cos 120° = -\frac{1}{2}$.
>
> $d^2 = 6^2 + 10^2 - 2 \cdot 6 \cdot 10 \cdot \left(-\frac{1}{2}\right) = 36 + 100 + 60 = 196$.
>
> $d = \sqrt{196}$ = **14 cm**.

**3.** Lados 5, 6 e 7. O ângulo maior é agudo ou obtuso?

> [!resposta] Ver a resposta
>
> O maior ângulo está de frente para o 7.
>
> $\cos A = \frac{5^2 + 6^2 - 7^2}{2 \cdot 5 \cdot 6} = \frac{25 + 36 - 49}{60} = \frac{12}{60} = 0,2$.
>
> Cosseno positivo: **agudo**, cerca de $78°$.
