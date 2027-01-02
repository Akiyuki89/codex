> [!definicao]
>
> Uma superfície é **regrada** quando é formada por **retas**: uma reta que se move no espaço e varre a superfície.

$$
S(t, s) = \vec{c}(t) + s\,\vec{d}(t)
$$

> [!analogia] O banquinho de palha
>
> Pegue um punhado de espaguete, segure no meio e torça. Cada fio continua reto. O feixe, visto de lado, fica com a **cintura fina** e curva. Nenhuma curva foi usada. Aquele banco de vime com cintura e as torres de usina são isso.

```figura
titulo: Torça o cilindro de fios
plano: -3 3 -2.6 2.8
altura: igual
eixos: nenhum
vista: 30 18
controle: g 0 170 100 5
leitura: torção de {g}°. Todos os fios continuam retos
curva3 neutro: 1.6*cos(t) 1.6*sen(t) -1.6 0 6.2832
curva3 neutro: 1.6*cos(t) 1.6*sen(t) 1.6 0 6.2832
segmento3 verde: 1.6 0 -1.6 1.6*cos(0+g*pi/180) 1.6*sen(0+g*pi/180) 1.6
segmento3 verde: 1.545 0.414 -1.6 1.6*cos(0.262+g*pi/180) 1.6*sen(0.262+g*pi/180) 1.6
segmento3 verde: 1.386 0.8 -1.6 1.6*cos(0.524+g*pi/180) 1.6*sen(0.524+g*pi/180) 1.6
segmento3 verde: 1.131 1.131 -1.6 1.6*cos(0.785+g*pi/180) 1.6*sen(0.785+g*pi/180) 1.6
segmento3 verde: 0.8 1.386 -1.6 1.6*cos(1.047+g*pi/180) 1.6*sen(1.047+g*pi/180) 1.6
segmento3 verde: 0.414 1.545 -1.6 1.6*cos(1.309+g*pi/180) 1.6*sen(1.309+g*pi/180) 1.6
segmento3 verde: 0 1.6 -1.6 1.6*cos(1.571+g*pi/180) 1.6*sen(1.571+g*pi/180) 1.6
segmento3 verde: -0.414 1.545 -1.6 1.6*cos(1.833+g*pi/180) 1.6*sen(1.833+g*pi/180) 1.6
segmento3 verde: -0.8 1.386 -1.6 1.6*cos(2.094+g*pi/180) 1.6*sen(2.094+g*pi/180) 1.6
segmento3 verde: -1.131 1.131 -1.6 1.6*cos(2.356+g*pi/180) 1.6*sen(2.356+g*pi/180) 1.6
segmento3 verde: -1.386 0.8 -1.6 1.6*cos(2.618+g*pi/180) 1.6*sen(2.618+g*pi/180) 1.6
segmento3 verde: -1.545 0.414 -1.6 1.6*cos(2.88+g*pi/180) 1.6*sen(2.88+g*pi/180) 1.6
segmento3 verde: -1.6 0 -1.6 1.6*cos(3.142+g*pi/180) 1.6*sen(3.142+g*pi/180) 1.6
segmento3 verde: -1.545 -0.414 -1.6 1.6*cos(3.403+g*pi/180) 1.6*sen(3.403+g*pi/180) 1.6
segmento3 verde: -1.386 -0.8 -1.6 1.6*cos(3.665+g*pi/180) 1.6*sen(3.665+g*pi/180) 1.6
segmento3 verde: -1.131 -1.131 -1.6 1.6*cos(3.927+g*pi/180) 1.6*sen(3.927+g*pi/180) 1.6
segmento3 verde: -0.8 -1.386 -1.6 1.6*cos(4.189+g*pi/180) 1.6*sen(4.189+g*pi/180) 1.6
segmento3 verde: -0.414 -1.545 -1.6 1.6*cos(4.451+g*pi/180) 1.6*sen(4.451+g*pi/180) 1.6
segmento3 verde: -0 -1.6 -1.6 1.6*cos(4.712+g*pi/180) 1.6*sen(4.712+g*pi/180) 1.6
segmento3 verde: 0.414 -1.545 -1.6 1.6*cos(4.974+g*pi/180) 1.6*sen(4.974+g*pi/180) 1.6
segmento3 verde: 0.8 -1.386 -1.6 1.6*cos(5.236+g*pi/180) 1.6*sen(5.236+g*pi/180) 1.6
segmento3 verde: 1.131 -1.131 -1.6 1.6*cos(5.498+g*pi/180) 1.6*sen(5.498+g*pi/180) 1.6
segmento3 verde: 1.386 -0.8 -1.6 1.6*cos(5.76+g*pi/180) 1.6*sen(5.76+g*pi/180) 1.6
segmento3 verde: 1.545 -0.414 -1.6 1.6*cos(6.021+g*pi/180) 1.6*sen(6.021+g*pi/180) 1.6
```

