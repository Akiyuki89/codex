> [!definicao]
>
> Um **invariante** é algo que **continua igual** depois de cada passo permitido. Se ele vale uma coisa no começo e outra no fim desejado, é **impossível** chegar lá.

> [!analogia] Trocar dinheiro
>
> Você pode trocar uma nota de 10 por duas de 5, uma de 5 por cinco moedas de 1, ir e voltar o dia inteiro. O número de papéis muda, os tamanhos mudam. O **total** não. Se alguém entrou com R\$ 20 e quer sair com R\$ 30 só trocando, nem precisa olhar as trocas.

```figura
titulo: O tabuleiro sem dois cantos
plano: 0 9 0 8.6
altura: igual
eixos: nenhum
retangulo erro: 0.5 7.1 1 1
texto erro: 1 7.6 |  
retangulo neutro: 1.5 7.1 1 1
retangulo verde: 2.5 7.1 1 1
retangulo neutro: 3.5 7.1 1 1
retangulo verde: 4.5 7.1 1 1
retangulo neutro: 5.5 7.1 1 1
retangulo verde: 6.5 7.1 1 1
retangulo neutro: 7.5 7.1 1 1
retangulo neutro: 0.5 6.1 1 1
retangulo verde: 1.5 6.1 1 1
retangulo neutro: 2.5 6.1 1 1
retangulo verde: 3.5 6.1 1 1
retangulo neutro: 4.5 6.1 1 1
retangulo verde: 5.5 6.1 1 1
retangulo neutro: 6.5 6.1 1 1
retangulo verde: 7.5 6.1 1 1
retangulo verde: 0.5 5.1 1 1
retangulo neutro: 1.5 5.1 1 1
retangulo verde: 2.5 5.1 1 1
retangulo neutro: 3.5 5.1 1 1
retangulo verde: 4.5 5.1 1 1
retangulo neutro: 5.5 5.1 1 1
retangulo verde: 6.5 5.1 1 1
retangulo neutro: 7.5 5.1 1 1
retangulo neutro: 0.5 4.1 1 1
retangulo verde: 1.5 4.1 1 1
retangulo neutro: 2.5 4.1 1 1
retangulo verde: 3.5 4.1 1 1
retangulo neutro: 4.5 4.1 1 1
retangulo verde: 5.5 4.1 1 1
retangulo neutro: 6.5 4.1 1 1
retangulo verde: 7.5 4.1 1 1
retangulo verde: 0.5 3.1 1 1
retangulo neutro: 1.5 3.1 1 1
retangulo verde: 2.5 3.1 1 1
retangulo neutro: 3.5 3.1 1 1
retangulo verde: 4.5 3.1 1 1
retangulo neutro: 5.5 3.1 1 1
retangulo verde: 6.5 3.1 1 1
retangulo neutro: 7.5 3.1 1 1
retangulo neutro: 0.5 2.1 1 1
retangulo verde: 1.5 2.1 1 1
retangulo neutro: 2.5 2.1 1 1
retangulo verde: 3.5 2.1 1 1
retangulo neutro: 4.5 2.1 1 1
retangulo verde: 5.5 2.1 1 1
retangulo neutro: 6.5 2.1 1 1
retangulo verde: 7.5 2.1 1 1
retangulo verde: 0.5 1.1 1 1
retangulo neutro: 1.5 1.1 1 1
retangulo verde: 2.5 1.1 1 1
retangulo neutro: 3.5 1.1 1 1
retangulo verde: 4.5 1.1 1 1
retangulo neutro: 5.5 1.1 1 1
retangulo verde: 6.5 1.1 1 1
retangulo neutro: 7.5 1.1 1 1
retangulo neutro: 0.5 0.1 1 1
retangulo verde: 1.5 0.1 1 1
retangulo neutro: 2.5 0.1 1 1
retangulo verde: 3.5 0.1 1 1
retangulo neutro: 4.5 0.1 1 1
retangulo verde: 5.5 0.1 1 1
retangulo neutro: 6.5 0.1 1 1
retangulo erro: 7.5 0.1 1 1
```

