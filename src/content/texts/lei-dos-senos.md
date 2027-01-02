> [!definicao]
>
> Em **qualquer** triângulo, um lado dividido pelo seno do ângulo **de frente** para ele dá sempre o mesmo número. É a **lei dos senos**.

$$
\frac{\verde{a}}{\operatorname{sen} \verde{A}} = \frac{\lilas{b}}{\operatorname{sen} \lilas{B}} = \frac{\ambar{c}}{\operatorname{sen} \ambar{C}}
$$

> [!analogia] Os casais da festa
>
> Em uma festa, cada pessoa veio com o seu par. O lado $a$ é par do ângulo $A$, que está **do outro lado da sala**, de frente para ele. A lei diz que todos os casais têm a mesma “combinação”. Se você conhece **um casal inteiro** e metade de outro, descobre quem falta.

```figura
titulo: Cada lado com o ângulo da frente
plano: -1.6 9.4 -1.3 5.4
altura: igual
eixos: nenhum
passo: O lado a está de frente para o ângulo A.
poligono neutro: 0 0 8 0 3 4
segmento verde: 8 0 3 4 | a @ 6.1 2.4
arco verde: 0 0 1 0 53.1 | A @ 1.5 0.6
passo: O lado b, de frente para o B.
poligono neutro: 0 0 8 0 3 4
segmento lilas: 0 0 3 4 | b @ 0.9 2.4
arco lilas: 8 0 1 141.3 180 | B @ 6.4 0.5
passo: O lado c, de frente para o C.
poligono neutro: 0 0 8 0 3 4
segmento ambar: 0 0 8 0 | c @ 4 -0.6
arco ambar: 3 4 0.8 233.1 321.3 | C @ 3.1 2.7
```

## Por que precisamos dela

Seno, cosseno e tangente, como vimos até aqui, pedem um **ângulo reto**. Mas a maioria dos triângulos não tem um. A lei dos senos funciona em todos.

O **combinado dos nomes**: lados em letra minúscula, ângulos em maiúscula, e a mesma letra para quem está **de frente**.

## Quando usar

Quando você tem um **par completo**, lado e ângulo oposto, e mais uma informação:

- dois ângulos e um lado;
- dois lados e um ângulo que **não** está entre eles.

Se não há par completo, é caso da [lei dos cossenos](/conceitos/lei-dos-cossenos).

## Achar um lado

**Duas pessoas, a 100 m uma da outra, veem um balão entre elas. Uma mede $45°$ do chão até ele, e a outra, $75°$. A que distância o balão está da primeira?**

### 1. O ângulo que falta

Os três somam $180°$: $180° - 45° - 75° = 60°$. É o do balão, de frente para os 100 m. **Par completo.**

### 2. O outro par

A distância $d$, da primeira pessoa ao balão, está de frente para os $75°$ da segunda.

### 3. A igualdade

$\frac{d}{\operatorname{sen} 75°} = \frac{100}{\operatorname{sen} 60°}$

### 4. A conta

$d = \frac{100 \cdot 0,966}{0,866} \approx 111,5$ m

Para isolar o $d$, multiplique os dois lados por $\operatorname{sen} 75°$: $d = \frac{100}{\operatorname{sen} 60°} \cdot \operatorname{sen} 75° \approx 115,5 \cdot 0,966$. Confira a ordem: $75°$ é maior que $60°$, e $111,5$ é maior que 100.

> [!sim] Use só dois pedaços por vez
>
> A lei tem três frações. Escolha o par completo e o par que tem a sua pergunta. Ignore o terceiro.

## Achar um ângulo

**$a = 10$, $b = 7$ e $A = 80°$. Quanto mede $B$?**

```conta
Isolar o seno
\frac{7}{\operatorname{sen} B} = \frac{10}{\operatorname{sen} 80°} | o par completo é o $a$ com o $A$
10 \cdot \operatorname{sen} B = 7 \cdot \operatorname{sen} 80° | produto cruzado
\operatorname{sen} B = \frac{7 \cdot 0,985}{10} \approx 0,689 | divida por 10
```

A tecla inversa dá $B \approx 43,6°$.

## Atenção: às vezes há dois triângulos

Dois ângulos diferentes podem ter o **mesmo seno**: $43,6°$ e $180° - 43,6° = 136,4°$. Então confira os dois:

- $80° + 43,6° = 123,6°$. Cabe em $180°$. **Vale.**
- $80° + 136,4° = 216,4°$. Passou. **Não vale.**

Aqui só um serve. Em outros casos, servem ambos:

