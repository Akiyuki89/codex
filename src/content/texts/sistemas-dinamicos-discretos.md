> [!definicao]
>
> Um **sistema dinâmico discreto linear** é

$$
\vec{x}_{k+1} = A\vec{x}_k
$$

e portanto $\vec{x}_k = A^k\vec{x}_0$. Os autovalores decidem o destino.

> [!analogia] O filme quadro a quadro
>
> Você tem uma regra que, de um quadro, desenha o seguinte. Rode a regra e o filme passa. A pergunta interessante é sobre o **final**: a cena some, congela, explode ou fica em repetição eterna? Dá para saber sem assistir.

```figura
titulo: Quatro destinos, uma regra
plano: -4 4 -3.4 3.4
altura: igual
passo: 0,8 e 0,6: tudo morre no centro, que é um atrator.
parametrica verde: 3.4*0.8^t 3*0.6^t 0 20
parametrica verde: -3.4*0.8^t 3*0.6^t 0 20
parametrica verde: 3.4*0.8^t -3*0.6^t 0 20
parametrica verde: -3.4*0.8^t -3*0.6^t 0 20
ponto ambar: 0 0
passo: 1,2 e 1,4: tudo foge. O centro é um repulsor.
parametrica erro: 0.2*1.2^t 0.05*1.4^t 0 14
parametrica erro: -0.2*1.2^t 0.05*1.4^t 0 14
parametrica erro: 0.2*1.2^t -0.05*1.4^t 0 14
parametrica erro: -0.2*1.2^t -0.05*1.4^t 0 14
ponto ambar: 0 0
passo: 1,25 e 0,7: chega por um lado e foge pelo outro. É uma sela.
parametrica lilas: 0.25*1.25^t 3.2*0.7^t 0 12
parametrica lilas: -0.25*1.25^t 3.2*0.7^t 0 12
parametrica lilas: 0.25*1.25^t -3.2*0.7^t 0 12
parametrica lilas: -0.25*1.25^t -3.2*0.7^t 0 12
ponto ambar: 0 0
passo: Complexos com módulo menor que 1: espiral para dentro.
parametrica verde: 3.4*0.9^t*cos(0.6*t) 3.4*0.9^t*sen(0.6*t) 0 36
ponto ambar: 0 0
```

## Bicicletas pela cidade

**Duas estações. A cada dia, da estação A, 80% ficam e 20% vão para B. De B, 30% vão para A e 70% ficam.** Começa com $(100, 0)$.

### 1. Matriz

$\begin{pmatrix} 0,8 & 0,3 \\ 0,2 & 0,7 \end{pmatrix}$

### 2. Autovalores

$1$ e $0,5$

### 3. Autovetor de 1

$(3, 2)$

### 4. Destino

$(60, 40)$: a parte do $0,5$ morre

---

```conta
Autovalores e autovetores
0,8 + 0,7 = 1,5 | o traço
0,8 \cdot 0,7 - 0,3 \cdot 0,2 = 0,5 | o determinante
\lambda^2 - 1,5\lambda + 0,5 = (\lambda - 1)(\lambda - 0,5) | somam 1,5 e multiplicam 0,5
-0,2x + 0,3y = 0 \;\Rightarrow\; 2x = 3y | $A - I$: direção $(3, 2)$
0,3x + 0,3y = 0 \;\Rightarrow\; y = -x | $A - 0,5I$: direção $(1, -1)$
```

```conta
Partir o começo e andar
(100, 0) = 20(3, 2) + 40(1, -1) | $60 + 40 = 100$ e $40 - 40 = 0$
\vec{x}_k = (60, 40) + 40 \cdot 0,5^k(1, -1) | a primeira parte fica; a segunda cai pela metade por dia
k = 1: \; (60 + 20, \; 40 - 20) = (80, 20) | o primeiro dia: confere com $0,8 \cdot 100$
k = 5: \; 40 \cdot 0,5^5 = \frac{40}{32} = 1,25 | o que falta no quinto dia
(61,25; \; 38,75) | quase no destino $(60, 40)$
```

Depois de 5 dias, o erro já é $\frac{1}{32}$ do inicial. É uma [cadeia de Markov](/conceitos/cadeias-de-markov).

## Uma população com idades

**Filhotes e adultas.** Cada adulta tem 2 filhotes por ano; metade dos filhotes chega a adulta; 50% das adultas sobrevivem.

$$
\begin{pmatrix} 0 & 2 \\ 0,5 & 0,5 \end{pmatrix}
$$

$$
\lambda^2 - 0,5\lambda - 1 = 0 \qquad \lambda \approx 1,28
$$

