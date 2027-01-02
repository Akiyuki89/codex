> [!definicao]
>
> **Se P, então Q** ($P \to Q$) é falsa em **um único caso**: $P$ verdadeira e $Q$ falsa. Em todos os outros, é verdadeira.

> [!analogia] A promessa da mãe
>
> “**Se** você arrumar o quarto, **então** ganha sorvete.” Arrumou e ganhou: ela cumpriu. Arrumou e **não** ganhou: mentiu! Não arrumou e não ganhou: justo. Não arrumou e ganhou mesmo assim: ela foi boazinha, e não quebrou promessa nenhuma. Só um dos quatro casos faz dela uma mentirosa.

```figura
titulo: Só um caso quebra a promessa
plano: 0 9.4 0 4.9
altura: 230
eixos: nenhum
texto neutro: 4.4 4.5 | sorvete
texto neutro: 7.4 4.5 | sem sorvete
texto neutro: 1.4 3 | arrumou
texto neutro: 1.4 1.1 | não arrumou
retangulo verde: 3 2.2 2.8 1.7 | cumpriu
retangulo erro: 6 2.2 2.8 1.7 | mentiu
retangulo verde: 3 0.3 2.8 1.7 | tudo bem
retangulo verde: 6 0.3 2.8 1.7 | tudo bem
```

## A tabela

$$
\begin{array}{cc|c} P & Q & P \to Q \\ \hline \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} \\ \verde{\text{V}} & \erro{\text{F}} & \erro{\text{F}} \\ \erro{\text{F}} & \verde{\text{V}} & \verde{\text{V}} \\ \erro{\text{F}} & \erro{\text{F}} & \verde{\text{V}} \end{array}
$$

As duas últimas linhas estranham todo mundo. Pense na promessa: se o quarto continuou bagunçado, a mãe **não pode** ter mentido.

Com números fica mais claro. **“Se um número é múltiplo de 4, então ele é par.”** É uma frase verdadeira para todo número. Veja em que linha da tabela cada um cai:

```conta
Testar a frase com três números
8:\; V \to V | é múltiplo de 4, e é par: linha 1
6:\; F \to V | não é múltiplo de 4, e é par: linha 3, sem problema
7:\; F \to F | nem múltiplo de 4, nem par: linha 4, sem problema
V \to F:\; \text{nenhum} | um múltiplo de 4 **ímpar** não existe
\text{a frase vale sempre} | as linhas 3 e 4 têm de ser V, senão o 6 e o 7 a estragariam
```

> [!sim] “Se 2 é ímpar, então eu sou o rei da Espanha”
>
> É **verdadeira**! A condição nunca acontece, e uma promessa que nunca é cobrada nunca é quebrada. Diz-se que ela é verdadeira por vacuidade.

## Suficiente e necessária

“Se é cachorro, então é animal.”

- Ser cachorro é **suficiente** para ser animal: basta isso.
- Ser animal é **necessário** para ser cachorro: sem isso, nem pensar.

E não basta ser animal para ser cachorro: o gato manda lembranças.

## As muitas roupas do “se… então”

Todas estas dizem $P \to Q$:

- $Q$, **se** $P$.
- $P$ **somente se** $Q$.
- $P$ é suficiente para $Q$.
- Todo $P$ é $Q$.

> [!atencao] “Somente se” vira a seta
>
> “Você vota **somente se** tem título” quer dizer: se vota, **então** tem título. Quem tem título pode ficar em casa.

## Não é causa

“Se $2 + 2 = 4$, então a Lua gira em volta da Terra” é verdadeira: as duas partes são. Uma não **causa** a outra. A lógica só olha para V e F.

## Trocar a seta por um “ou”

$$
P \to Q \;\equiv\; \neg P \lor Q
$$

$$
\begin{array}{cc|c|c|c} P & Q & \neg P & \neg P \lor Q & P \to Q \\ \hline \verde{\text{V}} & \verde{\text{V}} & \erro{\text{F}} & \verde{\text{V}} & \verde{\text{V}} \\ \verde{\text{V}} & \erro{\text{F}} & \erro{\text{F}} & \erro{\text{F}} & \erro{\text{F}} \\ \erro{\text{F}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} \\ \erro{\text{F}} & \erro{\text{F}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} \end{array}
$$

As duas últimas colunas são iguais. “Arrume o quarto ou fique sem sorvete”: mesma tabela, outra roupa.

## Treine

**1.** “Se chover, a rua molha.” Não choveu, e a rua está molhada (passou o caminhão-pipa). A frase é falsa?

> [!resposta] Ver a resposta
>
> **Não**. $P$ (“choveu”) é F, e $Q$ (“molhou”) é V.
>
> $F \to V = V$. Só seria falsa se chovesse e a rua ficasse seca.

**2.** Qual o valor de “se $3 > 5$, então $1 = 2$”?

> [!resposta] Ver a resposta
>
> $3 > 5$ é F, e $1 = 2$ também é F.
>
> $F \to F =$ **V**: F implica qualquer coisa.

**3.** “Para passar, é necessário ter 75% de presença.” Escreva com se… então.

> [!resposta] Ver a resposta
>
> O necessário vai **depois** da seta: “se passou, então teve 75% de presença”.
>
> A seta contrária seria “quem tem presença passa”, e a frase não prometeu isso.
