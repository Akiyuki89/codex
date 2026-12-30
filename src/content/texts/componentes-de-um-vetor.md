> [!definicao]
>
> As **componentes** de um vetor são o quanto ele anda **de lado** e o quanto anda **para cima**. Entre dois pontos, é a **chegada menos a saída**:

$$
\overrightarrow{AB} = B - A = (x_2 - x_1,\; y_2 - y_1)
$$

> [!analogia] A sombra da escada
>
> Uma escada encostada na parede tem uma sombra no chão, ao meio-dia, e uma sombra na parede, ao fim da tarde. A primeira conta quanto ela **avança**; a segunda, quanto ela **sobe**. As duas sombras juntas dizem tudo sobre a escada. São as componentes dela.

```figura
titulo: A seta e as suas duas sombras
plano: -0.8 7 -0.8 5.4
altura: igual
controle: g 0 90 37 1
leitura: ângulo {g}°   de lado: {5*cos(g*pi/180)}   para cima: {5*sen(g*pi/180)}
arco neutro: 0 0 1 0 g
seta verde: 0 0 5*cos(g*pi/180) 0
seta lilas: 0 0 0 5*sen(g*pi/180)
tracejado neutro: 5*cos(g*pi/180) 0 5*cos(g*pi/180) 5*sen(g*pi/180)
tracejado neutro: 0 5*sen(g*pi/180) 5*cos(g*pi/180) 5*sen(g*pi/180)
seta ambar: 0 0 5*cos(g*pi/180) 5*sen(g*pi/180)
```

Gire a seta. Deitada, ela é só sombra no chão. Em pé, só sombra na parede. No meio, as duas dividem o serviço.

## Entre dois pontos

**De $A = (2, 7)$ até $B = (6, 4)$.**

### 1. Chegada menos saída, em x

$6 - 2 = 4$

### 2. O mesmo em y

$4 - 7 = -3$

### 3. Junte

$\overrightarrow{AB} = (4, -3)$

### 4. Leia

4 para a direita, 3 para **baixo**

> [!nao] A ordem importa
>
> $A - B = (-4, 3)$ é o caminho de **volta**. Confira somando: a saída mais o vetor tem de dar a chegada. $(2, 7) + (4, -3) = (6, 4)$. Certo.

## Com o tamanho e o ângulo

Muitas vezes se sabe **quanto** e **em que ângulo**: “puxou com força 10, a 30°”. A seta é a hipotenusa, e as componentes são os [catetos](/conceitos/catetos-e-hipotenusa):

$$
v_x = \lVert \vec{v} \rVert \cos\theta \qquad v_y = \lVert \vec{v} \rVert \operatorname{sen}\theta
$$

O símbolo $\lVert \vec{v} \rVert$ é o tamanho da seta, e $\theta$ é o ângulo com o eixo $x$.

**Força 10 a 30°:** $v_x = 10 \cdot 0,87 = 8,7$ e $v_y = 10 \cdot 0,5 = 5$. Dos 10 de esforço, 8,7 puxam para a frente e 5 levantam.

> [!atencao] E o ângulo medido com a vertical?
>
> Aí seno e cosseno trocam de lugar. Não decore “x é cosseno”. Pense: o cosseno é do lado **encostado** no ângulo.

## Voltar: das componentes ao ângulo

Com $(4, 3)$, a tangente do ângulo é $\frac{3}{4}$, e $\theta = \arctan(0,75) \approx 37°$.

Mas cuidado: $(-4, -3)$ dá a **mesma** fração, $\frac{-3}{-4} = 0,75$, e aponta para o lado oposto. Some 180° quando $x$ for negativo.

## Os passos unitários

Dois vetores servem de tijolo para todos os outros:

$$
\vec{i} = (1, 0) \qquad \vec{j} = (0, 1)
$$

$\vec{i}$ é um passo para a direita; $\vec{j}$, um passo para cima. Com eles, a lista vira uma receita:

$$
(4, 3) = 4\vec{i} + 3\vec{j}
$$

“Quatro passos de lado, três para cima.” Livros de engenharia escrevem quase tudo assim.

## Para que decompor

Porque **as direções não se misturam**. Uma bola chutada tem um movimento para a frente e outro para cima e para baixo. A gravidade só mexe no segundo. Separando, um problema difícil vira dois fáceis, e no fim se junta.

> [!sim] Escolha o eixo que ajuda
>
> Em uma rampa, os eixos melhores são o **da rampa** e o que sai dela, e não o chão e a parede. A seta é a mesma; muda quem mede.

## Treine

**1.** Componentes de $\overrightarrow{AB}$, com $A = (-1, 4)$ e $B = (3, 9)$.

> [!resposta] Ver a resposta
>
> $(4, 5)$.

**2.** Um vetor de tamanho 6 faz 60° com o eixo $x$. Quais são as componentes?

> [!resposta] Ver a resposta
>
> $(6 \cdot 0,5;\; 6 \cdot 0,87) \approx (3;\; 5,2)$.

**3.** $\overrightarrow{AB} = (2, -6)$ e $B = (5, 0)$. Onde está $A$?

> [!resposta] Ver a resposta
>
> $A = B - \overrightarrow{AB} = (3, 6)$.