```conta
Da matriz ao crescimento
0 + 0,5 = 0,5 \quad 0 \cdot 0,5 - 2 \cdot 0,5 = -1 | traço e determinante
\lambda = \frac{0,5 \pm \sqrt{0,25 + 4}}{2} | Bhaskara
\lambda \approx \frac{0,5 + 2,0616}{2} \approx 1,28 | o líder; o outro é cerca de $-0,78$
-1,28x + 2y = 0 \;\Rightarrow\; \frac{x}{y} = \frac{2}{1,28} \approx 1,56 | a linha 1: a proporção entre filhotes e adultas
```

```conta
Quatro anos, a partir de 10 adultas
(0, 10) \;\to\; (20, 5) | $2 \cdot 10$ filhotes; $0,5 \cdot 0 + 0,5 \cdot 10$ adultas
(20, 5) \;\to\; (10; \; 12,5) | ano 2: $2 \cdot 5$ e $10 + 2,5$
(10; \; 12,5) \;\to\; (25; \; 11,25) | ano 3
(25; \; 11,25) \;\to\; (22,5; \; 18,125) | ano 4: oscila no começo, e a razão vai para 1,56
```

Cresce 28% por ano. E a **proporção** entre idades estabiliza no autovetor, comece como começar. É o modelo de **Leslie**, usado para decidir cotas de pesca.

> [!sim] Onde mexer?
>
> Se quer salvar uma espécie, aumente em 10% cada número da matriz, um por vez, e veja qual mais mexe no $\lambda$. Para tartarugas marinhas, a resposta foi proteger as **jovens grandes**, e não os ovos. Mudou o desenho das redes de pesca.

## Com um empurrão constante

$\vec{x}_{k+1} = A\vec{x}_k + \vec{b}$. O equilíbrio é $\vec{x}^* = (I - A)^{-1}\vec{b}$. A distância até ele evolui só com $A$: se os autovalores são menores que 1, chega-se lá.

```conta
De onde vêm as duas frases
\vec{x}^* = A\vec{x}^* + \vec{b} | equilíbrio: o passo não muda nada
(I - A)\vec{x}^* = \vec{b} | junte o $\vec{x}^*$; depois multiplique pela inversa
\vec{x}_{k+1} - \vec{x}^* = A\vec{x}_k + \vec{b} - A\vec{x}^* - \vec{b} | a distância até o equilíbrio, um passo depois
= A(\vec{x}_k - \vec{x}^*) | o $\vec{b}$ se cancela: só $A$ decide
```

**Um remédio:** o corpo elimina 30% por dia e você toma 60 mg. $x^* = \frac{60}{0,3} = 200$ mg. Estabiliza, não importa a primeira dose.

```conta
O remédio, dia a dia
x_{k+1} = 0,7x_k + 60 | sobram 70%, e entra a dose nova
x^* = 0,7x^* + 60 \;\Rightarrow\; 0,3x^* = 60 | no equilíbrio
x^* = 200 | divida por 0,3
60 \to 102 \to 131,4 \to 151,98 | os primeiros dias: $0,7 \cdot 60 + 60 = 102$, e assim por diante
200 - x_k = 140 \cdot 0,7^k | o que falta encolhe 30% por dia, desde os $200 - 60 = 140$
140 \cdot 0,7^{10} \approx 4 | dez dias depois, faltam só 4 mg
```

> [!nao] Basta um
>
> Se nove autovalores são $0,5$ e um é $1,01$, o sistema **explode**. Só demora. Quase toda condição inicial tem um pouquinho dessa direção.

> [!nao] Módulo, não valor
>
> $\lambda = -1,2$ explode, trocando de lado a cada passo. O que se compara com 1 é $|\lambda|$.

## Treine

**1.** Autovalores $0,9$ e $-0,95$. Destino?

> [!resposta] Ver a resposta
>
> $|0,9| < 1$ e $|-0,95| < 1$: tudo encolhe.
>
> O $-0,95$ troca de sinal a cada passo, e é o mais lento.
>
> **Zero**, com vaivém.

**2.** $x_{k+1} = 0,5x_k + 10$. Equilíbrio?

> [!resposta] Ver a resposta
>
> $x = 0,5x + 10$, então $0,5x = 10$.
>
> $x = 20$. Confira: $0,5 \cdot 20 + 10 = 20$ ✓.

**3.** Autovalores $0,6 \pm 0,8i$. Destino?

> [!resposta] Ver a resposta
>
> $|\lambda| = \sqrt{0,6^2 + 0,8^2} = \sqrt{0,36 + 0,64} = 1$.
>
> Não cresce nem encolhe, e tem parte imaginária: gira. Dá voltas **para sempre**.
