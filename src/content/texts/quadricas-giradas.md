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

> [!sim] Onde isso é diário
>
> A incerteza da posição de um satélite é um elipsoide torto. A [análise de componentes](/conceitos/pca) de dados acha os eixos da nuvem do mesmo jeito. E a tensão dentro de uma viga é uma quádrica: os autovetores são as direções em que ela racha.

## Treine

**1.** $x^2 + y^2 + z^2 - 6z = 0$?

> [!resposta] Ver a resposta
>
> Esfera de centro $(0, 0, 3)$ e raio 3.

**2.** $xy = 1$, no espaço?

> [!resposta] Ver a resposta
>
> Autovalores $\pm\frac{1}{2}$ e $0$: cilindro **hiperbólico**.

**3.** Autovalores $3, 3, 5$ e lado direito 15. Semieixos?

> [!resposta] Ver a resposta
>
> $\sqrt{5}, \sqrt{5}, \sqrt{3}$.
