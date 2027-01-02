> [!definicao]
>
> Se $y_h = C_1 y_1 + C_2 y_2$, procure a particular trocando as constantes por **funções**:

$$
y_p = u_1 y_1 + u_2 y_2 \qquad u_1' = -\frac{y_2\, g}{W} \qquad u_2' = \frac{y_1\, g}{W}
$$

com $W = y_1 y_2' - y_2 y_1'$, e a equação na forma $y'' + py' + qy = g$.

> [!analogia] O piloto que corrige o volante
>
> Em uma estrada reta e sem vento, o volante fica **parado**: as constantes são constantes. Com vento lateral, que muda a cada momento, o carro só segue certo se você for **mexendo** no volante. As “constantes” viram funções do tempo. O método calcula o movimento exato das mãos.

```figura
titulo: As constantes deixam de ser constantes
plano: -0.3 6.6 -3.2 3.4
altura: 300
marcas: 1 1
passo: Sem força: a solução é uma onda de tamanho fixo.
curva neutro: 0.8*sen(x) 0 6.5
passo: Com a força, o tamanho da onda vai mudando.
curva verde: 0.42*x*sen(x) 0 6.5
tracejado lilas: 0 0 6.5 2.73
tracejado lilas: 0 0 6.5 -2.73
texto lilas: 2.4 1.9 | u(x)
```

## O roteiro

**$y'' - 2y' + y = \frac{e^x}{x}$, com $x > 0$.** O [chute](/conceitos/coeficientes-a-determinar) não serve por causa do $\frac{1}{x}$.

### 1. Homogênea

Raiz dupla 1: $y_1 = e^x$, $y_2 = xe^x$

### 2. Wronskiano

$W = e^x(1 + x)e^x - xe^x e^x = e^{2x}$

### 3. As derivadas

$u_1' = -\frac{xe^x \cdot e^x/x}{e^{2x}} = -1$ e $u_2' = \frac{1}{x}$

### 4. Integre

$u_1 = -x$ e $u_2 = \ln x$

### 5. Monte

$y_p = -xe^x + xe^x\ln x$

```conta
Os passos, abertos
r^2 - 2r + 1 = (r - 1)^2 = 0 | raiz dupla 1: por isso o $x$ em $y_2 = xe^x$
y_1' = e^x \qquad y_2' = e^x + xe^x = (1 + x)e^x | as derivadas que o wronskiano pede
W = e^x(1 + x)e^x - xe^x \cdot e^x | $y_1y_2' - y_2y_1'$
= e^{2x} + xe^{2x} - xe^{2x} = e^{2x} | abra o parêntese e cancele
u_1' = -\frac{xe^x}{e^{2x}} \cdot \frac{e^x}{x} = -\frac{e^{2x}}{e^{2x}} = -1 | $-\frac{y_2\,g}{W}$; o $x$ cancela
u_2' = \frac{e^x}{e^{2x}} \cdot \frac{e^x}{x} = \frac{1}{x} | $\frac{y_1\,g}{W}$; as exponenciais cancelam
u_1 = \int -1\, dx = -x \qquad u_2 = \int \frac{1}{x}\, dx = \ln x | integre, sem constantes
y_p = -x \cdot e^x + \ln x \cdot xe^x | monte: $u_1y_1 + u_2y_2$
```

O termo $-xe^x$ já está em $y_h$ e pode ser descartado: $y_p = xe^x\ln x$.

```conta
A prova real de $y = xe^x\ln x$
y' = (1 + \ln x + x\ln x)e^x | produto de três: $x\,e^x\ln x$; note $x \cdot \frac{1}{x} = 1$
y'' = \left(\frac{1}{x} + 2 + 2\ln x + x\ln x\right)e^x | derive o parêntese e some o próprio parêntese
\ln x: \; 2 - 2 = 0 \qquad x\ln x: \; 1 - 2 + 1 = 0 | em $y'' - 2y' + y$, os logaritmos somem
\frac{1}{x} + 2 - 2 = \frac{1}{x} | o que resta no parêntese
y'' - 2y' + y = \frac{e^x}{x} | confere
```

> [!sim] Sem + C
>
> Ao integrar $u_1'$ e $u_2'$, não ponha constantes. Elas só repetiriam a parte $y_h$.

## O exemplo clássico

**$y'' + y = \sec x$.** $y_1 = \cos x$, $y_2 = \operatorname{sen} x$, $W = 1$.

```conta
Resolver $y'' + y = \sec x$
W = \cos x \cdot \cos x - \operatorname{sen} x \cdot (-\operatorname{sen} x) | $y_1y_2' - y_2y_1'$
W = \cos^2 x + \operatorname{sen}^2 x = 1 | relação fundamental
u_1' = -\operatorname{sen} x\sec x = -\frac{\operatorname{sen} x}{\cos x} | o secante é $\frac{1}{\cos x}$
u_1 = \int \frac{1}{w}\, dw = \ln \lvert \cos x \rvert | troque $w = \cos x$, com $dw = -\operatorname{sen} x\, dx$
u_2' = \cos x \sec x = 1 \Rightarrow u_2 = x | o cosseno cancela
y_p = \cos x\,\ln \lvert \cos x \rvert + x\operatorname{sen} x | $u_1y_1 + u_2y_2$
```

