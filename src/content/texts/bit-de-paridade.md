> [!definicao]
>
> O **bit de paridade** é um bit a mais, escolhido para que o número total de **1** seja **par**. É o [ou exclusivo](/conceitos/portas-logicas) de todos os outros. Se a mensagem chega com quantidade ímpar, houve erro.

> [!analogia] Mágica com cartas
>
> Você põe 25 cartas em um quadrado, umas viradas, outras não. O mágico acrescenta “mais uma linha e uma coluna, para dificultar”. Vira as costas. Você inverte **uma** carta. Ele olha e aponta qual foi. O segredo: com as cartas extras, toda linha e toda coluna ficou com um número **par** de viradas.

```figura
titulo: Achar a carta virada
plano: 0 10 0 6.4
altura: 270
eixos: nenhum
passo: O quadrado de 3 por 3.
retangulo neutro: 2.6 4.65 1.2 1.35
texto neutro: 3.2 5.33 | 1
retangulo neutro: 3.8 4.65 1.2 1.35
texto neutro: 4.4 5.33 | 0
retangulo neutro: 5 4.65 1.2 1.35
texto neutro: 5.6 5.33 | 1
retangulo neutro: 2.6 3.3 1.2 1.35
texto neutro: 3.2 3.97 | 0
retangulo neutro: 3.8 3.3 1.2 1.35
texto neutro: 4.4 3.97 | 0
retangulo neutro: 5 3.3 1.2 1.35
texto neutro: 5.6 3.97 | 1
retangulo neutro: 2.6 1.95 1.2 1.35
texto neutro: 3.2 2.62 | 1
retangulo neutro: 3.8 1.95 1.2 1.35
texto neutro: 4.4 2.62 | 1
retangulo neutro: 5 1.95 1.2 1.35
texto neutro: 5.6 2.62 | 1
passo: A linha e a coluna extras deixam tudo par.
retangulo neutro: 2.6 4.65 1.2 1.35
texto neutro: 3.2 5.33 | 1
retangulo neutro: 3.8 4.65 1.2 1.35
texto neutro: 4.4 5.33 | 0
retangulo neutro: 5 4.65 1.2 1.35
texto neutro: 5.6 5.33 | 1
retangulo verde: 6.2 4.65 1.2 1.35
texto verde: 6.8 5.33 | 0
retangulo neutro: 2.6 3.3 1.2 1.35
texto neutro: 3.2 3.97 | 0
retangulo neutro: 3.8 3.3 1.2 1.35
texto neutro: 4.4 3.97 | 0
retangulo neutro: 5 3.3 1.2 1.35
texto neutro: 5.6 3.97 | 1
retangulo verde: 6.2 3.3 1.2 1.35
texto verde: 6.8 3.97 | 1
retangulo neutro: 2.6 1.95 1.2 1.35
texto neutro: 3.2 2.62 | 1
retangulo neutro: 3.8 1.95 1.2 1.35
texto neutro: 4.4 2.62 | 1
retangulo neutro: 5 1.95 1.2 1.35
texto neutro: 5.6 2.62 | 1
retangulo verde: 6.2 1.95 1.2 1.35
texto verde: 6.8 2.62 | 1
retangulo verde: 2.6 0.6 1.2 1.35
texto verde: 3.2 1.27 | 0
retangulo verde: 3.8 0.6 1.2 1.35
texto verde: 4.4 1.27 | 1
retangulo verde: 5 0.6 1.2 1.35
texto verde: 5.6 1.27 | 1
retangulo verde: 6.2 0.6 1.2 1.35
texto verde: 6.8 1.27 | 0
passo: Alguém virou um. A linha 2 e a coluna 2 ficaram ímpares.
retangulo neutro: 2.6 4.65 1.2 1.35
texto neutro: 3.2 5.33 | 1
retangulo ambar: 3.8 4.65 1.2 1.35
texto ambar: 4.4 5.33 | 0
retangulo neutro: 5 4.65 1.2 1.35
texto neutro: 5.6 5.33 | 1
retangulo neutro: 6.2 4.65 1.2 1.35
texto neutro: 6.8 5.33 | 0
retangulo ambar: 2.6 3.3 1.2 1.35
texto ambar: 3.2 3.97 | 0
retangulo erro: 3.8 3.3 1.2 1.35
texto erro: 4.4 3.97 | 1
retangulo ambar: 5 3.3 1.2 1.35
texto ambar: 5.6 3.97 | 1
retangulo ambar: 6.2 3.3 1.2 1.35
texto ambar: 6.8 3.97 | 1
retangulo neutro: 2.6 1.95 1.2 1.35
texto neutro: 3.2 2.62 | 1
retangulo ambar: 3.8 1.95 1.2 1.35
texto ambar: 4.4 2.62 | 1
retangulo neutro: 5 1.95 1.2 1.35
texto neutro: 5.6 2.62 | 1
retangulo neutro: 6.2 1.95 1.2 1.35
texto neutro: 6.8 2.62 | 1
retangulo neutro: 2.6 0.6 1.2 1.35
texto neutro: 3.2 1.27 | 0
retangulo ambar: 3.8 0.6 1.2 1.35
texto ambar: 4.4 1.27 | 1
retangulo neutro: 5 0.6 1.2 1.35
texto neutro: 5.6 1.27 | 1
retangulo neutro: 6.2 0.6 1.2 1.35
texto neutro: 6.8 1.27 | 0
```

