> [!definicao]
>
> O **número de Stirling** $S(n, k)$ conta os jeitos de separar $n$ pessoas diferentes em $k$ grupos **sem nome**, nenhum vazio. O **número de Bell** $B_n$ soma para todos os $k$: são todas as divisões possíveis.

> [!analogia] As rodinhas da festa
>
> Quatro convidados formam rodinhas de conversa. Pode ser todo mundo junto, dois e dois, um isolado em um canto... Nenhuma rodinha se chama “rodinha 1”. O que importa é **quem está com quem**. Existem 15 festas possíveis, $B_4 = 15$.

```figura
titulo: Quatro pessoas em dois grupos: 7 jeitos
plano: 0 9 0 5
altura: 250
eixos: nenhum
passo: Um sozinho e três juntos: 4 jeitos (quem fica só?).
disco ambar: 1.8 2.5 0.75
texto ambar: 1.8 2.5 | A
disco verde: 5.9 2.5 1.9
texto verde: 4.9 2.5 | B
texto verde: 5.9 2.5 | C
texto verde: 6.9 2.5 | D
passo: Dois e dois: 3 jeitos (com quem o A fica?). Total 4 + 3 = 7.
disco verde: 2.3 2.5 1.4
texto verde: 1.7 2.5 | A
texto verde: 2.9 2.5 | B
disco lilas: 6.5 2.5 1.4
texto lilas: 5.9 2.5 | C
texto lilas: 7.1 2.5 | D
```

## A regra do novato

Chega a pessoa de número $n$. Ou ela **entra** em um dos $k$ grupos já formados, ou fica **sozinha** e completa o grupo que faltava:

$$
S(n, k) = k \cdot S(n-1, k) + S(n-1, k-1)
$$

| $n$ | $k=1$ | $k=2$ | $k=3$ | $k=4$ | Bell |
| --- | --- | --- | --- | --- | --- |
| 1 | 1 | | | | 1 |
| 2 | 1 | 1 | | | 2 |
| 3 | 1 | 3 | 1 | | 5 |
| 4 | 1 | 7 | 6 | 1 | 15 |

**Conferindo um:** $S(4, 2) = 2 \cdot S(3, 2) + S(3, 1) = 2 \cdot 3 + 1 = 7$ ✓

## Dois grupos tem atalho

Cada pessoa escolhe um de 2 lados: $2^n$. Tire os 2 casos em que um lado ficou vazio e divida por 2, porque os lados não têm nome:

$$
S(n, 2) = 2^{n-1} - 1
$$

## Grupos com nome

**Distribuir 5 brinquedos diferentes para 3 crianças, e nenhuma fica sem.** As crianças têm nome: multiplique por $3!$.

$$
3! \cdot S(5, 3) = 6 \cdot 25 = 150
$$

## Quando tudo é igual

Dividir 5 balas **iguais** em potes **iguais** só depende dos tamanhos: 5, 4+1, 3+2, 3+1+1, 2+2+1, 2+1+1+1, 1+1+1+1+1. São 7: as **partições do inteiro** 5.

## A tabela das distribuições

$n$ objetos em $k$ caixas, com caixa vazia permitida:

| Objetos | Caixas | Conta |
| --- | --- | --- |
| diferentes | com nome | $k^n$ |
| iguais | com nome | $\binom{n+k-1}{n}$ |
| diferentes | sem nome | $S(n,1) + \cdots + S(n,k)$ |
| iguais | sem nome | partições de $n$ |

> [!atencao] As duas perguntas certas
>
> Os objetos são iguais? As caixas têm nome? Quase todo erro aqui vem de responder sem perguntar.

## Treine

**1.** Calcule $S(5, 2)$.

> [!resposta] Ver a resposta
>
> $2^4 - 1 = 15$.

**2.** Calcule $B_5$, sabendo $S(5, k)$: 1, 15, 25, 10, 1.

> [!resposta] Ver a resposta
>
> 52.

**3.** Seis tarefas diferentes para 2 funcionários, e ninguém fica parado.

> [!resposta] Ver a resposta
>
> $2^6 - 2 = 62$.
