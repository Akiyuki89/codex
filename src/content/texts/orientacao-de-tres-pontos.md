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

## De onde vem

Vire a seta $\overrightarrow{AB}$ de 90° para a esquerda e pergunte se $C$ está **para aquele lado**. Quem mede “para aquele lado” é o [produto escalar](/conceitos/produto-escalar).

```conta
Do giro à fórmula
\overrightarrow{AB} = (p, q) \qquad \overrightarrow{AC} = (u, v) | nomes curtos para as diferenças
(p, q) \to (-q, p) | girar 90° para a esquerda
(-q, p) \cdot (u, v) = -qu + pv | escalar com a seta até $C$
= pv - qu | positivo: $C$ está à **esquerda**
(x_B - x_A)(y_C - y_A) - (y_B - y_A)(x_C - x_A) | troque os nomes de volta
```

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

```conta
Por que é o dobro da área
pv - qu = |\overrightarrow{AB}| \cdot h | escalar com a seta virada: o tamanho dela vezes a altura de $C$
|\overrightarrow{AB}| \cdot h = \text{base} \cdot \text{altura} | é o dobro da área do triângulo
|\overrightarrow{AB}| = \sqrt{25 + 4} = \sqrt{29} \approx 5,39 | no exemplo
h = \frac{13}{5,39} \approx 2,41 | a altura de $C$ sobre a reta $AB$
\frac{5,39 \cdot 2,41}{2} \approx 6,5 | a área, igual a $\frac{13}{2}$
```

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

```conta
Conferir com o exemplo
\operatorname{ori}(B, A, C): \quad (-5)(1) - (-2)(-4) = -13 | de $B(6, 3)$ saem $(-5, -2)$ e $(-4, 1)$
\operatorname{ori}(B, C, A): \quad (-4)(-2) - (1)(-5) = 13 | rodar os três: o mesmo sinal
```

## Em 3D

O ponto $D$ está de que lado do plano $ABC$? O sinal do [produto misto](/conceitos/produto-misto-e-volume) de $\overrightarrow{AB}$, $\overrightarrow{AC}$, $\overrightarrow{AD}$. A mesma ideia, um degrau acima.

```conta
De que lado do chão está $D(1, 1, -3)$?
A(0, 0, 0),\; B(2, 0, 0),\; C(0, 2, 0) | três pontos do chão
\overrightarrow{AB} \times \overrightarrow{AC} = (0, 0, 4) | a normal aponta para cima
(0, 0, 4) \cdot (1, 1, -3) = -12 | negativo: do lado **contrário** ao da normal, embaixo
```

## Treine

**1.** $A(0, 0)$, $B(4, 0)$, $C(2, -1)$.

> [!resposta] Ver a resposta
>
> De $A$ a $B$: $(4, 0)$. De $A$ a $C$: $(2, -1)$.
>
> $4 \cdot (-1) - 0 \cdot 2 = -4$.
>
> Negativo: **direita**.

**2.** $(0, 0)$, $(2, 3)$, $(4, 6)$.

> [!resposta] Ver a resposta
>
> Setas $(2, 3)$ e $(4, 6)$.
>
> $2 \cdot 6 - 3 \cdot 4 = 0$: **alinhados**.

**3.** $\operatorname{ori}(A, B, C) = 7$. E $\operatorname{ori}(C, B, A)$?

> [!resposta] Ver a resposta
>
> De $(A, B, C)$ para $(C, B, A)$ trocaram-se dois pontos, $A$ e $C$.
>
> Uma troca muda o sinal: $-7$.