O cruzamento entrega o culpado. É só desvirar.

```conta
Refaça a conta do mágico
1 + 0 + 1 + 0 = 2 | linha 1: par
0 + 1 + 1 + 1 = 3 | linha 2: **ímpar**
1 + 1 + 1 + 1 = 4 | linha 3: par
1 + 0 + 1 + 0 = 2 | coluna 1: par
0 + 1 + 1 + 1 = 3 | coluna 2: **ímpar**
1 + 1 + 1 + 1 = 4 | coluna 3: par
\text{linha 2, coluna 2} | onde as duas ímpares se cruzam (a 4ª linha e a 4ª coluna também são pares)
```

## Um bit para sete

Para enviar 1011001: são quatro 1, já é par. O extra é **0**: 10110010.

Para 1011011: são cinco. O extra é **1**: 10110111.

## O que ele vê e o que não vê

| Bits errados | Percebe? |
| --- | --- |
| 1 | sim |
| 2 | **não** |
| 3 | sim |
| 4 | **não** |

Pega toda quantidade **ímpar** de erros. Com dois, um desfaz o outro.

```conta
Por que dois erros passam
p | a paridade certa: par, ou 0
p + 1 | cada bit invertido soma ou tira **um** 1: a paridade troca
p + 1 + 1 = p + 2 | dois erros: trocou duas vezes, e voltou a ser par
10110010 \to 10110001 | os dois últimos trocados: quatro 1, antes e depois
```

> [!atencao] Perceber não é consertar
>
> Com um bit só, você sabe que **algo** está errado, e não o quê. O jeito é pedir de novo. Com linhas e colunas, dá para consertar **um** erro.

## Recuperar um disco perdido

Três discos: A, B e um terceiro com $P = A \oplus B$. O disco B queimou. Refaça:

```conta
Recuperando o B
P = A \oplus B | o que foi gravado no terceiro disco
A \oplus P = A \oplus (A \oplus B) | junte o A de novo
= (A \oplus A) \oplus B | pode mudar os parênteses de lugar
= 0 \oplus B | bits iguais dão 0
= B | o zero não muda nada: **voltou**
```

| | |
| --- | --- |
| $A$ | 1011 |
| $B$ | 0110 |
| $P$ | 1101 |
| $A \oplus P$ | 0110 |

Funciona com quantos discos quiser: um a mais protege contra a perda de **qualquer um**. É o que faz o RAID 5.

> [!sim] Com mais bits, mais poder
>
> E se cada bit extra vigiasse um grupo diferente? Os grupos que reclamam dizem, em binário, a **posição** do erro. É o [código de Hamming](/conceitos/codigo-de-hamming).

## Treine

**1.** Qual o bit de paridade de 1110001?

> [!resposta] Ver a resposta
>
> $1 + 1 + 1 + 0 + 0 + 0 + 1 = 4$, já é par.
>
> O extra é **0**: 11100010

**2.** Chegou 01101010 com paridade par. Houve erro?

> [!resposta] Ver a resposta
>
> $0 + 1 + 1 + 0 + 1 + 0 + 1 + 0 = 4$: par, como devia.
>
> Nada foi **percebido**. Pode não ter havido erro, ou ter havido 2, 4…

**3.** Em uma tabela com paridade, a linha 3 está ímpar e todas as colunas estão pares. O que se conclui?

> [!resposta] Ver a resposta
>
> Um erro só deixaria uma linha **e** uma coluna ímpares. Aqui, nenhuma coluna reclama: não foi **um** erro só.
>
> Com todas as colunas pares, o total de 1 é par. Então outra linha também tem de estar ímpar.
>
> Houve **2** erros ou mais, aos pares em cada coluna, e não dá para saber em qual coluna.
