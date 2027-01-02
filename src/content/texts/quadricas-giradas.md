> [!definicao]
>
> A equação geral de uma [quádrica](/conceitos/reconhecer-uma-quadrica) é

$$
\vec{x}^{\,T}A\vec{x} + \vec{b} \cdot \vec{x} + c = 0
$$

$A$ é simétrica: os quadrados na diagonal e **metade** de cada termo cruzado fora dela.

> [!analogia] O ovo dentro da caixa de mudança
>
> O ovo está perfeito. Só que a caixa foi jogada em um canto da sala, inclinada. Medido pelas paredes da **sala**, ele parece ter uma equação horrível. Vá até ele e incline a cabeça junto. É um ovo.

```figura
titulo: Um elipsoide torto
plano: -2.8 2.8 -2.2 2.5
altura: igual
eixos: nenhum
vista: 30 22
controle: g 0 90 40 5
leitura: inclinado {g}°. As setas são os eixos dele
superficie3 neutro: 2.2*cos(u)*sen(v)*cos(g*pi/180)-0.9*cos(v)*sen(g*pi/180) 1.1*sen(u)*sen(v) 2.2*cos(u)*sen(v)*sen(g*pi/180)+0.9*cos(v)*cos(g*pi/180) 0 6.2832 0 3.1416
seta3 verde: 0 0 0 2.6*cos(g*pi/180) 0 2.6*sen(g*pi/180)
seta3 lilas: 0 0 0 0 1.6 0
seta3 ambar: 0 0 0 -1.4*sen(g*pi/180) 0 1.4*cos(g*pi/180)
```

## Fora do lugar: complete quadrados

**$x^2 + 4y^2 + z^2 - 2x + 16y - 4z + 17 = 0$.**

### 1. Agrupe

$(x^2 - 2x) + 4(y^2 + 4y) + (z^2 - 4z) = -17$

### 2. Complete

$(x - 1)^2 + 4(y + 2)^2 + (z - 2)^2 = -17 + 1 + 16 + 4$

### 3. Leia

$= 4$: elipsoide de centro $(1, -2, 2)$ e semieixos $2, 1, 2$

```conta
Os passos 1 e 2, com o cuidado do 4
x^2 - 2x = (x - 1)^2 - 1 | metade de 2 é 1
4(y^2 + 4y) = 4\left[(y + 2)^2 - 4\right] | tire o 4 antes; metade de 4 é 2
= 4(y + 2)^2 - 16 | o 4 de fora multiplica o que sai
z^2 - 4z = (z - 2)^2 - 4 | metade de 4 é 2
(x - 1)^2 + 4(y + 2)^2 + (z - 2)^2 = 4 | $-17 + 1 + 16 + 4 = 4$
\frac{(x - 1)^2}{4} + \frac{(y + 2)^2}{1} + \frac{(z - 2)^2}{4} = 1 | divida por 4: semieixos 2, 1 e 2
```

## Girada: autovalores

**$2xy + 2xz + 2yz = 1$.** Só termos cruzados. Que bicho é esse?

### 1. A matriz

$A = \begin{pmatrix} 0 & 1 & 1 \\ 1 & 0 & 1 \\ 1 & 1 & 0 \end{pmatrix}$

### 2. Autovalores

$2, -1, -1$

### 3. Nos eixos novos

$2X^2 - Y^2 - Z^2 = 1$

### 4. Reconheça

um positivo e dois negativos: [hiperboloide](/conceitos/hiperboloides) de **duas** folhas

### 5. O eixo

autovetor de 2: a diagonal $(1, 1, 1)$

De onde vem cada autovalor? Um autovetor é uma seta que a matriz só estica. Teste três setas:

```conta
Achar e conferir os autovalores
A(1, 1, 1) = (2, 2, 2) | cada linha soma duas casas: esticou 2 vezes
A(1, -1, 0) = (-1, 1, 0) | virou ao contrário: autovalor $-1$
A(1, 1, -2) = (-1, -1, 2) | também: autovalor $-1$
2 - 1 - 1 = 0 | a soma bate com a diagonal de $A$, que é $0 + 0 + 0$
```