```figura
titulo: Dois triângulos com as mesmas três medidas
plano: -0.8 9 -1.2 4.6
altura: igual
eixos: nenhum
passo: Ângulo de 30°, um lado de 6, e um lado de 4 pendurado no topo.
segmento verde: 0 0 6*cos(pi/6) 3 | 6 @ 2.3 1.9
segmento neutro: 0 0 8.6 0
arco lilas: 0 0 1 0 30 | 30° @ 1.6 0.38
arco neutro: 6*cos(pi/6) 3 4 200 340
ponto verde: 6*cos(pi/6) 3
passo: Balançando o lado de 4, ele toca o chão mais longe…
poligono verde: 0 0 6*cos(pi/6) 3 6*cos(pi/6)+raiz(7) 0
segmento ambar: 6*cos(pi/6) 3 6*cos(pi/6)+raiz(7) 0 | 4 @ 7 1.9
arco lilas: 0 0 1 0 30 | 30° @ 1.6 0.38
passo: …e também mais perto. Os dois respeitam as medidas.
poligono verde: 0 0 6*cos(pi/6) 3 6*cos(pi/6)-raiz(7) 0
segmento ambar: 6*cos(pi/6) 3 6*cos(pi/6)-raiz(7) 0 | 4 @ 4.4 1.2
arco lilas: 0 0 1 0 30 | 30° @ 1.6 0.38
```

```conta
Os números da figura: lado 6, lado 4 e $30°$ de frente para o 4
\frac{6}{\operatorname{sen} B} = \frac{4}{\operatorname{sen} 30°} | $B$ é o ângulo de frente para o 6
\operatorname{sen} B = \frac{6 \cdot 0,5}{4} = 0,75 | produto cruzado
B \approx 48,6° \ \text{ ou }\ 180° - 48,6° = 131,4° | os dois ângulos com esse seno
30° + 48,6° = 78,6° \quad 30° + 131,4° = 161,4° | nenhum passa de $180°$: **os dois valem**
```

> [!atencao] Só acontece ao procurar ângulo
>
> Achando um **lado**, a resposta é única. Achando um **ângulo** pelo seno, teste sempre o suplementar.

## Por que é verdade

Desça a altura $h$ do canto $C$ até o lado $c$. Ela pertence a **dois** triângulos retângulos ao mesmo tempo, um de cada lado:

```conta
A mesma altura, medida dos dois lados
\operatorname{sen} A = \frac{h}{b} \Rightarrow h = b\operatorname{sen} A | no triângulo da esquerda, a hipotenusa é $b$
\operatorname{sen} B = \frac{h}{a} \Rightarrow h = a\operatorname{sen} B | no da direita, é $a$
b\operatorname{sen} A = a\operatorname{sen} B | é a mesma altura
\frac{b\operatorname{sen} A}{\operatorname{sen} A\operatorname{sen} B} = \frac{a\operatorname{sen} B}{\operatorname{sen} A\operatorname{sen} B} | divida os dois lados pelo produto dos senos
\frac{b}{\operatorname{sen} B} = \frac{a}{\operatorname{sen} A} | corte o que se repete
```

Com a altura de outro canto, o par do $c$ entra na igualdade.

A lei é só o seno comum usado **duas vezes**.

## Indo mais fundo: que número é esse

O valor comum das três frações tem significado. É o **diâmetro** do círculo que passa pelos três cantos do triângulo:

$$
\frac{a}{\operatorname{sen} A} = 2R
$$

```conta
Por que o diâmetro
\text{ande com o canto } A \text{ pelo círculo} | o ângulo que olha para o lado $a$ não muda no mesmo arco
\text{pare quando um lado}\allowbreak \text{ for o diâmetro} | aí o ângulo de frente para ele é reto
\operatorname{sen} A = \frac{a}{2R} | oposto sobre hipotenusa, que agora é $2R$
\frac{a}{\operatorname{sen} A} = 2R | troque de lugar
\frac{5}{\operatorname{sen} 90°} = 5 | no 3, 4, 5: o círculo tem diâmetro 5, a hipotenusa
```

E a lei fez os mapas do mundo. Mede-se **um** lado com muito cuidado, no chão. Daí em diante, só ângulos, que são fáceis de medir de longe: cada triângulo entrega lados para o triângulo vizinho. É a **triangulação**.

## Treine

**1.** $A = 30°$, $B = 45°$ e $a = 10$. Quanto mede $b$?

> [!resposta] Ver a resposta
>
> Par completo: $a$ e $A$. $\frac{b}{\operatorname{sen} 45°} = \frac{10}{\operatorname{sen} 30°} = \frac{10}{0,5} = 20$.
>
> $b = 20 \cdot \frac{\sqrt{2}}{2} = 10\sqrt{2}$.
>
> $10 \cdot 1,414 \approx$ **14,1**.

**2.** Um triângulo tem ângulos de $50°$ e $60°$, e o lado entre eles mede 20. Qual é o ângulo de frente para o 20?

> [!resposta] Ver a resposta
>
> O de frente para o 20 é o terceiro ângulo.
>
> $180° - 50° - 60°$ = **70°**.
>
> Com ele, você tem o par completo: o lado de frente para os $50°$ mede $\frac{20 \cdot 0,766}{0,940} \approx 16,3$.

**3.** Em um triângulo, $\operatorname{sen} B$ deu $1,3$. O que isso significa?

> [!resposta] Ver a resposta
>
> Que esse triângulo **não existe**: o lado é curto demais para alcançar o outro.
