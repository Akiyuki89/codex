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

Um $x$ a mais em cima muda **tudo**. Por isso, não decore exemplos: aprenda a ler as pistas.

## Duas técnicas na mesma conta

**$\int e^{\sqrt{x}}\, dx$.**

### 1. Tire a raiz

$u = \sqrt{x}$, $x = u^2$, $dx = 2u\, du$

### 2. Nova integral

$2\int u e^u\, du$

### 3. É um produto

Partes: $2(u e^u - e^u)$

### 4. Volte

$2e^{\sqrt{x}}(\sqrt{x} - 1) + C$

## Empacou?

1. **Troque o $u$.** O primeiro chute raramente é o único possível.
2. **Olhe a resposta.** Que função, ao derivar, daria algo parecido? Ajuste a constante.
3. **Multiplique por 1** de um jeito esperto: conjugado em cima e embaixo.
4. **É definida?** Procure [simetria](/conceitos/propriedades-das-integrais) antes de integrar.
5. **Confira se tem fórmula.** $\int e^{x^2}$, $\int \frac{\operatorname{sen} x}{x}$, $\int \frac{1}{\ln x}$ e $\int \operatorname{sen}(x^2)$ **não têm**.

> [!nao] Aplicar partes em tudo que é produto
>
> $\int x e^{x^2}\, dx$ é produto, mas a pista mais forte é “função e derivada”. $u = x^2$ resolve em uma linha. Partes leva a um beco.

> [!sim] Sempre derive no fim
>
> É a única prova real, e custa 20 segundos.

## Indo mais fundo: a máquina sabe se existe resposta?

Durante muito tempo, integrar foi considerado uma **arte**: experiência, truques, sorte. Em 1969, **Robert Risch** descreveu um procedimento que, para uma grande família de funções, faz uma de duas coisas: encontra a antiderivada com fórmula, ou **prova** que ela não existe. Programas de matemática usam partes dele, com muitas adaptações.

Então por que ainda aprender as técnicas? Porque reconhecer uma cadeia escondida é o mesmo olhar que serve para montar uma equação de física, escolher uma variável de probabilidade ou simplificar um modelo. O programa integra. Quem escolhe **o que** integrar é você.

## Treine

Diga só a técnica.

**1.** $\int \frac{e^{\frac{1}{x}}}{x^2}\, dx$

> [!resposta] Ver a resposta
>
> Substituição, $u = \frac{1}{x}$. Dá $-e^{\frac{1}{x}} + C$.

**2.** $\int x^3\ln x\, dx$

> [!resposta] Ver a resposta
>
> Partes, com $u = \ln x$.

**3.** $\int \frac{x^2}{\sqrt{4 - x^2}}\, dx$

> [!resposta] Ver a resposta
>
> Troca trigonométrica, $x = 2\operatorname{sen}\theta$.
