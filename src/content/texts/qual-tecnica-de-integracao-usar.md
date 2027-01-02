> [!definicao]
>
> Não existe uma regra única para integrar. Existe uma **ordem de tentativas**, da mais barata para a mais cara. Este tópico é o mapa.

> [!analogia] Abrir um pote
>
> Primeiro, você gira a tampa. Não abriu? Usa um pano. Depois, bate de leve no fundo. Só no fim pega a faca. Ninguém começa pela faca. Com integrais é igual: tente o **barato** antes. Muita gente faz uma página de troca trigonométrica em uma integral que saía com $u = x^2$.

```figura
titulo: As perguntas, na ordem
plano: 0 10 0 12.4
altura: 380
eixos: nenhum
passo: 1. Dá para arrumar com álgebra?
retangulo verde: 0.5 10.4 9 1.6 | álgebra e tabela
passo: 2. Há uma função e a derivada dela?
retangulo neutro: 0.5 10.4 9 1.6 | álgebra e tabela
retangulo verde: 0.5 8.3 9 1.6 | substituição
passo: 3. É um produto de tipos diferentes?
retangulo neutro: 0.5 10.4 9 1.6 | álgebra e tabela
retangulo neutro: 0.5 8.3 9 1.6 | substituição
retangulo verde: 0.5 6.2 9 1.6 | partes
passo: 4. É uma fração de polinômios?
retangulo neutro: 0.5 10.4 9 1.6 | álgebra e tabela
retangulo neutro: 0.5 8.3 9 1.6 | substituição
retangulo neutro: 0.5 6.2 9 1.6 | partes
retangulo verde: 0.5 4.1 9 1.6 | frações parciais
passo: 5. Há raiz de soma ou diferença de quadrados?
retangulo neutro: 0.5 10.4 9 1.6 | álgebra e tabela
retangulo neutro: 0.5 8.3 9 1.6 | substituição
retangulo neutro: 0.5 6.2 9 1.6 | partes
retangulo neutro: 0.5 4.1 9 1.6 | frações parciais
retangulo verde: 0.5 2 9 1.6 | troca trigonométrica
passo: 6. Nada serviu? Calcule por aproximação.
retangulo neutro: 0.5 10.4 9 1.6 | álgebra e tabela
retangulo neutro: 0.5 8.3 9 1.6 | substituição
retangulo neutro: 0.5 6.2 9 1.6 | partes
retangulo neutro: 0.5 4.1 9 1.6 | frações parciais
retangulo neutro: 0.5 2 9 1.6 | troca trigonométrica
retangulo ambar: 0.5 0.1 9 1.5 | numérica
```

## 1. Arrume primeiro

| Em vez de | Escreva |
| --- | --- |
| $\frac{x^2 + 3}{x}$ | $x + \frac{3}{x}$ |
| $(1 + \sqrt{x})^2$ | $1 + 2\sqrt{x} + x$ |
| $\frac{x}{x + 1}$ | $1 - \frac{1}{x + 1}$ |
| $\frac{\operatorname{sen} 2x}{\cos x}$ | $2\operatorname{sen} x$ |

Veja a terceira linha inteira, porque o truque serve para muita coisa:

```conta
Arrumar e integrar $\int \frac{x}{x + 1}\, dx$
\frac{x}{x + 1} = \frac{(x + 1) - 1}{x + 1} | some 1 e tire 1 em cima: o valor não muda
= 1 - \frac{1}{x + 1} | separe em duas frações; a primeira é 1
\int \left(1 - \frac{1}{x + 1}\right) dx = x - \ln\lvert x + 1 \rvert + C | as duas estão na tabela
```

```conta
Arrumar e integrar $\int \frac{\operatorname{sen} 2x}{\cos x}\, dx$
\sen 2x = 2\sen x\cos x | seno do dobro
\frac{2\sen x\cos x}{\cos x} = 2\sen x | o cosseno cancela
\int 2\sen x\, dx = -2\cos x + C | tabela
```

## 2. Pistas

| O que você vê | Tente |
| --- | --- |
| função e a derivada dela | [substituição](/conceitos/integracao-por-substituicao) |
| $x^n$ com $e^x$ ou $\operatorname{sen} x$ | [partes](/conceitos/integracao-por-partes) |
| $\ln x$ ou $\arctg x$ sozinhos | partes, com $dv = dx$ |
| $\operatorname{sen}^m x\cos^n x$ | [ímpar ou par](/conceitos/integrais-trigonometricas) |
| polinômio sobre polinômio | [parciais](/conceitos/fracoes-parciais) |
| $\sqrt{a^2 \pm x^2}$ | [troca trigonométrica](/conceitos/substituicao-trigonometrica) |
| $\sqrt{x}$ em vários lugares | $u = \sqrt{x}$ |

