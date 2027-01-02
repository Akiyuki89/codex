> [!definicao]
>
> A **área** de um triângulo é metade da base vezes a altura. Quando a altura não é conhecida, o **seno** a descobre, e dá para calcular a área direto com dois lados e o ângulo entre eles.

$$
\text{área} = \frac{\verde{\text{base}} \cdot \lilas{\text{altura}}}{2}
$$

> [!analogia] Meio sanduíche
>
> Corte um sanduíche quadrado na diagonal: cada pedaço é metade. Todo triângulo é **metade** de alguma coisa: junte duas cópias dele, uma de cabeça para baixo, e forma-se um paralelogramo, cuja área é base vezes altura. Por isso o “dividido por 2”.

```figura
titulo: Todo triângulo é metade de um paralelogramo
plano: -1 11 -1.2 4.6
altura: igual
eixos: nenhum
passo: Um triângulo de base 6 e altura 3.
poligono verde: 0 0 6 0 2 3
tracejado lilas: 2 0 2 3 | 3 @ 2.4 1.2
texto verde: 3 -0.6 | 6
passo: Uma cópia virada completa a figura: 6 por 3, área 18.
poligono verde: 0 0 6 0 2 3
poligono lilas: 6 0 8 3 2 3
texto neutro: 9.6 1.5 | área 18
passo: O triângulo é metade: 9.
poligono verde: 0 0 6 0 2 3 | 9 @ 2.6 1
```

## Caminho 1: base e altura

A **altura** é a distância do canto até a base, em **ângulo reto**. Não é o lado inclinado.

Qualquer lado serve de base, desde que a altura seja a **dele**. As três contas dão a mesma área.

> [!nao] Lado inclinado não é altura
>
> Em um triângulo de base 6 e lado inclinado 5, a área **não** é $\frac{6 \cdot 5}{2}$, a menos que os dois formem ângulo reto.

Em triângulos obtusos, a altura pode cair **fora** da figura. A conta continua certa: prolongue a base com um tracejado.

## Caminho 2: dois lados e o ângulo

Conheço os lados $b$ e $c$ e o ângulo $A$ entre eles. Deite o $c$ no chão. O $b$ é um comprimento inclinado, e “quanto dele virou altura” é o [seno](/conceitos/seno-de-um-angulo):

$$
h = b \cdot \operatorname{sen} A
$$

Ponha isso na fórmula da área:

```conta
Da altura ao seno
\operatorname{sen} \lilas{A} = \frac{h}{\verde{b}} \Rightarrow h = \verde{b}\operatorname{sen} \lilas{A} | a altura é o oposto, e o $b$, a hipotenusa
\text{área} = \frac{\verde{c} \cdot h}{2} | base $c$, altura $h$
\text{área} = \frac{1}{2} \cdot \verde{b} \cdot \verde{c} \cdot \operatorname{sen} \lilas{A} | troque o $h$
```

```figura
titulo: Mexa no ângulo: os lados não mudam, a área muda
plano: -4.4 6.4 -0.6 4.4
altura: igual
eixos: nenhum
controle: graus 10 170 50 5
leitura: lados 5 e 4, área {0.5*5*4*sen(graus*pi/180)}
poligono verde: 0 0 5 0 4*cos(graus*pi/180) 4*sen(graus*pi/180)
arco ambar: 0 0 0.6 0 graus
tracejado lilas: 4*cos(graus*pi/180) 0 4*cos(graus*pi/180) 4*sen(graus*pi/180)
```

A área é máxima em **$90°$**, quando o seno vale 1. Fechando ou abrindo demais, o triângulo se achata.

**Exemplo.** Um terreno tem dois lados de 30 m e 40 m, com $30°$ entre eles:

```conta
Dos dois jeitos
h = 30 \cdot \operatorname{sen} 30° = 30 \cdot \frac{1}{2} = 15 | a altura até o lado de 40
\frac{40 \cdot 15}{2} = 300 | pela base e altura
\frac{1}{2} \cdot 30 \cdot 40 \cdot \frac{1}{2} = 300 | direto pela fórmula: 300 m²
```

> [!atencao] O ângulo é o do meio
>
> Precisa ser o ângulo **entre** os dois lados usados. Se você tem outro, ache o do meio antes, pela soma de $180°$ ou pela lei dos senos.

## Caminho 3: só os três lados

A **fórmula de Heron** dispensa ângulo e altura. Comece pela **metade do perímetro**, $s$:

$$
s = \frac{a + b + c}{2} \qquad\qquad \text{área} = \sqrt{s(s - a)(s - b)(s - c)}
$$

**Lados 5, 7 e 8:**

### 1. Metade do perímetro

$s = \frac{5 + 7 + 8}{2} = 10$

### 2. As diferenças