> [!nao] Esquecer de dividir pelo coeficiente de y''
>
> Em $2y'' + \ldots = g$, o $g$ da fórmula é $\frac{g}{2}$. A equação precisa começar com $y''$ sozinho.

> [!nao] Trocar o sinal
>
> O **menos** está em $u_1'$, que leva o $y_2$. Cada $u'$ usa a **outra** solução.

## De onde vêm as fórmulas

Derive $y_p = u_1 y_1 + u_2 y_2$. Aparecem quatro termos. Como há duas funções a escolher e só uma equação, podemos **impor** uma condição que simplifique:

$$
u_1' y_1 + u_2' y_2 = 0
$$

```conta
Derivar e substituir
y_p' = \ambar{u_1'y_1 + u_2'y_2} + u_1y_1' + u_2y_2' | regra do produto, duas vezes; o âmbar é o que impusemos ser zero
y_p' = u_1y_1' + u_2y_2' | ficou curto
y_p'' = \verde{u_1'y_1' + u_2'y_2'} + u_1y_1'' + u_2y_2'' | produto de novo
u_1(y_1'' + py_1' + qy_1) + u_2(y_2'' + py_2' + qy_2) | em $y_p'' + py_p' + qy_p$, junte o que tem $u_1$ e o que tem $u_2$
= u_1 \cdot 0 + u_2 \cdot 0 = 0 | $y_1$ e $y_2$ resolvem a homogênea
\verde{u_1'y_1' + u_2'y_2'} = g | do lado esquerdo, sobrou só o verde
```

Duas equações, duas incógnitas: $u_1'$ e $u_2'$.

```conta
Resolver o sistema
u_1'y_1y_2' + u_2'y_2y_2' = 0 | a primeira, vezes $y_2'$
u_1'y_1'y_2 + u_2'y_2'y_2 = y_2\,g | a segunda, vezes $y_2$
u_1'(y_1y_2' - y_1'y_2) = -y_2\,g | subtraia: o $u_2'$ some
u_1' = -\frac{y_2\,g}{W} | o parêntese é o $W$
u_2'(y_1y_2' - y_1'y_2) = y_1\,g | agora a segunda vezes $y_1$, menos a primeira vezes $y_1'$
u_2' = \frac{y_1\,g}{W} | as duas fórmulas da definição
```

O determinante desse [sistema](/conceitos/sistemas-de-equacoes) é o wronskiano.

## Qual método escolher?

| | Coeficientes | Variação |
| --- | --- | --- |
| $g$ | polinômio, $e$, sen | qualquer |
| coeficientes | constantes | quaisquer |
| conta | álgebra | integrais |
| prefira | sempre que servir | no resto |

> [!atencao] E na primeira ordem?
>
> É a mesma ideia. Em $y' + py = q$, a homogênea é $Ce^{-\int p}$. Troque $C$ por $u(x)$ e reaparece o [fator integrante](/conceitos/equacoes-lineares-de-primeira-ordem).

## Indo mais fundo: o planeta achado no papel

Um planeta sozinho em volta do Sol faz uma elipse perfeita e eterna, descrita por seis **constantes**: tamanho, inclinação, formato. Mas os outros planetas puxam um pouquinho. Lagrange, no século XVIII, teve a ideia de manter a elipse e deixar as constantes **variarem devagar**. A órbita real é uma elipse que respira. Daí o nome do método.

Na década de 1840, os números de Urano não batiam, mesmo com todas as correções conhecidas. Urbain Le Verrier fez a pergunta ao contrário: que planeta **desconhecido** causaria essa variação? Depois de meses de contas à mão, escreveu a um observatório em Berlim dizendo para onde apontar o telescópio. Na mesma noite em que a carta chegou, em 23 de setembro de 1846, acharam **Netuno**, a cerca de um grau do ponto indicado. Disseram dele que descobriu um planeta com a ponta da pena.

## Treine

**1.** Wronskiano de $\cos 2x$ e $\operatorname{sen} 2x$.

> [!resposta] Ver a resposta
>
> $y_1' = -2\operatorname{sen} 2x$ e $y_2' = 2\cos 2x$.
>
> $W = \cos 2x \cdot 2\cos 2x - \operatorname{sen} 2x \cdot (-2\operatorname{sen} 2x)$.
>
> $= 2(\cos^2 2x + \operatorname{sen}^2 2x)$ = **2**.

**2.** Em $y'' + y = \tg x$, quanto vale $u_2'$?

> [!resposta] Ver a resposta
>
> $y_1 = \cos x$, $y_2 = \operatorname{sen} x$ e $W = 1$.
>
> $u_2' = \frac{y_1\,g}{W} = \cos x \cdot \frac{\operatorname{sen} x}{\cos x}$.
>
> O cosseno cancela: **$u_2' = \operatorname{sen} x$**.

**3.** Vale a pena usar este método em $y'' + y = x$?

> [!resposta] Ver a resposta
>
> **Não.** O chute $y_p = Ax + B$ tem $y_p'' = 0$.
>
> $0 + Ax + B = x$, então $A = 1$ e $B = 0$: $y_p = x$.
>
> Com variação de parâmetros, seriam duas integrais por partes para chegar ao mesmo lugar.
