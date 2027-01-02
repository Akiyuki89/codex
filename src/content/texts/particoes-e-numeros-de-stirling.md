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

```conta
Conferindo $S(4, 2)$: chega a pessoa D
S(3, 2) = 3 | A, B, C em dois grupos: AB-C, AC-B, BC-A
2 \cdot S(3, 2) = 2 \cdot 3 = 6 | D entra em um dos 2 grupos, em cada uma das 3 divisões
S(3, 1) = 1 | ou ABC estão juntos, e D fica sozinha no segundo grupo
S(4, 2) = 6 + 1 = 7 | some os dois casos
```

```conta
A linha 4 inteira e o número de Bell
S(4, 1) = 1 | todos juntos
S(4, 3) = 3 \cdot S(3, 3) + S(3, 2) = 3 \cdot 1 + 3 = 6 | a mesma regra, com $k = 3$
S(4, 4) = 1 | todos separados
B_4 = 1 + 7 + 6 + 1 = 15 | some a linha: todas as festas possíveis
```

## Dois grupos tem atalho

Cada pessoa escolhe um de 2 lados: $2^n$. Tire os 2 casos em que um lado ficou vazio e divida por 2, porque os lados não têm nome:

```conta
O atalho de dois grupos
2^n | cada pessoa vai para o lado esquerdo ou para o direito
2^n - 2 | tire os 2 casos com um lado vazio
\frac{2^n - 2}{2} | trocar os lados não muda a divisão: cada uma foi contada duas vezes
S(n, 2) = 2^{n-1} - 1 | divida cada parcela por 2
S(4, 2) = 2^3 - 1 = 7 | com $n = 4$: o mesmo 7 da tabela
```

## Grupos com nome

**Distribuir 5 brinquedos diferentes para 3 crianças, e nenhuma fica sem.** As crianças têm nome: multiplique por $3!$.

```conta
Primeiro os montes, depois os donos
S(4, 3) = 6 \qquad S(4, 2) = 7 | da tabela, linha 4
S(5, 3) = 3 \cdot 6 + 7 = 25 | regra do novato: 5 brinquedos em 3 montes
3! = 6 | jeitos de entregar os 3 montes às 3 crianças
6 \cdot 25 = 150 | para cada divisão em montes, 6 entregas
```

Outro caminho, por [inclusão e exclusão](/conceitos/inclusao-e-exclusao): $3^5 - 3 \cdot 2^5 + 3 \cdot 1^5 = 243 - 96 + 3 = 150$ ✓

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
> Use o atalho $S(n, 2) = 2^{n-1} - 1$, com $n = 5$.
>
> $$
> 2^{4} - 1 = 16 - 1 = 15
> $$
>
> Pela regra do novato: $2 \cdot S(4,2) + S(4,1) = 2 \cdot 7 + 1 = 15$.

**2.** Calcule $B_5$, sabendo $S(5, k)$: 1, 15, 25, 10, 1.

> [!resposta] Ver a resposta
>
> Bell soma a linha inteira: todas as quantidades de grupos.
>
> $$
> 1 + 15 + 25 + 10 + 1 = 52
> $$

**3.** Seis tarefas diferentes para 2 funcionários, e ninguém fica parado.

> [!resposta] Ver a resposta
>
> Cada tarefa escolhe um dos 2 funcionários: $2^6 = 64$.
>
> Tire os 2 casos em que um deles fica sem nada.
>
> $$
> 64 - 2 = 62
> $$
>
> Os funcionários têm nome, por isso não se divide por 2.
