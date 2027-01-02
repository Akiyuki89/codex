> [!definicao]
>
> O **gradiente descendente** procura um mínimo dando passos **contra** o gradiente:

$$
\vec{x}_{\text{novo}} = \vec{x} - \ambar{\alpha}\, \nabla f(\vec{x})
$$

$\ambar{\alpha}$ é o tamanho do passo, também chamado de **taxa de aprendizado**.

> [!analogia] Descer no nevoeiro
>
> Você está em uma montanha, e o nevoeiro não deixa ver nada. Quer chegar ao fundo do vale. Sinta com o pé para que lado o chão **desce mais**. Dê um passo para lá. Sinta de novo. Outro passo. Você nunca vê o vale, só o chão debaixo dos pés. E isso basta.

```figura
titulo: Mude o tamanho do passo e siga a descida
plano: -3.4 3.4 -2.4 2.4
altura: igual
marcas: 1 1
controle: h 0.05 0.52 0.15 0.01
leitura: passo {h}: depois de 6 passos, em ({3*(1-h)^6}; {2*(1-4*h)^6})
nivel neutro: 0.5*x^2+2*y^2 0.3 1.5 4 8 13
segmento verde: 3 2 3*(1-h) 2*(1-4*h)
segmento verde: 3*(1-h) 2*(1-4*h) 3*(1-h)^2 2*(1-4*h)^2
segmento verde: 3*(1-h)^2 2*(1-4*h)^2 3*(1-h)^3 2*(1-4*h)^3
segmento verde: 3*(1-h)^3 2*(1-4*h)^3 3*(1-h)^4 2*(1-4*h)^4
segmento verde: 3*(1-h)^4 2*(1-4*h)^4 3*(1-h)^5 2*(1-4*h)^5
segmento verde: 3*(1-h)^5 2*(1-4*h)^5 3*(1-h)^6 2*(1-4*h)^6
ponto neutro: 3 2
ponto verde: 3*(1-h)^6 2*(1-4*h)^6
ponto ambar: 0 0
```

Com passo 0,05, ele se arrasta. Perto de 0,45, ziguezagueia de um lado para o outro. Acima de 0,5, **sai voando**.

## Fazer à mão

**$f(x, y) = x^2 + y^2$, saindo de $(4, 2)$, com $\alpha = 0,25$.**

### 1. Gradiente

$(2x, 2y) = (8, 4)$

### 2. Passo

$(4, 2) - 0,25(8, 4) = (2, 1)$

### 3. De novo

$(2, 1) - 0,25(4, 2) = (1;\; 0,5)$

### 4. Continua

Metade a cada volta, em direção a $(0, 0)$

```conta
O primeiro passo, devagar
\nabla f(4, 2) = (2 \cdot 4,\; 2 \cdot 2) = (8, 4) | a seta da **subida** mais íngreme
0,25 \cdot (8, 4) = (2, 1) | encolha a seta pelo tamanho do passo
(4, 2) - (2, 1) = (2, 1) | subtraia: andar contra a seta é descer
f(4, 2) = 20 \to f(2, 1) = 5 | a altura caiu para um quarto
```

```conta
Por que cai pela metade a cada volta
x_{\text{novo}} = x - 0,25 \cdot 2x | a regra, só na coordenada $x$
= x - 0,5x = 0,5x | ponha $x$ em evidência: $1 - 0,5$
x_n = 0,5^n \cdot 4 | depois de $n$ voltas, a metade foi aplicada $n$ vezes
x_{10} = \frac{4}{1024} \approx 0,004 | em dez voltas, quase no fundo
```

Note que os passos **encolhem sozinhos**: perto do fundo, o gradiente é pequeno.

## Por que descer contra o gradiente

```conta
A direção de maior descida
D_{\vec{u}} f = \lVert \nabla f \rVert \cos\theta | a inclinação ao andar em uma direção que faz ângulo $\theta$ com o gradiente
\cos 180° = -1 | o menor cosseno que existe
D_{\vec{u}} f = -\lVert \nabla f \rVert | no sentido oposto ao gradiente, a descida mais forte
```

## O tamanho do passo

| $\alpha$ | O que acontece |
| --- | --- |
| muito pequeno | chega, com paciência demais |
| bom | desce rápido e para |
| grande | pula de um lado para o outro |
| grande demais | cada pulo sobe mais: diverge |

Em uma tigela $f = \frac{k}{2}x^2$, o limite é $\alpha < \frac{2}{k}$. Quanto mais **fechada** a tigela, menor o passo permitido.

