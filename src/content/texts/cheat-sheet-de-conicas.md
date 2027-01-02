> [!definicao]
>
> Uma página de **consulta** para as cônicas, com o link de cada assunto.

> [!analogia] Três primas na mesma foto
>
> São parecidas, e de longe todo mundo confunde. Lado a lado, dá para ver o que cada uma tem de seu: uma é fechada, uma se abre em um arco só, e a outra são duas.

```figura
titulo: As três, com o foco em destaque
plano: -6 6 -4.4 4.4
altura: igual
passo: Elipse: a soma até os focos é fixa.
parametrica verde: 5*cos(t) 3*sen(t) 0 2*pi
ponto ambar: 4 0
ponto ambar: -4 0
passo: Hipérbole: a diferença é fixa.
parametrica verde: 2*raiz(1+t^2/4) t -6 6
parametrica verde: -2*raiz(1+t^2/4) t -6 6
tracejado neutro: -6 -6 6 6
tracejado neutro: -6 6 6 -6
ponto ambar: 2.83 0
ponto ambar: -2.83 0
passo: Parábola: até o foco é igual a até a reta.
parametrica verde: t^2/4 t -5 5
segmento lilas: -1 -4.4 -1 4.4
ponto ambar: 1 0
```

## Elipse e hipérbole

| | [Elipse](/conceitos/elipse) | [Hipérbole](/conceitos/hiperbole) |
| --- | --- | --- |
| Equação | $\frac{x^2}{a^2} + \frac{y^2}{b^2} = 1$ | $\frac{x^2}{a^2} - \frac{y^2}{b^2} = 1$ |
| Regra | soma $2a$ | diferença $2a$ |
| Focos | $(\pm c, 0)$ | $(\pm c, 0)$ |
| [$c^2$](/conceitos/focos-e-eixos-da-elipse) | $a^2 - b^2$ | $a^2 + b^2$ |
| [$e = \frac{c}{a}$](/conceitos/excentricidade) | menor que 1 | maior que 1 |

- **Área** da elipse: $\pi ab$.
- **[Assíntotas](/conceitos/assintotas-da-hiperbole)** da hipérbole: $y = \pm\frac{b}{a}x$.

## Parábola

| [Equação](/conceitos/parabola-foco-e-diretriz) | Abre para | Foco | Diretriz |
| --- | --- | --- | --- |
| $x^2 = 4py$ | cima | $(0, p)$ | $y = -p$ |
| $y^2 = 4px$ | direita | $(p, 0)$ | $x = -p$ |

Com sinal de menos, abre para o lado contrário. Sempre $e = 1$.

## Fora da origem

[Translação](/conceitos/translacao-de-eixos): $x \to x - h$, $y \to y - k$. O centro é o ponto que **zera os parênteses**.

Para achá-lo, [complete os quadrados](/conceitos/conicas-fora-da-origem). O que entra no parêntese sai multiplicado pelo número da frente.

## Que curva é?

| Sem $xy$: os quadrados | $B^2 - 4AC$ | Curva |
| --- | --- | --- |
| mesmo sinal | $< 0$ | elipse |
| falta um | $= 0$ | parábola |
| sinais contrários | $> 0$ | hipérbole |

[Detalhes e casos degenerados](/conceitos/reconhecer-uma-conica-pela-equacao). Para endireitar uma curva torta, [gire os eixos](/conceitos/rotacao-de-eixos): $\cot 2\theta = \frac{A - C}{B}$.

## Tangente e reflexão

- [Tangente](/conceitos/reta-tangente-a-uma-conica): troque $x^2$ por $x_0 x$, $y^2$ por $y_0 y$ e $x$ por $\frac{x + x_0}{2}$.
- [Reflexão](/conceitos/propriedades-de-reflexao-das-conicas): na elipse, de foco a foco. Na parábola, do foco para linhas paralelas.

## A partir do foco

$$
r = \frac{\ell}{1 + e\cos\theta} \qquad \ell = \frac{b^2}{a}
$$

Perto: $a(1 - e)$. Longe: $a(1 + e)$. Veja [em polares](/conceitos/conicas-em-coordenadas-polares) e nas [órbitas](/conceitos/orbitas-dos-planetas).

## Os erros mais caros

> [!nao] Leia antes de entregar
>
> O campeão é trocar as duas contas de $c$.

- Usar $c^2 = a^2 + b^2$ na elipse.
- Dizer que vai até 25 em vez de 5.
- Ler a equação sem deixar **1** do outro lado.
- Achar que $a$ é o maior na hipérbole. É o do termo positivo.
- Confundir $4p$ com $p$.
- Esquecer de multiplicar o que entrou no quadrado.

## Treine

**1.** Focos de $\frac{x^2}{100} + \frac{y^2}{36} = 1$.

> [!resposta] Ver a resposta
>
> Elipse: $c^2 = 100 - 36 = 64$, então $c = 8$.
>
> O maior está embaixo do $x$: **$(\pm 8, 0)$**.

**2.** Focos de $\frac{x^2}{64} - \frac{y^2}{36} = 1$.

> [!resposta] Ver a resposta
>
> Hipérbole: $c^2 = 64 + 36 = 100$, então $c = 10$.
>
> O positivo é o $x$: **$(\pm 10, 0)$**.

**3.** Que curva é $y^2 + 6x - 4y = 0$?

> [!resposta] Ver a resposta
>
> Só o $y$ tem quadrado: **parábola**.
>
> Complete: $(y - 2)^2 = -6x + 4$.
>
> O número do $x$ é negativo: abre para a **esquerda**.