## Parecidas, e tão diferentes

Seis integrais com $x^2 + 1$ ou parente. Cada uma pede outra coisa:

| Integral | Caminho | Resultado |
| --- | --- | --- |
| $\int \frac{1}{x^2 + 1}\, dx$ | tabela | $\arctg x$ |
| $\int \frac{x}{x^2 + 1}\, dx$ | $u = x^2 + 1$ | $\frac{1}{2}\ln(x^2 + 1)$ |
| $\int \frac{x^2}{x^2 + 1}\, dx$ | dividir | $x - \arctg x$ |
| $\int \frac{1}{x^2 - 1}\, dx$ | parciais | $\frac{1}{2}\ln\left\lvert \frac{x - 1}{x + 1} \right\rvert$ |
| $\int \frac{x}{\sqrt{x^2 + 1}}\, dx$ | $u = x^2 + 1$ | $\sqrt{x^2 + 1}$ |
| $\int \frac{1}{\sqrt{x^2 + 1}}\, dx$ | $x = \tg\theta$ | $\ln\left(x + \sqrt{x^2 + 1}\right)$ |

As contas, uma por uma. A primeira está na tabela. As outras:

```conta
$\int \frac{x}{x^2 + 1}\, dx$ e $\int \frac{x}{\sqrt{x^2 + 1}}\, dx$
u = x^2 + 1 \qquad x\, dx = \frac{du}{2} | o $x$ de cima é metade da derivada do de baixo
\frac{1}{2}\int \frac{1}{u}\, du = \frac{1}{2}\ln(x^2 + 1) + C | sem raiz: logaritmo
\frac{1}{2}\int u^{-\frac{1}{2}}\, du = \frac{1}{2} \cdot \frac{u^{\frac{1}{2}}}{\frac{1}{2}} | com raiz: regra da potência
= \sqrt{x^2 + 1} + C | os dois $\frac{1}{2}$ cancelam
```

```conta
$\int \frac{x^2}{x^2 + 1}\, dx$
\frac{x^2}{x^2 + 1} = \frac{(x^2 + 1) - 1}{x^2 + 1} = 1 - \frac{1}{x^2 + 1} | some 1 e tire 1 em cima
\int \left(1 - \frac{1}{x^2 + 1}\right) dx = x - \arctg x + C | tabela
```

```conta
$\int \frac{1}{x^2 - 1}\, dx$
1 = A(x + 1) + B(x - 1) | frações parciais, com $(x - 1)(x + 1)$ embaixo
A = \frac{1}{2} \qquad B = -\frac{1}{2} | com $x = 1$ e com $x = -1$
\frac{1}{2}\ln\lvert x - 1 \rvert - \frac{1}{2}\ln\lvert x + 1 \rvert + C | integre as duas
= \frac{1}{2}\ln\left\lvert \frac{x - 1}{x + 1} \right\rvert + C | diferença de logaritmos é logaritmo da divisão
```

```conta
$\int \frac{1}{\sqrt{x^2 + 1}}\, dx$
x = \tg\theta \qquad dx = \sec^2\theta\, d\theta | a raiz vira $\sec\theta$
\int \frac{\sec^2\theta}{\sec\theta}\, d\theta = \int \sec\theta\, d\theta | uma secante cancela
= \ln\lvert \sec\theta + \tg\theta \rvert + C | tabela
= \ln\left(\sqrt{x^2 + 1} + x\right) + C | $\sec\theta$ é a raiz, e $\operatorname{tg}\theta$ é $x$
```

Um $x$ a mais em cima muda **tudo**. Por isso, não decore exemplos: aprenda a ler as pistas.

## Duas técnicas na mesma conta

**$\int e^{\sqrt{x}}\, dx$.**

```conta
Primeiro substituição, depois partes
u = \sqrt{x} \;\Rightarrow\; x = u^2 | o pedaço feio é a raiz
dx = 2u\, du | derive $x = u^2$
\int e^{\sqrt{x}}\, dx = 2\int u e^u\, du | troque tudo: nasceu um produto
\int u e^u\, du = u e^u - \int e^u\, du = u e^u - e^u | partes: derive o $u$, integre o $e^u$
2(u e^u - e^u) = 2e^u(u - 1) | ponha $e^u$ em evidência
= 2e^{\sqrt{x}}(\sqrt{x} - 1) + C | volte para $x$
```

