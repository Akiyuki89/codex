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

Note que os passos **encolhem sozinhos**: perto do fundo, o gradiente é pequeno.

## O tamanho do passo

| $\alpha$ | O que acontece |
| --- | --- |
| muito pequeno | chega, com paciência demais |
| bom | desce rápido e para |
| grande | pula de um lado para o outro |
| grande demais | cada pulo sobe mais: diverge |

Em uma tigela $f = \frac{k}{2}x^2$, o limite é $\alpha < \frac{2}{k}$. Quanto mais **fechada** a tigela, menor o passo permitido.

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
> $3 - 0,1 \cdot 6 = 2,4$.

**2.** O mesmo, com $\alpha = 1$. O que acontece?

> [!resposta] Ver a resposta
>
> $3 - 6 = -3$, depois volta a 3: fica pulando para sempre.

**3.** Como procurar um **máximo**?

> [!resposta] Ver a resposta
>
> Some em vez de subtrair: ande a favor do gradiente.
