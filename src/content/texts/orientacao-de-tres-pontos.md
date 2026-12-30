> [!definicao]
>
> A **orientação** de $A, B, C$ é o sinal de

$$
\operatorname{ori}(A, B, C) = (x_B - x_A)(y_C - y_A) - (y_B - y_A)(x_C - x_A)
$$

| Sinal | $C$ está |
| --- | --- |
| $> 0$ | à **esquerda** de quem vai de $A$ a $B$ |
| $< 0$ | à **direita** |
| $= 0$ | na linha |

> [!analogia] O carona
>
> O carro vai de $A$ para $B$. Você, no banco de trás, vê um posto pela janela. É a janela da esquerda ou a da direita? Você não calcula ângulo nem distância: só o **lado**. O computador também não precisa de mais que isso.

```figura
titulo: Mova o C
plano: -1 8 -1 6
altura: igual
controle: x 0 7 2 0.5
controle: y 0 5 4 0.5
leitura: ori = {5*(y-1)-2*(x-1)}. Positivo, esquerda; negativo, direita
curva neutro: 1+0.4*(x-1)
poligono verde: 1 1 6 3 x y
seta lilas: 1 1 6 3
ponto lilas: 1 1 | A @ 0.7 0.6
ponto lilas: 6 3 | B @ 6.4 2.7
ponto ambar: x y | C
```

## Passo a passo

**$A(1, 1)$, $B(6, 3)$, $C(2, 4)$.**

### 1. De A a B

$(5, 2)$

### 2. De A a C

$(1, 3)$

### 3. Cruze

$5 \cdot 3 - 2 \cdot 1 = 13$

### 4. Leia

positivo: **esquerda**, volta anti-horária

A área do triângulo é $\frac{13}{2}$.

É a terceira casa do [produto vetorial](/conceitos/produto-vetorial): para cima ou para baixo da folha.

## O que se faz com ela

- **[Segmentos se cruzam?](/conceitos/dois-segmentos-se-cruzam)** quatro orientações.
- **[Fecho convexo](/conceitos/fecho-convexo):** só virar para a esquerda.
- **Ponto dentro do triângulo:** mesma orientação nos três lados.
- **Polígono convexo:** todas as viradas para o mesmo lado.
- **Face de costas:** em 3D, triângulo que aparece horário na tela está de costas e nem é pintado. Isso corta metade do trabalho da placa de vídeo.

## Por que não usar ângulo

Dá para achar o lado com arco tangente. É lento, tem o problema da volta em 360°, e erra com pontos muito próximos. A orientação usa **duas multiplicações**, e com coordenadas inteiras é **exata**.

> [!nao] O zero traiçoeiro
>
> Com números quebrados, três pontos alinhados podem dar $0,00000000001$. Um programa que confia no sinal acha que virou, outro que fez a conta em outra ordem acha que não, e os dois se contradizem. Soluções: coordenadas inteiras, ou refazer a conta com mais precisão quando o resultado é muito pequeno.

> [!nao] Na tela, inverte
>
> Com o $y$ para **baixo**, positivo passa a ser a **direita**. Escolha uma convenção e não misture.

> [!sim] Trocar dois, troca o sinal
>
> $\operatorname{ori}(A, B, C) = -\operatorname{ori}(B, A, C)$. Rodar os três não muda: $\operatorname{ori}(B, C, A)$ é igual. São as regras do [determinante](/conceitos/propriedades-dos-determinantes).

## Em 3D

O ponto $D$ está de que lado do plano $ABC$? O sinal do [produto misto](/conceitos/produto-misto-e-volume) de $\overrightarrow{AB}$, $\overrightarrow{AC}$, $\overrightarrow{AD}$. A mesma ideia, um degrau acima.

## Treine

**1.** $A(0, 0)$, $B(4, 0)$, $C(2, -1)$.

> [!resposta] Ver a resposta
>
> $-4$: **direita**.

**2.** $(0, 0)$, $(2, 3)$, $(4, 6)$.

> [!resposta] Ver a resposta
>
> $0$: alinhados.

**3.** $\operatorname{ori}(A, B, C) = 7$. E $\operatorname{ori}(C, B, A)$?

> [!resposta] Ver a resposta
>
> $-7$.
