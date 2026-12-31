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

**Impossível.** Nem com um milhão de anos de tentativas. $\blacksquare$

## Lâmpadas

Há 7 lâmpadas, 3 acesas. A cada jogada, você aperta **dois** interruptores. Dá para apagar todas?

Apertar dois muda o número de acesas em $+2$, $0$ ou $-2$. A **paridade** (ser par ou ímpar) não muda. Começou em 3, ímpar. Zero é par. **Impossível.**

## Números no quadro

Escreva $1, 2, 3, \dots, 10$. Apague dois quaisquer e escreva a **diferença** deles. Repita até sobrar um. Ele pode ser 0?

Trocar $a$ e $b$ por $a - b$ muda a soma em $2b$: a paridade da soma fica. $1 + 2 + \cdots + 10 = 55$, ímpar. O último é **ímpar**. Zero, nunca.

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
> **Não**: os virados para baixo são sempre em número ímpar.

**2.** E com 6 copos, virando 2 por vez?

> [!resposta] Ver a resposta
>
> **Sim**: vire de dois em dois. (Aqui se mostrou o caminho.)

**3.** Um cavalo de xadrez começa em casa preta. Depois de 7 saltos, em que cor está?

> [!resposta] Ver a resposta
>
> Cada salto troca a cor. Sete é ímpar: **branca**.
