> [!definicao]
>
> A **composta** de $R$ com $S$ liga $a$ a $c$ quando existe **alguém no meio**: um $b$ com $a\,R\,b$ e $b\,S\,c$. Escreve-se $S \circ R$ (primeiro $R$, depois $S$).

> [!analogia] A conexão no aeroporto
>
> Não há voo direto da sua cidade para Lisboa. Mas há voo de lá até São Paulo, e de São Paulo a Lisboa. Emendando, existe “chegar com uma conexão”. O que importa é achar **uma** cidade no meio que sirva.

```figura
titulo: Alguém no meio
plano: 0 10 0 6
altura: 250
eixos: nenhum
passo: R leva alunos a cursos; S leva cursos a dias.
seta neutro: 1.85 4.65 4.51 4.95
seta neutro: 1.82 1.77 4.54 2.91
seta neutro: 1.85 1.55 4.51 1.25
seta neutro: 5.45 4.95 8.11 4.65
seta neutro: 5.42 3.27 8.14 4.41
seta neutro: 5.45 1.25 8.11 1.55
disco verde: 1.4 4.6 0.45 | A
disco verde: 1.4 1.6 0.45 | B
disco neutro: 5 5 0.45 | 1
disco neutro: 5 3.1 0.45 | 2
disco neutro: 5 1.2 0.45 | 3
disco ambar: 8.6 4.6 0.45 | S
disco ambar: 8.6 1.6 0.45 | T
passo: Composta: A vem na segunda; B, na segunda e na terça.
seta verde: 1.85 4.65 4.51 4.95
seta lilas: 1.82 1.77 4.54 2.91
seta lilas: 1.85 1.55 4.51 1.25
seta verde: 5.45 4.95 8.11 4.65
seta lilas: 5.42 3.27 8.14 4.41
seta lilas: 5.45 1.25 8.11 1.55
disco verde: 1.4 4.6 0.45 | A
disco verde: 1.4 1.6 0.45 | B
disco neutro: 5 5 0.45 | 1
disco neutro: 5 3.1 0.45 | 2
disco neutro: 5 1.2 0.45 | 3
disco ambar: 8.6 4.6 0.45 | S
disco ambar: 8.6 1.6 0.45 | T
```

## Relações de família

- pai de pai: **avô paterno**
- irmão da mãe: **tio**
- filho do irmão: **sobrinho**

Uma língua inteira de parentesco feita de composições.

> [!atencao] A ordem importa
>
> “Pai da mãe” é o avô materno. “Mãe do pai” é a avó paterna. Trocar a ordem troca a pessoa. E a escrita $S \circ R$ se lê **da direita para a esquerda**: primeiro o $R$.

## Com tabelas

Ponha as relações como tabelas de 0 e 1. A casa $(a, c)$ da composta pergunta: “existe $b$ com 1 nas duas?”.

$$
\begin{pmatrix} 1 & 0 & 0 \\ 0 & 1 & 1 \end{pmatrix} \odot \begin{pmatrix} 1 & 0 \\ 1 & 0 \\ 0 & 1 \end{pmatrix} = \begin{pmatrix} 1 & 0 \\ 1 & 1 \end{pmatrix}
$$

É a multiplicação de matrizes, com “e” no lugar de vezes e “ou” no lugar de mais. A resposta diz: $A$ só na segunda; $B$ nos dois dias.

Se você fizer a multiplicação **comum**, o número conta **quantas** pessoas serviriam no meio. É o que faz a [matriz de adjacência](/conceitos/matriz-de-adjacencia).

## Consigo mesma

$R \circ R = R^2$: dois passos. “Segue alguém que segue.” $R^3$: três passos.

**Uma relação é transitiva quando $R^2 \subseteq R$:** todo caminho de dois passos já tem o atalho.

> [!sim] Junção de tabelas
>
> Nos bancos de dados, unir “aluno, curso” com “curso, dia” e ficar com “aluno, dia” é exatamente a composta. A coluna do meio, o curso, é o $b$.

## Treine

**1.** “Mãe” composta com “mãe” (mãe da mãe) é quem?

> [!resposta] Ver a resposta
>
> A avó materna.

**2.** $R = \{(1, 2), (2, 3), (3, 1)\}$. Ache $R^2$.

> [!resposta] Ver a resposta
>
> $(1, 3), (2, 1), (3, 2)$

**3.** Se $R$ é “$<$” nos inteiros, $R^2$ é o quê?

> [!resposta] Ver a resposta
>
> $a < b < c$ com um inteiro no meio: “menor por pelo menos **2**”.