## Quem é

| Superfície | Retas por ponto |
| --- | --- |
| plano | infinitas |
| cilindro, cone | uma |
| hiperboloide de **uma** folha | **duas** |
| sela ($z = xy$) | **duas** |
| esfera, elipsoide | nenhuma |

Só plano, sela e hiperboloide de uma folha têm mais de uma.

## As retas da sela

$z = xy$. Fixe $x = 2$: $z = 2y$, uma **reta**. Fixe $y = 3$: $z = 3x$, outra. A sela é uma grade de retas nas duas direções.

```conta
As duas retas por $(2, 3, 6)$
2 \cdot 3 = 6 | o ponto está em $z = xy$
x = 2: \quad z = 2y | trave o $x$ do ponto
(2, t, 2t) | uma reta: passa por $(2, 0, 0)$ na direção $(0, 1, 2)$
y = 3: \quad z = 3x | trave o $y$ do ponto
(t, 3, 3t) | a outra: passa por $(0, 3, 0)$ na direção $(1, 0, 3)$
```

Em $t = 3$ na primeira e $t = 2$ na segunda, as duas dão $(2, 3, 6)$.

```figura
titulo: A sela é uma grade de retas
plano: -3 3 -2.4 2.4
altura: igual
eixos: nenhum
vista: 20 24
segmento3 verde: -1.68 -1.68 0.988 -1.68 1.68 -0.988
segmento3 lilas: -1.68 -1.68 0.988 1.68 -1.68 -0.988
segmento3 verde: -1.4 -1.68 0.823 -1.4 1.68 -0.823
segmento3 lilas: -1.68 -1.4 0.823 1.68 -1.4 -0.823
segmento3 verde: -1.12 -1.68 0.658 -1.12 1.68 -0.658
segmento3 lilas: -1.68 -1.12 0.658 1.68 -1.12 -0.658
segmento3 verde: -0.84 -1.68 0.494 -0.84 1.68 -0.494
segmento3 lilas: -1.68 -0.84 0.494 1.68 -0.84 -0.494
segmento3 verde: -0.56 -1.68 0.330 -0.56 1.68 -0.330
segmento3 lilas: -1.68 -0.56 0.330 1.68 -0.56 -0.330
segmento3 verde: -0.28 -1.68 0.165 -0.28 1.68 -0.165
segmento3 lilas: -1.68 -0.28 0.165 1.68 -0.28 -0.165
segmento3 verde: 0 -1.68 -0.000 0 1.68 0.000
segmento3 lilas: -1.68 0 -0.000 1.68 0 0.000
segmento3 verde: 0.28 -1.68 -0.165 0.28 1.68 0.165
segmento3 lilas: -1.68 0.28 -0.165 1.68 0.28 0.165
segmento3 verde: 0.56 -1.68 -0.330 0.56 1.68 0.330
segmento3 lilas: -1.68 0.56 -0.330 1.68 0.56 0.330
segmento3 verde: 0.84 -1.68 -0.494 0.84 1.68 0.494
segmento3 lilas: -1.68 0.84 -0.494 1.68 0.84 0.494
segmento3 verde: 1.12 -1.68 -0.658 1.12 1.68 0.658
segmento3 lilas: -1.68 1.12 -0.658 1.68 1.12 0.658
segmento3 verde: 1.4 -1.68 -0.823 1.4 1.68 0.823
segmento3 lilas: -1.68 1.4 -0.823 1.68 1.4 0.823
segmento3 verde: 1.68 -1.68 -0.988 1.68 1.68 0.988
segmento3 lilas: -1.68 1.68 -0.988 1.68 1.68 0.988
```

