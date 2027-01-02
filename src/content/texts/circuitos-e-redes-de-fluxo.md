> [!definicao]
>
> Uma **rede** tem nós (cruzamentos) e ligações. Se nada se acumula, em cada nó

$$
\text{o que entra} = \text{o que sai}
$$

e cada nó dá uma equação linear.

> [!analogia] Os canos da casa
>
> Não some água no meio do cano. Se 10 litros por minuto entram em uma bifurcação e 4 vão para a cozinha, 6 vão para o banheiro. Você não precisa abrir a parede: basta saber algumas torneiras e **fazer contas** nos cruzamentos.

```figura
titulo: Um quarteirão de mão única
plano: -2.4 8.4 -1.8 6
altura: igual
eixos: nenhum
controle: t 0 300 100 10
leitura: x₁ = {t}, x₂ = {t+300}, x₃ = {t+50}, x₄ = {t+350}   carros por hora
seta neutro: -1.6 4 0.6 4 | 300 @ -0.8 4.5
seta neutro: 5.4 4 7.6 4 | 250 @ 6.9 4.5
seta neutro: 5 -1.4 5 -0.4 | 300 @ 5.7 -1.2
seta neutro: 0.6 0 -1.6 0 | 350 @ -0.8 -0.6
seta verde: 1.4 4 4.6 4 | x₂ @ 3 4.5
seta verde: 5 3.6 5 0.4 | x₃ @ 5.6 2
seta verde: 4.6 0 1.4 0 | x₄ @ 3 -0.6
seta verde: 1 0.4 1 3.6 | x₁ @ 0.4 2
disco ambar: 1 4 0.35
disco ambar: 5 4 0.35
disco ambar: 5 0 0.35
disco ambar: 1 0 0.35
```

## Trânsito, passo a passo

**Carros por hora no quarteirão. Entram 300 em cima à esquerda e 300 embaixo à direita; saem 250 e 350.** Vamos achar um fluxo possível.

### 1. Cantos de cima

$x_1 + 300 = x_2$ e $x_2 = 250 + x_3$

### 2. Cantos de baixo

$x_3 + 300 = x_4$ e $x_4 = 350 + x_1$

### 3. Tudo em função de x₁

$x_2 = x_1 + 300$, $x_3 = x_1 + 50$, $x_4 = x_1 + 350$

### 4. Uma letra livre

$x_1$: os carros que ficam **dando voltas** no quarteirão

---

```conta
O passo 3, e a conferência
x_2 = x_1 + 300 | canto 1: o que entra é igual ao que sai
x_3 = x_2 - 250 = x_1 + 50 | canto 2: isole $x_3$ e troque $x_2$
x_4 = x_3 + 300 = x_1 + 350 | canto 3: troque $x_3$
x_4 = 350 + x_1 | canto 4: repete a linha de cima, e não traz nada novo
x_1 = 100: \; 400, \; 150, \; 450 | um fluxo possível para as outras três ruas
```

Se você medir **uma** rua, descobre as outras três.

> [!nao] A última equação não traz novidade
>
> Se todos os cantos menos um estão equilibrados, o último está também. Uma rede ligada com $n$ nós dá $n - 1$ equações independentes.

**A letra livre tem dono:** é uma **volta** da rede. Veja por que o número de letras livres é o número de voltas:

```conta
Contar as letras livres
\ell = \text{ligações} | uma letra para cada ligação
n - 1 | equações independentes: uma por nó, menos a última, que se repete
\ell - (n - 1) = \ell - n + 1 | letras menos equações: o que sobra livre
4 - 4 + 1 = 1 | no quarteirão: 4 ruas e 4 cantos, uma volta
```

## Circuitos: mais uma lei

A corrente também não some: a **lei dos nós** é a mesma. E há a **lei das malhas**: em uma volta completa, a soma das subidas e descidas de tensão é zero. Em um resistor, a queda é $V = Ri$.

**Duas malhas: pilha de 10 V, resistor de 2 na esquerda, 4 no meio, 4 na direita.** Chame $i_1$ e $i_2$ as correntes que circulam em cada malha.

### 1. Malha esquerda

$2i_1 + 4(i_1 - i_2) = 10$

### 2. Malha direita

$4i_2 + 4(i_2 - i_1) = 0$

### 3. Sistema

$\begin{pmatrix} 6 & -4 \\ -4 & 8 \end{pmatrix}\begin{pmatrix} i_1 \\ i_2 \end{pmatrix} = \begin{pmatrix} 10 \\ 0 \end{pmatrix}$

### 4. Resolva

$i_1 = 2,5$ e $i_2 = 1,25$ ampères

---

```conta
Das malhas até as correntes
2i_1 + 4i_1 - 4i_2 = 10 | abra o parêntese da malha esquerda
6i_1 - 4i_2 = 10 | junte os $i_1$
-4i_1 + 8i_2 = 0 | malha direita: $4i_2 + 4i_2 - 4i_1$
i_1 = 2i_2 | passe o $4i_1$ e divida por 4
6 \cdot 2i_2 - 4i_2 = 10 | troque $i_1$ na malha esquerda
8i_2 = 10 \;\Rightarrow\; i_2 = 1,25 | $12 - 4 = 8$; divida por 8
i_1 = 2 \cdot 1,25 = 2,5 | volte à relação entre as duas
```

Confira a malha esquerda: $2 \cdot 2,5 + 4 \cdot (2,5 - 1,25) = 5 + 5 = 10$.

No resistor do meio passam as duas correntes, em sentidos opostos: $2,5 - 1,25 = 1,25$ ampère.

> [!sim] A matriz já vem bonita
>
> [Simétrica](/conceitos/matriz-transposta), [positiva definida](/conceitos/matrizes-positivas-definidas), e a diagonal é a soma dos resistores de cada malha. Fora dela, o resistor **compartilhado**, com sinal de menos. Dá para escrever o sistema olhando o desenho.

> [!nao] Corrente negativa não é erro
>
> Você chutou um sentido para a seta. Se a conta dá $-2$, a corrente vai para o **outro** lado, com 2.

## Em grande

Os programas que projetam chips montam esse sistema com milhões de nós, quase todo de zeros, e o resolvem milhares de vezes. A rede elétrica de um país faz isso o tempo todo, para saber que linha vai sobrecarregar se uma cair. A matriz por trás é a [laplaciana](/conceitos/laplaciana-de-um-grafo).

## Treine

**1.** Em um nó entram 7 e 5, e sai 9 por um lado. E pelo outro?

> [!resposta] Ver a resposta
>
> Entra $7 + 5 = 12$. Tem de sair 12.
>
> $9 + x = 12$, então $x =$ **3**.

**2.** Rede ligada com 6 nós e 9 ligações. Quantas voltas independentes?

> [!resposta] Ver a resposta
>
> Ligações menos nós mais 1: $9 - 6 + 1 =$ **4**.
>
> São 9 letras e 5 equações independentes: sobram 4 livres.

**3.** Uma malha só, 12 V, resistores de 1, 2 e 3. Corrente?

> [!resposta] Ver a resposta
>
> A mesma corrente passa pelos três: $1i + 2i + 3i = 12$.
>
> $6i = 12$, então $i =$ **2 ampères**.
>
> As quedas são 2, 4 e 6 volts, que somam 12.
