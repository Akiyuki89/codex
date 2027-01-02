> [!definicao]
>
> Uma base é **ortogonal** se os vetores são perpendiculares entre si. É **ortonormal** se, além disso, todos têm tamanho 1:

$$
\langle \vec{q}_i, \vec{q}_j \rangle = \begin{cases} 1 & i = j \\ 0 & i \neq j \end{cases}
$$

> [!analogia] A parede com esquadro
>
> Para pendurar um quadro, você mede “2 m da porta, 1,5 m do chão”. Funciona porque a parede e o chão estão no **esquadro** e a trena marca metros. Se o chão fosse torto e a trena esticasse, cada medida afetaria a outra. Base ortonormal é casa no esquadro com trena boa.

```figura
titulo: Uma grade girada, com contas fáceis
plano: -3.4 5 -1.6 4.6
altura: igual
controle: g 0 80 15 5
leitura: (4, 3) nesta base: {4*cos(g*pi/180)+3*sen(g*pi/180)} e {-4*sen(g*pi/180)+3*cos(g*pi/180)}
segmento neutro: -9*cos(g*pi/180) -9*sen(g*pi/180) 9*cos(g*pi/180) 9*sen(g*pi/180)
segmento neutro: 9*sen(g*pi/180) -9*cos(g*pi/180) -9*sen(g*pi/180) 9*cos(g*pi/180)
seta verde: 0 0 cos(g*pi/180) sen(g*pi/180)
seta lilas: 0 0 -sen(g*pi/180) cos(g*pi/180)
seta ambar: 0 0 4 3
tracejado neutro: 4 3 (4*cos(g*pi/180)+3*sen(g*pi/180))*cos(g*pi/180) (4*cos(g*pi/180)+3*sen(g*pi/180))*sen(g*pi/180)
```

## As coordenadas saem sozinhas

Se $\vec{v} = c_1\vec{q}_1 + c_2\vec{q}_2$, faça o produto interno com $\vec{q}_1$. O segundo termo some, e sobra

$$
c_1 = \langle \vec{v}, \vec{q}_1 \rangle
$$

```conta
Por que o segundo termo some
\langle \vec{v}, \vec{q}_1 \rangle = \langle c_1\vec{q}_1 + c_2\vec{q}_2, \; \vec{q}_1 \rangle | troque $\vec{v}$ pela mistura
= c_1\langle \vec{q}_1, \vec{q}_1 \rangle + c_2\langle \vec{q}_2, \vec{q}_1 \rangle | linearidade
= c_1 \cdot 1 + c_2 \cdot 0 | tamanho 1, e perpendiculares
= c_1 | um produto interno entrega a coordenada
```

**$\vec{v} = (2, 11)$ na base $\vec{q}_1 = \left(\frac{3}{5}, \frac{4}{5}\right)$, $\vec{q}_2 = \left(-\frac{4}{5}, \frac{3}{5}\right)$.**

### 1. Primeira

$\frac{6 + 44}{5} = 10$

### 2. Segunda

$\frac{-8 + 33}{5} = 5$

### 3. Confira

$10\vec{q}_1 + 5\vec{q}_2 = (6 - 4,\; 8 + 3) = (2, 11)$ ✓

---

```conta
As contas do exemplo
\frac{3}{5} \cdot \left(-\frac{4}{5}\right) + \frac{4}{5} \cdot \frac{3}{5} = 0 | a base é perpendicular
\frac{9}{25} + \frac{16}{25} = 1 | e cada vetor mede 1
c_1 = 2 \cdot \frac{3}{5} + 11 \cdot \frac{4}{5} = \frac{50}{5} = 10 | $\vec{v}$ com $\vec{q}_1$
c_2 = 2 \cdot \left(-\frac{4}{5}\right) + 11 \cdot \frac{3}{5} = \frac{25}{5} = 5 | $\vec{v}$ com $\vec{q}_2$
10\left(\frac{3}{5}, \frac{4}{5}\right) + 5\left(-\frac{4}{5}, \frac{3}{5}\right) | monte de volta
= (6, 8) + (-4, 3) = (2, 11) | chegou em $\vec{v}$
```

Compare com o [método geral](/conceitos/coordenadas-em-uma-base), que pede um sistema.

> [!nao] Se os vetores não medem 1
>
> Em uma base só **ortogonal**, divida: $c_1 = \frac{\langle \vec{v}, \vec{b}_1 \rangle}{\langle \vec{b}_1, \vec{b}_1 \rangle}$. Se nem ortogonal for, esta fórmula está **errada**.