## As retas do hiperboloide

**$x^2 + y^2 - z^2 = 1$, pelo ponto $(1, 0, 0)$.**

### 1. Separe os quadrados

$x^2 - z^2 = 1 - y^2$

### 2. Fatore

$(x - z)(x + z) = (1 - y)(1 + y)$

### 3. Case os fatores

$x - z = 1 - y$ e $x + z = 1 + y$

### 4. Resolva

$x = 1$, $z = y$: a reta $(1, t, t)$

```conta
Resolver o passo 4
x - z = 1 - y | o primeiro par de fatores
x + z = 1 + y | o segundo par
2x = 2 \;\Rightarrow\; x = 1 | some os dois: $z$ e $y$ somem
2z = 2y \;\Rightarrow\; z = y | subtraia: $x$ some
(1, t, t) | chame $y = t$
```

Por que isso garante que a reta inteira está na superfície? Se $x - z$ é igual a $1 - y$ e $x + z$ é igual a $1 + y$, os **produtos** também são iguais. E o produto é a equação da superfície.

### 5. Confira

$1 + t^2 - t^2 = 1$ ✓

Trocando os pares, a outra: $(1, t, -t)$. Gire as duas em torno do eixo e aparecem todas.

```conta
Uma reta girada de 90°
(1, t, t) \to (-t, 1, t) | girar 90° em torno de $z$: $(x, y)$ vira $(-y, x)$
(-t)^2 + 1^2 - t^2 = 1 | continua na superfície
```

> [!sim] Por que torre de usina é assim
>
> A forma curva resiste ao vento e puxa o ar para cima. E, sendo regrada, a armação é feita de vergalhões **retos**, muito mais baratos. A torre de Kobe, no Japão, e as de Shukhov, na Rússia, mostram as retas do lado de fora. O telhado em sela é a “batata frita” das coberturas modernas.

## Abrir em uma folha

Cilindro e cone se desenrolam em papel **sem esticar**: são **desenvolvíveis**. A sela e o hiperboloide, embora feitos de retas, não.

> [!nao] Regrada não é planificável
>
> Toda desenvolvível é regrada. O contrário é falso. O teste: ao andar em **uma** reta da superfície, o [plano tangente](/conceitos/plano-tangente) continua o mesmo? No cilindro, sim. Na sela, ele vai torcendo.

```conta
O normal ao longo da reta $(2, t, 2t)$ da sela
F = xy - z = 0 | a sela
\nabla F = (y, x, -1) | o normal em cada ponto
t = 0: \quad (0, 2, -1) | no começo da reta
t = 5: \quad (5, 2, -1) | mais adiante: **outro** normal, o plano torceu
```

```conta
E no cilindro $x^2 + y^2 = 1$, pela reta $(1, 0, t)$
\nabla F = (2x, 2y, 0) | o normal do cilindro
(2, 0, 0) \text{ para todo } t | não depende da altura: o plano fica parado
```

A esfera não é nem uma coisa nem outra: por isso todo mapa do mundo mente em algum lugar. E por isso saias, calhas, cascos de barco de compensado e fachadas de titânio são desenhados com desenvolvíveis: saem de chapas planas.

## Treine

**1.** Que retas de $z = xy$ passam por $(2, 3, 6)$?

> [!resposta] Ver a resposta
>
> Trave o $x$: $z = 2y$, a reta $(2, t, 2t)$.
>
> Trave o $y$: $z = 3x$, a reta $(t, 3, 3t)$.
>
> As duas passam por $(2, 3, 6)$.

**2.** O cone $x^2 + y^2 = z^2$: reta por $(3, 4, 5)$.

> [!resposta] Ver a resposta
>
> No cone, toda reta passa pelo vértice, a origem.
>
> Direção $(3, 4, 5)$: a reta é $(3t, 4t, 5t)$.
>
> Confira: $9t^2 + 16t^2 = 25t^2$.

**3.** Quais destas se abrem no plano: esfera, cone, sela?

> [!resposta] Ver a resposta
>
> A esfera não tem retas; a sela tem, mas o plano tangente torce.
>
> No cone, o plano tangente fica parado ao longo de cada reta.
>
> Só o **cone**.
