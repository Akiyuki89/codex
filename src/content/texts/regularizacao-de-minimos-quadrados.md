> [!definicao]
>
> A **regularização** acrescenta uma multa ao [erro](/conceitos/minimos-quadrados). Na versão **ridge**, minimiza-se

$$
\lVert \vec{b} - A\vec{x} \rVert^2 + \lambda\lVert \vec{x} \rVert^2
$$

e a solução é $(A^TA + \lambda I)\,\hat{x} = A^T\vec{b}$. O número $\lambda \geq 0$ é o peso da multa.

```conta
Por que o $\lambda$ entra na diagonal
\lVert \vec{b} - A\vec{x} \rVert^2 + \lVert \vec{0} - \sqrt{\lambda}\,\vec{x} \rVert^2 | a multa é um erro a mais: $\sqrt{\lambda}\,\vec{x}$ querendo ser zero
\begin{pmatrix} A \\ \sqrt{\lambda}\,I \end{pmatrix}\vec{x} = \begin{pmatrix} \vec{b} \\ \vec{0} \end{pmatrix} | tudo vira um sistema só, mais alto
(A^TA + \sqrt{\lambda}I \cdot \sqrt{\lambda}I)\,\hat{x} = A^T\vec{b} + \sqrt{\lambda}I\,\vec{0} | as equações normais dele
(A^TA + \lambda I)\,\hat{x} = A^T\vec{b} | $\sqrt{\lambda} \cdot \sqrt{\lambda} = \lambda$, e o resto é zero
```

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

---

```conta
Sem multa, com os dois valores de $\vec{b}$
x_1 + x_2 = 2 \quad x_1 + 1,01x_2 = 2,03 | as duas equações
0,01x_2 = 0,03 \;\Rightarrow\; x_2 = 3 | subtraia: dividir por 0,01 multiplica por 100
x_1 = 2 - 3 = -1 | volte na primeira
0,01x_2 = 0,01 \;\Rightarrow\; x_2 = 1, \; x_1 = 1 | agora com 2,01: outra resposta
```

```conta
Com a multa $\lambda = 0,1$ e $b_2 = 2,03$
A^TA = \begin{pmatrix} 2 & 2,01 \\ 2,01 & 2,0201 \end{pmatrix} | os encontros das colunas
2,1x_1 + 2,01x_2 = 4,03 | some 0,1 à diagonal; à direita, $2 + 2,03$
2,01x_1 + 2,1201x_2 = 4,0503 | à direita, $2 + 1,01 \cdot 2,03$
2,1 \cdot 2,1201 - 2,01^2 \approx 0,4121 | o determinante: longe de zero, e isso segura a resposta
x_1 \approx \frac{0,4029}{0,4121} \approx 0,98 | regra de Cramer, com $4,03 \cdot 2,1201 - 2,01 \cdot 4,0503$
x_2 \approx \frac{0,4053}{0,4121} \approx 0,98 | com $2,1 \cdot 4,0503 - 2,01 \cdot 4,03$
```

Mudar um centésimo em um dado virou $(-1, 3)$ em $(1, 1)$: a solução pura é um **barco leve** em mar agitado. A multa é o lastro.

## Por que sempre tem solução

$A^TA$ pode ser singular, e $A^TA + \lambda I$ **nunca** é, para $\lambda > 0$: soma-se $\lambda$ a todos os [autovalores](/conceitos/propriedades-dos-autovalores), e nenhum fica zero.

```conta
Ver com duas colunas iguais
A^TA = \begin{pmatrix} 2 & 2 \\ 2 & 2 \end{pmatrix} | de $A$ com quatro números 1
2 \cdot 2 - 2 \cdot 2 = 0 | determinante zero: sem multa, há infinitas respostas
A^TA + 1 \cdot I = \begin{pmatrix} 3 & 2 \\ 2 & 3 \end{pmatrix} | com $\lambda = 1$
3 \cdot 3 - 2 \cdot 2 = 5 | agora há **uma** resposta
```

```conta
Na figura, cada direção encolhe do seu jeito
4x = 16 \;\Rightarrow\; x = 4 | a direção em que os dados informam muito
(4 + \lambda)x = 16 \;\Rightarrow\; x = \frac{16}{4 + \lambda} | com a multa
\lambda = 1: \; \frac{16}{5} = 3,2 | de 4 para 3,2: perdeu 20%
(1 + \lambda)y = 3: \; \frac{3}{2} = 1,5 | a direção fraca, também com $\lambda = 1$: de 3 para 1,5, **metade**
```

## Ridge ou lasso

| | Ridge | Lasso |
| --- | --- | --- |
| Multa | $\lambda\sum x_i^2$ | $\lambda\sum \lvert x_i \rvert$ |
| Efeito | encolhe todos | **zera** alguns |
| Fórmula | sim | não, só por etapas |
| Bom para | colunas parecidas | escolher o que importa |

O lasso zera por causa dos **bicos** do losango, como se viu em [normas](/conceitos/normas-de-vetores). Se você mediu 200 coisas e quer saber quais 8 interessam, é ele.

```conta
As duas multas em um coeficiente só
(1 - x)^2 + 4x^2 | ridge com $\lambda = 4$: o dado pede $x = 1$
-2(1 - x) + 8x = 0 \;\Rightarrow\; x = \frac{2}{10} = 0,2 | derivada zero: encolheu, e não zerou
(1 - x)^2 + 4|x| | lasso com o mesmo $\lambda$
x > 0: \; -2(1 - x) + 4 = 2 + 2x | a derivada é sempre positiva: andar para a direita só piora
x = 0 | para a esquerda também piora: o mínimo é exatamente **zero**
```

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
> $A^TA = 1 + 4 = 5$ e $A^T\vec{b} = 1 \cdot 3 + 2 \cdot 6 = 15$.
>
> $(5 + 5)x = 15$: $x = 1,5$.
>
> Sem multa, $5x = 15$: seria 3.

**2.** Aumentei $\lambda$. O erro nos dados de treino sobe ou desce?

> [!resposta] Ver a resposta
>
> Sem multa, o ajuste já tem o **menor** erro possível nesses dados. Qualquer outro coeficiente erra igual ou mais.
>
> Na questão 1: com $x = 3$ o erro é 0. Com $x = 1,5$, $(3 - 1,5)^2 + (6 - 3)^2 = 2,25 + 9 = 11,25$.
>
> **Sobe**, sempre (ou fica igual).

**3.** Quero saber quais de 50 fatores importam. Ridge ou lasso?

> [!resposta] Ver a resposta
>
> **Lasso**.