```conta
A prova real, com $r = \sqrt{x}$ e $r' = \frac{1}{2r}$
\big(2e^r(r - 1)\big)' = 2e^r r'(r - 1) + 2e^r r' | regra do produto, com a cadeia
= 2e^r r'(r - 1 + 1) = 2e^r \cdot r \cdot r' | ponha $2e^r r'$ em evidência; os uns cancelam
= 2e^r \cdot r \cdot \frac{1}{2r} = e^{\sqrt{x}} | $2r$ cancela $2r$
```

## Empacou?

1. **Troque o $u$.** O primeiro chute raramente é o único possível.
2. **Olhe a resposta.** Que função, ao derivar, daria algo parecido? Ajuste a constante.
3. **Multiplique por 1** de um jeito esperto: conjugado em cima e embaixo.
4. **É definida?** Procure [simetria](/conceitos/propriedades-das-integrais) antes de integrar.
5. **Confira se tem fórmula.** $\int e^{x^2}$, $\int \frac{\operatorname{sen} x}{x}$, $\int \frac{1}{\ln x}$ e $\int \operatorname{sen}(x^2)$ **não têm**.

> [!nao] Aplicar partes em tudo que é produto
>
> $\int x e^{x^2}\, dx$ é produto, mas a pista mais forte é “função e derivada”. $u = x^2$ dá $\frac{1}{2}\int e^u\, du = \frac{1}{2}e^{x^2} + C$. Partes leva a um beco.

> [!sim] Sempre derive no fim
>
> É a única prova real, e custa 20 segundos.

## Indo mais fundo: a máquina sabe se existe resposta?

Durante muito tempo, integrar foi considerado uma **arte**: experiência, truques, sorte. Em 1969, **Robert Risch** descreveu um procedimento que, para uma grande família de funções, faz uma de duas coisas: encontra a antiderivada com fórmula, ou **prova** que ela não existe. Programas de matemática usam partes dele, com muitas adaptações.

Então por que ainda aprender as técnicas? Porque reconhecer uma cadeia escondida é o mesmo olhar que serve para montar uma equação de física, escolher uma variável de probabilidade ou simplificar um modelo. O programa integra. Quem escolhe **o que** integrar é você.

## Treine

Diga a técnica. Depois, se quiser, vá até o fim.

**1.** $\int \frac{e^{\frac{1}{x}}}{x^2}\, dx$

> [!resposta] Ver a resposta
>
> Substituição: $u = \frac{1}{x}$, e a derivada dele, $-\frac{1}{x^2}$, está ali. Então $\frac{1}{x^2}\, dx = -du$.
>
> $$
> -\int e^u\, du = -e^u + C = -e^{\frac{1}{x}} + C
> $$

**2.** $\int x^3\ln x\, dx$

> [!resposta] Ver a resposta
>
> Partes, com $u = \ln x$ e $dv = x^3\, dx$: $du = \frac{1}{x}\, dx$ e $v = \frac{x^4}{4}$.
>
> $$
> \frac{x^4}{4}\ln x - \int \frac{x^4}{4} \cdot \frac{1}{x}\, dx = \frac{x^4}{4}\ln x - \frac{1}{4}\int x^3\, dx
> $$
>
> Resultado: **$\frac{x^4}{4}\ln x - \frac{x^4}{16} + C$**.

**3.** $\int \frac{x^2}{\sqrt{4 - x^2}}\, dx$

> [!resposta] Ver a resposta
>
> Troca trigonométrica, $x = 2\operatorname{sen}\theta$: $dx = 2\cos\theta\, d\theta$, e a raiz vira $2\cos\theta$.
>
> $$
> \int \frac{4\operatorname{sen}^2\theta}{2\cos\theta} \cdot 2\cos\theta\, d\theta = \int 4\operatorname{sen}^2\theta\, d\theta = 2\theta - \operatorname{sen} 2\theta + C
> $$
>
> Com $\operatorname{sen} 2\theta = 2\operatorname{sen}\theta\cos\theta = 2 \cdot \frac{x}{2} \cdot \frac{\sqrt{4 - x^2}}{2}$: **$2\arcsen\frac{x}{2} - \frac{x\sqrt{4 - x^2}}{2} + C$**.
