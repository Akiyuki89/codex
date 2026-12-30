> [!definicao]
>
> Uma **equação diferencial parcial**, ou EDP, envolve [derivadas parciais](/conceitos/derivadas-parciais) de uma função de várias variáveis. As três mais famosas:

| Nome | Equação | Descreve |
| --- | --- | --- |
| calor | $u_t = k\, u_{xx}$ | espalhar |
| onda | $u_{tt} = c^2 u_{xx}$ | vibrar |
| Laplace | $u_{xx} + u_{yy} = 0$ | equilíbrio |

> [!analogia] O boato do frio e a corda do violão
>
> Uma barra de ferro com uma ponta quente. Cada pedacinho olha para os **vizinhos** e se aproxima da média deles: o mais quente cede, o mais frio recebe. Aos poucos, tudo se iguala. É o calor. Na corda do violão, cada pedacinho também é puxado para a média dos vizinhos, mas tem **embalo**: passa do ponto e volta. É a onda.

```figura
titulo: O calor alisa: os detalhes somem primeiro
plano: -0.3 3.5 -0.4 2
altura: 280
marcas: 1 0.5
controle: t 0 1.5 0 0.05
leitura: tempo {t}
tracejado neutro: 0 0 3.1416 0
curva neutro: sen(x)+0.5*sen(3*x)+0.35*sen(5*x) 0 3.1416
curva erro: sen(x)*exp(-t)+0.5*sen(3*x)*exp(-9*t)+0.35*sen(5*x)*exp(-25*t) 0 3.1416
```

## Ler a equação do calor

$u(x, t)$ é a temperatura no ponto $x$, no instante $t$. $u_{xx}$ é a **curvatura**: compara o ponto com os vizinhos, como o [laplaciano](/conceitos/propriedades-do-operador-nabla).

| Forma ali | $u_{xx}$ | Temperatura |
| --- | --- | --- |
| pico | negativa | cai |
| vale | positiva | sobe |
| reta | zero | não muda |

## Resolver: separar as variáveis

**Barra de 0 a $\pi$, com as pontas em zero:** $u_t = u_{xx}$, $u(0, t) = u(\pi, t) = 0$.

### 1. Chute um produto

$u = X(x)\, T(t)$

### 2. Substitua e divida

$\frac{T'}{T} = \frac{X''}{X}$

### 3. Os dois são constantes

Um só depende de $t$, o outro só de $x$: chame de $-\lambda$

### 4. Resolva em x

$X'' + \lambda X = 0$ com pontas zero: $\operatorname{sen} nx$, $\lambda = n^2$

### 5. Resolva em t

$T = e^{-n^2 t}$

Cada $n$ dá uma solução. A equação é linear, então **some** todas:

$$
u(x, t) = \sum_{n=1}^{\infty} b_n\, e^{-n^2 t}\operatorname{sen} nx
$$

E os $b_n$? São os da [série de Fourier](/conceitos/series-de-fourier) da temperatura inicial. Foi para isso que Fourier a inventou.

> [!sim] O $n^2$ no expoente conta tudo
>
> A frequência 5 some 25 vezes mais rápido que a 1. O calor apaga os **detalhes** primeiro. Uma foto desfocada é a equação do calor aplicada à imagem.

## A corda que vibra

Mesmo método. No tempo, em vez de $T' = -\lambda T$, há $T'' = -c^2\lambda T$, e aparecem oscilações:

$$
u = \sum b_n\cos(nct)\operatorname{sen} nx
$$

```figura
titulo: Os modos de uma corda presa nas pontas
plano: -0.3 3.5 -1.4 1.4
altura: 260
marcas: 1 1
controle: n 1 5 1 1
controle: t 0 6.2 0 0.1
leitura: modo {n}: {n} vezes a nota fundamental
curva neutro: sen(n*x) 0 3.1416
curva neutro: -sen(n*x) 0 3.1416
curva lilas: sen(n*x)*cos(n*t) 0 3.1416
ponto ambar: 0 0
ponto ambar: 3.1416 0
```

Os modos são os **harmônicos**: 1, 2, 3 vezes a nota fundamental. Encostar o dedo no meio da corda apaga os ímpares, e a nota sobe uma oitava.

## A onda que viaja

**D'Alembert** achou outra forma da mesma solução:

$$
u(x, t) = f(x - ct) + g(x + ct)
$$

Uma forma qualquer andando para a direita e outra para a esquerda, a uma velocidade $c$, **sem se deformar**. Bata em uma corda esticada e veja.

## Calor e onda, lado a lado

| | Calor | Onda |
| --- | --- | --- |
| tempo | $u_t$ | $u_{tt}$ |
| quinas | somem na hora | viajam |
| volta no tempo | impossível | igual |
| no fim | tudo liso | vibra |
| condições | $u(x, 0)$ | e também $u_t(x, 0)$ |

> [!nao] Esquecer as condições de contorno
>
> EDP precisa do começo **e** do que acontece nas **bordas**. Ponta presa, ponta solta e ponta isolada dão respostas diferentes.

> [!nao] Trocar u_t por u_tt
>
> Uma derivada no tempo: calor. Duas: onda. Trocar uma pela outra muda “apaga” em “vibra”.

## Equilíbrio: a equação de Laplace

Espere muito tempo: $u_t = 0$, e a equação do calor vira $u_{xx} + u_{yy} = 0$. Cada ponto é **exatamente** a média dos vizinhos. A forma de uma película de sabão quase plana, a voltagem no espaço vazio e a temperatura final de uma chapa obedecem a ela.

## Indo mais fundo: a Terra jovem demais de Kelvin

Em 1862, o físico **lorde Kelvin** calculou a idade da Terra com a equação do calor. Supôs que ela começou derretida e foi esfriando. Mediu-se quanto a temperatura sobe ao descer em uma mina: uns 30 graus por quilômetro. Resolvendo para trás, dava dezenas de milhões de anos, talvez cem. Darwin se angustiou: era pouco tempo para a evolução. Os geólogos também reclamaram. Mas quem discute com uma equação?

A equação estava certa. A **hipótese** estava errada. Kelvin supôs que o interior era rígido e só conduzia calor. John Perry, ex-assistente dele, mostrou em 1895 que, se o interior **circula**, o calor de baixo chega à superfície por muito mais tempo, e a idade salta para bilhões de anos. O calor da radioatividade, descoberta logo depois, também conta. A Terra tem 4,5 bilhões de anos. Uma EDP responde com precisão à pergunta que você fez, inclusive quando a pergunta está errada.

## Treine

**1.** $u = e^{-4t}\operatorname{sen} 2x$ resolve $u_t = u_{xx}$?

> [!resposta] Ver a resposta
>
> Sim: os dois lados dão $-4u$.

**2.** $u = \operatorname{sen}(x - 3t)$ resolve $u_{tt} = 9u_{xx}$?

> [!resposta] Ver a resposta
>
> Sim: os dois lados dão $-9u$.

**3.** Em uma barra com $u_{xx} > 0$ em um ponto, a temperatura ali sobe ou desce?

> [!resposta] Ver a resposta
>
> Sobe: está abaixo da média dos vizinhos.