## Régua e ângulo funcionam

Em coordenadas ortonormais, tudo é como nos eixos comuns:

$$
\lVert \vec{v} \rVert^2 = c_1^2 + c_2^2 + \dots \qquad \langle \vec{u}, \vec{v} \rangle = a_1c_1 + a_2c_2 + \dots
$$

```conta
De onde vem a primeira
\langle c_1\vec{q}_1 + c_2\vec{q}_2, \; c_1\vec{q}_1 + c_2\vec{q}_2 \rangle | o vetor com ele mesmo
= c_1^2\langle \vec{q}_1, \vec{q}_1 \rangle + 2c_1c_2\langle \vec{q}_1, \vec{q}_2 \rangle + c_2^2\langle \vec{q}_2, \vec{q}_2 \rangle | abra como um quadrado
= c_1^2 \cdot 1 + 2c_1c_2 \cdot 0 + c_2^2 \cdot 1 | os produtos internos da base são 1, 0 e 1
= c_1^2 + c_2^2 | Pitágoras, nas coordenadas novas
```

No exemplo: $10^2 + 5^2 = 125$ e $2^2 + 11^2 = 125$. É a identidade de **Parseval**: a “energia” do vetor é a soma das energias das partes.

## Fazer uma

Se a base já é ortogonal, divida cada vetor pelo tamanho. $(1, 1)$ e $(1, -1)$ viram

$$
\frac{1}{\sqrt{2}}(1, 1) \qquad \frac{1}{\sqrt{2}}(1, -1)
$$

O tamanho dos dois é $\sqrt{1^2 + 1^2} = \sqrt{2}$. Depois de dividir: $\left(\frac{1}{\sqrt{2}}\right)^2 + \left(\frac{1}{\sqrt{2}}\right)^2 = \frac{1}{2} + \frac{1}{2} = 1$ ✓.

Se não é, use [Gram-Schmidt](/conceitos/processo-de-gram-schmidt). **Todo** espaço de dimensão finita com produto interno tem bases ortonormais.

## Jogar fora sem dor

Quer guardar só uma parte de um vetor? Em base ortonormal, apague as coordenadas **menores**. O erro ao quadrado é exatamente a soma dos quadrados do que você apagou. E o que sobrou não precisa ser recalculado.

```conta
Apagar o 5 do exemplo
\vec{v} = 10\vec{q}_1 + 5\vec{q}_2 | as duas coordenadas
10\vec{q}_1 = (6, 8) | guarde só a maior
(2, 11) - (6, 8) = (-4, 3) | o erro
16 + 9 = 25 = 5^2 | o erro ao quadrado é o quadrado do que foi apagado
\frac{100}{125} = 0,8 | com metade dos números, ficou 80% da energia
```

É como funciona o MP3 e o JPEG: troque para uma base ortonormal em que quase toda a energia se concentra em poucas coordenadas, e apague as outras.

> [!sim] Conferir de uma vez
>
> Ponha os vetores nas colunas de $Q$ e calcule $Q^TQ$. Deu a identidade? É ortonormal. É a [matriz de Gram](/conceitos/matriz-de-gram).

## Treine

**1.** Normalize $(3, 0, 4)$.

> [!resposta] Ver a resposta
>
> Tamanho: $\sqrt{9 + 0 + 16} = 5$.
>
> Divida cada casa por 5: $\left(\frac{3}{5}, 0, \frac{4}{5}\right) = (0,6;\; 0;\; 0,8)$.

**2.** Coordenadas de $(3, 1)$ na base $\frac{1}{\sqrt{2}}(1, 1)$, $\frac{1}{\sqrt{2}}(1, -1)$.

> [!resposta] Ver a resposta
>
> Com o primeiro: $\frac{3 + 1}{\sqrt{2}} = \frac{4}{\sqrt{2}} = 2\sqrt{2}$.
>
> Com o segundo: $\frac{3 - 1}{\sqrt{2}} = \frac{2}{\sqrt{2}} = \sqrt{2}$.
>
> Confira o tamanho: $8 + 2 = 10$ e $3^2 + 1^2 = 10$ ✓.

**3.** Em base ortonormal, $\vec{v}$ tem coordenadas $(2, -1, 2)$. Tamanho?

> [!resposta] Ver a resposta
>
> $\sqrt{2^2 + (-1)^2 + 2^2} = \sqrt{9} = 3$.