$10 - 5 = 5$, $10 - 7 = 3$ e $10 - 8 = 2$

### 3. Multiplique

$10 \cdot 5 \cdot 3 \cdot 2 = 300$

### 4. A raiz

$\sqrt{300} \approx 17,3$

**De onde vem?** Da área com o seno, trocando o seno por cosseno e o cosseno pelos lados, com a [lei dos cossenos](/conceitos/lei-dos-cossenos).

```conta
Heron, deduzida
\text{área}^2 = \frac{1}{4}b^2c^2\operatorname{sen}^2 A = \frac{1}{4}b^2c^2(1 - \cos A)(1 + \cos A) | $\operatorname{sen}^2 A = 1 - \cos^2 A$, e fatore
1 + \cos A = \frac{(b + c)^2 - a^2}{2bc} = \frac{2s \cdot 2(s - a)}{2bc} | lei dos cossenos; fatore: $b + c + a = 2s$ e $b + c - a = 2(s - a)$
1 - \cos A = \frac{a^2 - (b - c)^2}{2bc} = \frac{2(s - b) \cdot 2(s - c)}{2bc} | o mesmo: $a - b + c = 2(s - b)$ e $a + b - c = 2(s - c)$
\text{área}^2 = \frac{b^2c^2}{4} \cdot \frac{16s(s - a)(s - b)(s - c)}{4b^2c^2} | multiplique os dois
\text{área}^2 = s(s - a)(s - b)(s - c) | $b^2c^2$ e os números se cancelam; falta tirar a raiz
```

Confira com o exemplo. De frente para o 7: $\cos A = \frac{25 + 64 - 49}{80} = \frac{1}{2}$, então $A = 60°$. A área é $\frac{1}{2} \cdot 5 \cdot 8 \cdot 0,866 \approx 17,3$. A mesma.

## Qual caminho pegar

| Você tem | Caminho |
| --- | --- |
| uma base e a altura dela | base vezes altura, sobre 2 |
| dois lados e o ângulo entre eles | com o seno |
| os três lados | Heron |
| os três cantos no plano | distâncias por Pitágoras, depois Heron |

## Outras figuras, a mesma ideia

Divida em triângulos. Um **hexágono** regular de lado 6 são seis triângulos equiláteros:

```conta
O hexágono
\frac{1}{2} \cdot 6 \cdot 6 \cdot \operatorname{sen} 60° = 18 \cdot \frac{\sqrt{3}}{2} = 9\sqrt{3} | um triângulo: lados 6 e 6, com $60°$ entre eles
6 \cdot 9\sqrt{3} = 54\sqrt{3} | são seis
\approx 54 \cdot 1,732 \approx 93,5 | em decimal
```

E um **paralelogramo** é o dobro do triângulo: $b \cdot c \cdot \operatorname{sen} A$.

## Indo mais fundo: a lei dos senos, de graça

A área é uma só, e dá para escrevê-la a partir de cada canto:

$$
\frac{1}{2}bc\operatorname{sen} A = \frac{1}{2}ac\operatorname{sen} B = \frac{1}{2}ab\operatorname{sen} C
$$

Divida tudo por $\frac{1}{2}abc$:

$$
\frac{\operatorname{sen} A}{a} = \frac{\operatorname{sen} B}{b} = \frac{\operatorname{sen} C}{c}
$$

É a [lei dos senos](/conceitos/lei-dos-senos), de cabeça para baixo. Duas ideias que pareciam separadas são a mesma.

## Treine

**1.** Qual é a área de um triângulo com lados 8 e 10 e ângulo de $45°$ entre eles?

> [!resposta] Ver a resposta
>
> $\frac{1}{2} \cdot 8 \cdot 10 \cdot \operatorname{sen} 45°$.
>
> $= 40 \cdot \frac{\sqrt{2}}{2} = 20\sqrt{2}$.
>
> $20 \cdot 1,414 \approx$ **28,3**.

**2.** Use Heron em um triângulo de lados 3, 4 e 5 e confira de outro jeito.

> [!resposta] Ver a resposta
>
> $s = \frac{3 + 4 + 5}{2} = 6$. Diferenças: $6 - 3 = 3$, $6 - 4 = 2$ e $6 - 5 = 1$.
>
> $\sqrt{6 \cdot 3 \cdot 2 \cdot 1} = \sqrt{36}$ = **6**.
>
> Como ele é retângulo, base 4 e altura 3: $\frac{12}{2} = 6$. Bateu.

**3.** Dois lados medem 6 e 9. Qual é a maior área possível?

> [!resposta] Ver a resposta
>
> A área é $\frac{1}{2} \cdot 6 \cdot 9 \cdot \operatorname{sen} A = 27\operatorname{sen} A$.
>
> O maior seno é 1, com $A = 90°$.
>
> **27**.
