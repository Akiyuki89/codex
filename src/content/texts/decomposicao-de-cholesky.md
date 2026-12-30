> [!definicao]
>
> Se $A$ é simétrica e [positiva definida](/conceitos/matrizes-positivas-definidas), existe uma única $L$ **triangular inferior**, de diagonal positiva, com

$$
A = LL^T
$$

> [!analogia] Um quadrado e o seu lado
>
> Dada a área 49, o lado é 7. Dada a “área” $A$, o “lado” é $L$. Só há lado de verdade se a área for positiva. E uma matriz tem muitos “lados” possíveis. O de Cholesky é o que vem em forma de **escada**, prático de usar.

```figura
titulo: L transforma o círculo na elipse
plano: -3.4 3.4 -3.2 3.2
altura: igual
controle: a 0.5 2.5 2 0.1
controle: b -1.5 1.5 1 0.1
controle: c 0.4 2 1.2 0.1
leitura: A = ({a^2}, {a*b}; {a*b}, {b^2+c^2})
circulo neutro: 0 0 1
parametrica verde: a*cos(t) b*cos(t)+c*sen(t) 0 6.2832
seta ambar: 0 0 a b
seta lilas: 0 0 0 c
```

## Passo a passo

**$A = \begin{pmatrix} 4 & 6 \\ 6 & 25 \end{pmatrix}$.** Procure $L = \begin{pmatrix} p & 0 \\ q & r \end{pmatrix}$, com $LL^T = \begin{pmatrix} p^2 & pq \\ pq & q^2 + r^2 \end{pmatrix}$.

### 1. Primeiro canto

$p^2 = 4$: $p = 2$

### 2. Embaixo dele

$2q = 6$: $q = 3$

### 3. Último

$9 + r^2 = 25$: $r = 4$

### 4. Pronto

$L = \begin{pmatrix} 2 & 0 \\ 3 & 4 \end{pmatrix}$

Com três linhas é a mesma dança: coluna por coluna, cada número sai dos que já estão prontos.

**$\begin{pmatrix} 4 & 2 & -2 \\ 2 & 10 & 2 \\ -2 & 2 & 6 \end{pmatrix}$** dá $L = \begin{pmatrix} 2 & 0 & 0 \\ 1 & 3 & 0 \\ -1 & 1 & 2 \end{pmatrix}$.

## O teste de positividade mais barato

Se em algum passo aparecer a raiz de um número $\leq 0$, a matriz **não** é positiva definida. Os programas testam assim: tentam, e veem se falha.

> [!nao] Precisa ser simétrica
>
> Em uma matriz não simétrica, a conta até anda, mas olha só metade da tabela e o resultado não vale nada. Confira a simetria antes.

## Resolver sistemas

$A\vec{x} = \vec{b}$ vira duas escadas: $L\vec{y} = \vec{b}$, descendo, e $L^T\vec{x} = \vec{y}$, subindo. É a [LU](/conceitos/decomposicao-lu) com **metade** das contas e metade da memória, porque a segunda fatia é a primeira virada.

E é estável sem trocar linhas: as casas de $L$ nunca crescem demais, porque a soma dos quadrados de cada linha é um número da diagonal de $A$.

## Fabricar dados correlacionados

Você quer simular altura e peso que **andem juntos**, com covariância $\Sigma$. Sorteie números independentes $\vec{z}$ e calcule

$$
\vec{x} = L\vec{z}, \qquad \Sigma = LL^T
$$

A covariância de $L\vec{z}$ é $L\,I\,L^T = \Sigma$. É como na figura: a nuvem redonda vira a nuvem inclinada. Bancos fazem isso milhões de vezes por noite, para simular ações que sobem e descem juntas.

> [!sim] Sem raízes
>
> A versão $A = LDL^T$, com 1 na diagonal de $L$, evita raízes. Os números de $D$ são os **pivôs** do escalonamento. No primeiro exemplo: $4$ e $16$.

O determinante sai junto: $(\text{produto da diagonal de } L)^2$. No exemplo, $(2 \cdot 4)^2 = 64$, e $100 - 36 = 64$ ✓.

## Treine

**1.** Cholesky de $\begin{pmatrix} 9 & 3 \\ 3 & 5 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $\begin{pmatrix} 3 & 0 \\ 1 & 2 \end{pmatrix}$.

**2.** De $\begin{pmatrix} 1 & 2 \\ 2 & 3 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $r^2 = 3 - 4 < 0$: **não existe**.

**3.** A diagonal de $L$ é $1, 2, 5$. $\det A$?

> [!resposta] Ver a resposta
>
> $100$.