## O problema do dominó

Tire dois cantos **opostos** de um tabuleiro $8 \times 8$. Sobram 62 casas. Dá para cobrir com 31 dominós?

Tente. Vai faltar sempre um pouquinho. Agora pinte como xadrez:

- Todo dominó cobre **uma verde e uma escura**. Isso nunca muda.
- 31 dominós cobrem 31 de cada.
- Mas os dois cantos opostos (em vermelho) têm a **mesma** cor. Sobraram 30 verdes e 32 escuras.

```conta
Contar as cores
\frac{64}{2} = 32 | o tabuleiro inteiro: 32 de cada cor
32 - 2 = 30 \text{ verdes}, \quad 32 \text{ escuras} | os dois cantos tirados eram da mesma cor
31 \text{ dominós} \to 31 \text{ verdes e } 31 \text{ escuras} | cada um cobre uma de cada
30 \ne 31 | não bate: a cobertura não existe
```

**Impossível.** Nem com um milhão de anos de tentativas. $\blacksquare$

## Lâmpadas

Há 7 lâmpadas, 3 acesas. A cada jogada, você aperta **dois** interruptores. Dá para apagar todas?

```conta
O que muda em cada jogada
\text{duas apagadas: } +2 | as duas acendem
\text{uma de cada: } +1 - 1 = 0 | uma acende e a outra apaga
\text{duas acesas: } -2 | as duas apagam
3 \to \text{ímpar sempre} | somar $2$, $0$ ou $-2$ não muda a **paridade**
0 \text{ é par} | o fim desejado não combina com o começo
```

**Impossível.**

## Números no quadro

Escreva $1, 2, 3, \dots, 10$. Apague dois quaisquer e escreva a **diferença** deles. Repita até sobrar um. Ele pode ser 0?

```conta
O que acontece com a soma
S | a soma de todos os números do quadro
S - a - b | apague $a$ e $b$
S - a - b + (a - b) = S - 2b | escreva a diferença: o $a$ volta e o $b$ sai de novo
\text{mesma paridade de } S | tirar um número par não muda ser par ou ímpar
1 + 2 + \cdots + 10 = \frac{10 \cdot 11}{2} = 55 | a soma do começo: **ímpar**
```

O último é **ímpar**. Zero, nunca.

**Com poucos números:** de $1, 2, 3, 4$, a soma é 10. Troque 4 e 1 por 3: ficam $2, 3, 3$, soma 8. Troque 3 e 3 por 0: ficam $2, 0$, soma 2. Sobra 2. A soma foi $10, 8, 2, 2$: sempre par.

## Como achar um

- **Paridade:** par ou ímpar?
- **Resto** na divisão por 3, 4…
- **Cores:** pinte e conte.
- **Soma** ou produto do que está na mesa.

> [!atencao] Só prova o “não dá”
>
> Se o invariante **concorda** no começo e no fim, isso não garante que dá. Só não proíbe. Falta mostrar o caminho.

> [!sim] Um primo dele
>
> Uma quantidade que só **diminui** (um monovariante) prova que o processo termina. É a [boa ordenação](/conceitos/principio-da-boa-ordenacao) trabalhando.

## Treine

**1.** 5 copos de boca para baixo. Cada jogada vira 2. Dá para deixar todos para cima?

> [!resposta] Ver a resposta
>
> Começa com 5 virados para baixo, ímpar. Cada jogada muda esse número em $+2$, $0$ ou $-2$.
>
> O fim desejado é 0, que é par.
>
> **Não** dá.

**2.** E com 6 copos, virando 2 por vez?

> [!resposta] Ver a resposta
>
> $6 \to 4 \to 2 \to 0$: vire sempre dois que estão para baixo.
>
> **Sim**, em três jogadas. Aqui se mostrou o caminho.

**3.** Um cavalo de xadrez começa em casa preta. Depois de 7 saltos, em que cor está?

> [!resposta] Ver a resposta
>
> Preta, branca, preta, branca… Depois de um número par de saltos, preta; de um ímpar, branca.
>
> Sete é ímpar: **branca**.
