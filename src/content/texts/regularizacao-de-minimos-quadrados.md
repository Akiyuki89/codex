> [!definicao]
>
> A **regularização** acrescenta uma multa ao [erro](/conceitos/minimos-quadrados). Na versão **ridge**, minimiza-se

$$
\lVert \vec{b} - A\vec{x} \rVert^2 + \lambda\lVert \vec{x} \rVert^2
$$

e a solução é $(A^TA + \lambda I)\,\hat{x} = A^T\vec{b}$. O número $\lambda \geq 0$ é o peso da multa.

> [!analogia] O cachorro na guia
>
> Sem guia, ele corre atrás de qualquer cheiro: um passarinho, um papel. Com a guia curta demais, não anda. Com a guia certa, ele explora sem fugir. Os coeficientes são o cachorro, os cheiros são o ruído dos dados, e $\lambda$ é o quanto você encurta a guia.

```figura
titulo: Quanto maior a multa, mais perto do zero
plano: -1 5.4 -1 4.4
altura: igual
controle: l 0 10 1 0.5
leitura: λ = {l}   coeficientes = ({4*4/(4+l)}, {3*1/(1+l)})
nivel neutro: 4*(x-4)^2+(y-3)^2 1
nivel neutro: 4*(x-4)^2+(y-3)^2 4
nivel neutro: 4*(x-4)^2+(y-3)^2 10
ponto lilas: 4 3 | sem multa @ 4.3 3.7
parametrica verde: 16/(4+t) 3/(1+t) 0 60
circulo neutro: 0 0 raiz((16/(4+l))^2+(3/(1+l))^2)
ponto ambar: 16/(4+l) 3/(1+l)
```

A direção em que os dados informam **pouco**, a vertical, é a que encolhe primeiro. Onde há certeza, a multa quase não mexe.

## Passo a passo

**Duas colunas quase iguais: $A = \begin{pmatrix} 1 & 1 \\ 1 & 1,01 \end{pmatrix}$ e $\vec{b} = (2;\; 2,03)$.**

### 1. Sem multa

$0,01x_2 = 0,03$: $x = (-1, 3)$

### 2. Um erro mínimo em b

$2,01$ no lugar de $2,03$: $x = (1, 1)$

### 3. Com λ = 0,1

nos dois casos, cerca de $(1, 1)$

Mudar um centésimo em um dado virou $(-1, 3)$ em $(1, 1)$: a solução pura é um **barco leve** em mar agitado. A multa é o lastro.

## Por que sempre tem solução

$A^TA$ pode ser singular, e $A^TA + \lambda I$ **nunca** é, para $\lambda > 0$: soma-se $\lambda$ a todos os [autovalores](/conceitos/propriedades-dos-autovalores), e nenhum fica zero.

## Ridge ou lasso

| | Ridge | Lasso |
| --- | --- | --- |
| Multa | $\lambda\sum x_i^2$ | $\lambda\sum \lvert x_i \rvert$ |
| Efeito | encolhe todos | **zera** alguns |
| Fórmula | sim | não, só por etapas |
| Bom para | colunas parecidas | escolher o que importa |

O lasso zera por causa dos **bicos** do losango, como se viu em [normas](/conceitos/normas-de-vetores). Se você mediu 200 coisas e quer saber quais 8 interessam, é ele.

> [!nao] Ponha tudo na mesma escala antes
>
> Altura em metros tem coeficiente grande; em centímetros, pequeno. A multa puniria um e perdoaria o outro, sem motivo. Desconte a média e divida pelo desvio antes de ajustar. E **não** multe o termo constante.

## Escolher λ

- $\lambda = 0$: mínimos quadrados puros.
- $\lambda$ enorme: tudo zero.
- No meio: teste vários e veja qual **prevê melhor** dados guardados à parte.

O erro nos dados usados sempre **aumenta** com $\lambda$. O erro nos dados novos costuma cair, e depois subir. Pare no fundo do vale.

> [!sim] O outro jeito de ver
>
> Regularizar é declarar uma opinião: “na falta de prova, acho que os coeficientes são pequenos”. Com poucos dados, a opinião manda. Com muitos, os dados falam mais alto.

## Onde aparece

- **Redes neurais:** a mesma multa tem o nome de *weight decay*.
- **Tomografia e fotos borradas:** recuperar a imagem é um sistema instável; sem multa, sai chuvisco.

## Treine

**1.** Uma coluna $A = (1, 2)$, $\vec{b} = (3, 6)$, $\lambda = 5$. Ache $x$.

> [!resposta] Ver a resposta
>
> $\frac{15}{5 + 5} = 1,5$. Sem multa seria 3.

**2.** Aumentei $\lambda$. O erro nos dados de treino sobe ou desce?

> [!resposta] Ver a resposta
>
> **Sobe**, sempre (ou fica igual).

**3.** Quero saber quais de 50 fatores importam. Ridge ou lasso?

> [!resposta] Ver a resposta
>
> **Lasso**.
