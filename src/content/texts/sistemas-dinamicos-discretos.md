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

Depois de 5 dias, o erro já é $\frac{1}{32}$ do inicial. É uma [cadeia de Markov](/conceitos/cadeias-de-markov).

## Uma população com idades

**Filhotes e adultas.** Cada adulta tem 2 filhotes por ano; metade dos filhotes chega a adulta; 50% das adultas sobrevivem.

$$
\begin{pmatrix} 0 & 2 \\ 0,5 & 0,5 \end{pmatrix}
$$

$$
\lambda^2 - 0,5\lambda - 1 = 0 \qquad \lambda \approx 1,28
$$

Cresce 28% por ano. E a **proporção** entre idades estabiliza no autovetor, comece como começar. É o modelo de **Leslie**, usado para decidir cotas de pesca.

> [!sim] Onde mexer?
>
> Se quer salvar uma espécie, aumente em 10% cada número da matriz, um por vez, e veja qual mais mexe no $\lambda$. Para tartarugas marinhas, a resposta foi proteger as **jovens grandes**, e não os ovos. Mudou o desenho das redes de pesca.

## Com um empurrão constante

$\vec{x}_{k+1} = A\vec{x}_k + \vec{b}$. O equilíbrio é $\vec{x}^* = (I - A)^{-1}\vec{b}$. A distância até ele evolui só com $A$: se os autovalores são menores que 1, chega-se lá.

**Um remédio:** o corpo elimina 30% por dia e você toma 60 mg. $x^* = \frac{60}{0,3} = 200$ mg. Estabiliza, não importa a primeira dose.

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
> **Zero**, com vaivém.

**2.** $x_{k+1} = 0,5x_k + 10$. Equilíbrio?

> [!resposta] Ver a resposta
>
> $x = 20$.

**3.** Autovalores $0,6 \pm 0,8i$. Destino?

> [!resposta] Ver a resposta
>
> Módulo 1: dá voltas **para sempre**.