E por que os coeficientes novos são os autovalores?

```conta
A equação nos eixos novos
\vec{x} = X\hat{e}_1 + Y\hat{e}_2 + Z\hat{e}_3 | os $\hat{e}$ são os autovetores, de tamanho 1, em ângulo reto
A\vec{x} = 2X\hat{e}_1 - Y\hat{e}_2 - Z\hat{e}_3 | a matriz só estica cada um
\vec{x} \cdot A\vec{x} = 2X^2 - Y^2 - Z^2 | os produtos cruzados são zero
2X^2 - Y^2 - Z^2 = 1 | a equação sem termos misturados
```

Confira com um ponto: $(a, a, a)$ na equação original dá $6a^2 = 1$. Na nova, $X = a\sqrt{3}$, e $2 \cdot 3a^2 = 6a^2$. Igual.

Como os dois últimos são iguais, ele é de **revolução** em torno dessa diagonal.

> [!nao] Metade fora da diagonal
>
> $2xy$ põe **1** em cada uma das duas casas, não 2. Errar aqui muda os autovalores e o tipo.

## Os sinais dizem tudo

Com o lado direito igual a 1, e nenhum autovalor zero:

| Sinais | Quádrica |
| --- | --- |
| $+ + +$ | elipsoide |
| $+ + -$ | hiperboloide de uma folha |
| $+ - -$ | hiperboloide de duas folhas |
| $- - -$ | nada |

Com um autovalor **zero**: [paraboloide](/conceitos/paraboloides), se sobra termo de 1º grau naquela direção, ou [cilindro](/conceitos/cilindros-e-cones), se não sobra.

E os sinais não mudam, seja qual for a base escolhida: é a lei da inércia de Sylvester.

## Achar o centro sem completar

O centro é onde o [gradiente](/conceitos/gradiente-de-uma-funcao) é zero: $2A\vec{x} = -\vec{b}$. Um sistema linear. Se $\det A \neq 0$, há um centro. Se é zero, pode não haver, como no paraboloide, ou haver uma reta deles, como no cilindro.

No exemplo que só precisava completar quadrados:

```conta
O centro pelo gradiente
2x - 2 = 0 \;\Rightarrow\; x = 1 | derive $x^2 - 2x$
8y + 16 = 0 \;\Rightarrow\; y = -2 | derive $4y^2 + 16y$
2z - 4 = 0 \;\Rightarrow\; z = 2 | derive $z^2 - 4z$
(1, -2, 2) | o mesmo centro, sem completar nada
```

> [!sim] Onde isso é diário
>
> A incerteza da posição de um satélite é um elipsoide torto. A [análise de componentes](/conceitos/pca) de dados acha os eixos da nuvem do mesmo jeito. E a tensão dentro de uma viga é uma quádrica: os autovetores são as direções em que ela racha.

## Treine

**1.** $x^2 + y^2 + z^2 - 6z = 0$?

> [!resposta] Ver a resposta
>
> $z^2 - 6z = (z - 3)^2 - 9$.
>
> $x^2 + y^2 + (z - 3)^2 = 9$.
>
> **Esfera** de centro $(0, 0, 3)$ e raio 3.

**2.** $xy = 1$, no espaço?

> [!resposta] Ver a resposta
>
> A matriz tem $\frac{1}{2}$ nas duas casas do $xy$, e zero no resto.
>
> $(1, 1, 0) \to \frac{1}{2}(1, 1, 0)$; $(1, -1, 0) \to -\frac{1}{2}(1, -1, 0)$; $(0, 0, 1) \to \vec{0}$.
>
> Autovalores $\pm\frac{1}{2}$ e $0$: cilindro **hiperbólico**.

**3.** Autovalores $3, 3, 5$ e lado direito 15. Semieixos?

> [!resposta] Ver a resposta
>
> $3X^2 + 3Y^2 + 5Z^2 = 15$.
>
> Divida por 15: $\frac{X^2}{5} + \frac{Y^2}{5} + \frac{Z^2}{3} = 1$.
>
> Semieixos $\sqrt{5}, \sqrt{5}, \sqrt{3}$.