```conta
De onde vem o limite $\frac{2}{k}$
f' = \frac{k}{2} \cdot 2x = kx | a derivada da tigela
x_{\text{novo}} = x - \alpha k x = (1 - \alpha k)x | cada volta multiplica o $x$ pelo mesmo fator
\lvert 1 - \alpha k \rvert < 1 | para chegar a zero, o fator precisa encolher
-1 < 1 - \alpha k < 1 | abra o módulo
\alpha k < 2 \text{ e } \alpha k > 0 | o lado esquerdo dá o primeiro; o direito, o segundo
0 < \alpha < \frac{2}{k} | divida por $k$, que é positivo
```

Na figura lá de cima, $f = 0,5x^2 + 2y^2$. Na direção $y$, $k = 4$, e o limite é $\frac{2}{4} = 0,5$. É exatamente onde ele sai voando.

| $\alpha$ em $f = x^2$, com $k = 2$ | fator | a partir de $x = 3$ |
| --- | --- | --- |
| 0,1 | 0,8 | 3; 2,4; 1,92 |
| 0,5 | 0 | 3; 0: chegou |
| 0,9 | $-0,8$ | 3; $-2,4$; 1,92 |
| 1,1 | $-1,2$ | 3; $-3,6$; 4,32: foge |

> [!nao] “Passo maior chega antes”
>
> Só até certo ponto. O gradiente vale **onde você está**. Um passo enorme confia em uma informação que já venceu.

## O vale comprido

Se o terreno é muito inclinado em uma direção e quase plano em outra, o gradiente aponta para a **parede**, e não para o fundo. O caminho vira um zigue-zague. O culpado é a diferença entre as [curvaturas](/conceitos/teste-da-hessiana).

Remédios comuns: pôr as variáveis na **mesma escala** antes de começar, ou usar **inércia**, somando um pouco do passo anterior, como uma bola pesada que não muda de direção a cada pedrinha.

## Onde ele para

Para onde $\nabla f = 0$. Pode ser o mínimo global, um [local](/conceitos/maximos-e-minimos) ou até uma sela. Se a função é **convexa**, uma tigela só, qualquer parada é a certa.

> [!atencao] Comparado com Newton
>
> O [método de Newton](/conceitos/metodo-de-newton) usa também a curvatura e chega em pouquíssimos passos. Mas, com um milhão de variáveis, a hessiana tem um **trilhão** de números. O gradiente tem um milhão. Por isso, em problemas enormes, ganha o método simples.

## Indo mais fundo: treinar é descer

O erro de uma rede neural é uma função dos seus pesos: bilhões de variáveis. Treinar é achar um ponto baixo desse terreno. E a receita é a deste tópico, com um truque. Calcular o gradiente exato exigiria passar por **todos** os exemplos a cada passo. Então usa-se um punhado sorteado. O gradiente sai **torto**, com ruído, mas aponta para o lado certo, em média, e custa milhares de vezes menos.

É o gradiente descendente **estocástico**. O ruído, que parecia um defeito, ajuda: ele empurra para fora das selas e dos vales estreitos. Por trás de tradutores, geradores de imagem e assistentes, há bilhões de passinhos morro abaixo, no nevoeiro, guiados por derivadas parciais. **Cauchy** descreveu o método em 1847, para calcular órbitas.

## Treine

**1.** Um passo em $f(x) = x^2$, de $x = 3$, com $\alpha = 0,1$.

> [!resposta] Ver a resposta
>
> $f'(x) = 2x$, e em 3 vale 6.
>
> $3 - 0,1 \cdot 6 = 3 - 0,6$ = **2,4**.
>
> A altura caiu de 9 para 5,76.

**2.** O mesmo, com $\alpha = 1$. O que acontece?

> [!resposta] Ver a resposta
>
> Primeiro: $3 - 1 \cdot 6 = -3$.
>
> Depois, em $-3$ a derivada é $-6$: $-3 - 1 \cdot (-6) = 3$.
>
> **Fica pulando entre 3 e $-3$ para sempre**. O fator é $1 - 2 = -1$: troca o sinal e não encolhe.

**3.** Como procurar um **máximo**?

> [!resposta] Ver a resposta
>
> **Some em vez de subtrair**: ande a favor do gradiente.
>
> Exemplo em $f = -x^2$, de $x = 3$ com $\alpha = 0,1$: $f' = -6$, e $3 + 0,1 \cdot (-6) = 2,4$. Aproximou-se do topo, em 0.
