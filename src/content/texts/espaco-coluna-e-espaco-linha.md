> [!definicao]
>
> O **espaço coluna** de $A$ é o [gerado](/conceitos/conjunto-gerador) pelas colunas: o conjunto de todos os $A\vec{x}$. O **espaço linha** é o gerado pelas linhas.

> [!analogia] A cozinha do restaurante
>
> O espaço coluna é o **cardápio**: tudo o que sai desta cozinha, com todas as combinações possíveis de pedidos. Pediu um prato fora do cardápio? Não há solução. O espaço linha é o que a cozinha **presta atenção** no pedido: se ela só olha “carne ou peixe”, a cor da sua camisa não muda o prato.

```figura
titulo: Tudo o que sai da matriz cai neste plano
plano: -3.8 4 -2.6 3.4
altura: igual
eixos: nenhum
vista: 35 40
controle: a -1.2 1.2 0.8 0.2
controle: b -1.2 1.2 0.6 0.2
leitura: {a}·coluna 1 + {b}·coluna 2
eixos3 neutro: 3 3 2.6
superficie3 verde: 1.6*u+0.2*v 0.2*u+1.8*v 0.2*u+0.6*v -1.4 1.4 -1.4 1.4
seta3 neutro: 0 0 0 1.6 0.2 0.2
seta3 neutro: 0 0 0 0.2 1.8 0.6
seta3 ambar: 0 0 0 1.6*a+0.2*b 0.2*a+1.8*b 0.2*a+0.6*b
```

A matriz é $3 \times 2$: entram dois números, sai um ponto do espaço. Mas os pontos que saem **nunca deixam o plano**.

## A solução existe?

$$
A\vec{x} = \vec{b} \text{ tem solução} \iff \vec{b} \text{ está no espaço coluna}
$$

É a definição, lida de trás para a frente: resolver é achar a mistura das colunas que dá $\vec{b}$. Se o espaço coluna é tudo, sempre há solução. Se é um plano, é preciso ter a sorte de $\vec{b}$ cair nele.

## Achar as bases

$$
A = \begin{pmatrix} 1 & 2 & 1 & 4 \\ 2 & 4 & 3 & 9 \\ 3 & 6 & 4 & 13 \end{pmatrix}
$$

Reduzida, ela fica:

$$
\begin{pmatrix} 1 & 2 & 0 & 3 \\ 0 & 0 & 1 & 1 \\ 0 & 0 & 0 & 0 \end{pmatrix}
$$

### 1. Onde há pivô?

Colunas 1 e 3

### 2. Base do coluna

As colunas 1 e 3 **de A**: $(1, 2, 3)$ e $(1, 3, 4)$

### 3. Base do linha

As linhas não nulas da **escada**: $(1, 2, 0, 3)$ e $(0, 0, 1, 1)$

> [!nao] Colunas da original, linhas da escada
>
> As jogadas de linha **mudam** o espaço coluna: na escada, todas as colunas terminam em 0, e as de $A$, não. Mas **não** mudam o espaço linha, porque só misturam linhas entre si. Trocar os dois é o erro clássico.

De brinde, a escada diz como as outras colunas se fazem: coluna 2 é o dobro da 1, e coluna 4 é $3 \cdot$ coluna 1 $+$ coluna 3.

## O tamanho é o mesmo

Os dois têm a **mesma dimensão**: o número de pivôs. Parece coincidência, e não é. Aqui, as colunas vivem em $\mathbb{R}^3$, as linhas vivem em $\mathbb{R}^4$, são mundos diferentes, e os dois planos têm dimensão 2. Esse número comum é o [posto](/conceitos/posto-de-uma-matriz).

## O que o espaço linha enxerga

Se $\vec{x}$ é perpendicular a **todas** as linhas, $A\vec{x}$ faz um [produto escalar](/conceitos/produto-escalar) zero com cada uma: dá $\vec{0}$. A matriz não percebe esse $\vec{x}$. O espaço linha é a parte visível, e o [núcleo](/conceitos/nucleo-de-uma-matriz), a invisível. As duas se completam em ângulo reto: é o [complemento ortogonal](/conceitos/complemento-ortogonal).

> [!sim] O teste sem sistema
>
> Quer saber se $\vec{b}$ está no espaço coluna? Ponha $\vec{b}$ como mais uma coluna e escalone. Se **ela** ganhar pivô, trouxe novidade: não está.

## Treine

**1.** Espaço coluna de $\begin{pmatrix} 1 & 3 \\ 2 & 6 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> A reta de $(1, 2)$.

**2.** $\begin{pmatrix} 1 & 3 \\ 2 & 6 \end{pmatrix}\vec{x} = \begin{pmatrix} 5 \\ 9 \end{pmatrix}$ tem solução?

> [!resposta] Ver a resposta
>
> **Não**: $(5, 9)$ não é múltiplo de $(1, 2)$.

**3.** Espaço coluna de uma $3 \times 3$ inversível.

> [!resposta] Ver a resposta
>
> $\mathbb{R}^3$ inteiro.
