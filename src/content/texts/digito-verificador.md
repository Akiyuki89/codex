> [!definicao]
>
> Um **dígito verificador** é um dígito a mais, calculado a partir dos outros com [aritmética modular](/conceitos/aritmetica-modular). Se alguém erra ao digitar, a conta quase sempre **não fecha**.

> [!analogia] O troco conferido
>
> O caixa entrega o dinheiro e diz: “são oito notas”. Você conta e dá sete. Você não sabe **qual** nota faltou, mas sabe que algo está errado, na hora. O dígito verificador é esse “são oito notas” grudado no número.

```figura
titulo: O código de barras de um produto
plano: 0 13.6 0 5
altura: 210
eixos: nenhum
retangulo verde: 0.3 3.5 1 1.1
texto verde: 0.8 4.05 | 7
retangulo verde: 1.3 3.5 1 1.1
texto verde: 1.8 4.05 | 8
retangulo verde: 2.3 3.5 1 1.1
texto verde: 2.8 4.05 | 9
retangulo verde: 3.3 3.5 1 1.1
texto verde: 3.8 4.05 | 1
retangulo verde: 4.3 3.5 1 1.1
texto verde: 4.8 4.05 | 0
retangulo verde: 5.3 3.5 1 1.1
texto verde: 5.8 4.05 | 0
retangulo verde: 6.3 3.5 1 1.1
texto verde: 6.8 4.05 | 0
retangulo verde: 7.3 3.5 1 1.1
texto verde: 7.8 4.05 | 1
retangulo verde: 8.3 3.5 1 1.1
texto verde: 8.8 4.05 | 0
retangulo verde: 9.3 3.5 1 1.1
texto verde: 9.8 4.05 | 0
retangulo verde: 10.3 3.5 1 1.1
texto verde: 10.8 4.05 | 1
retangulo verde: 11.3 3.5 1 1.1
texto verde: 11.8 4.05 | 0
retangulo ambar: 12.3 3.5 1 1.1
texto ambar: 12.8 4.05 | 3
retangulo neutro: 0.3 1.9 1 1.1
texto neutro: 0.8 2.45 | 1
retangulo neutro: 1.3 1.9 1 1.1
texto neutro: 1.8 2.45 | 3
retangulo neutro: 2.3 1.9 1 1.1
texto neutro: 2.8 2.45 | 1
retangulo neutro: 3.3 1.9 1 1.1
texto neutro: 3.8 2.45 | 3
retangulo neutro: 4.3 1.9 1 1.1
texto neutro: 4.8 2.45 | 1
retangulo neutro: 5.3 1.9 1 1.1
texto neutro: 5.8 2.45 | 3
retangulo neutro: 6.3 1.9 1 1.1
texto neutro: 6.8 2.45 | 1
retangulo neutro: 7.3 1.9 1 1.1
texto neutro: 7.8 2.45 | 3
retangulo neutro: 8.3 1.9 1 1.1
texto neutro: 8.8 2.45 | 1
retangulo neutro: 9.3 1.9 1 1.1
texto neutro: 9.8 2.45 | 3
retangulo neutro: 10.3 1.9 1 1.1
texto neutro: 10.8 2.45 | 1
retangulo neutro: 11.3 1.9 1 1.1
texto neutro: 11.8 2.45 | 3
retangulo neutro: 12.3 1.9 1 1.1
texto neutro: 6.3 1.2 | soma 47; faltam 3 para 50
texto ambar: 12.8 1.2 | 3
```

## O código de barras (EAN-13)

### 1. Multiplique por 1, 3, 1, 3, …

os 12 primeiros dígitos

### 2. Some

$7 + 24 + 9 + 3 + 0 + 0 + 0 + 3 + 0 + 0 + 1 + 0 = 47$

### 3. Quanto falta para o próximo múltiplo de 10?

$50 - 47 = 3$: é o verificador

## O CPF (módulo 11)

Os dois últimos dígitos são verificadores. Para o primeiro: multiplique os 9 dígitos por **10, 9, 8, …, 2**, some, e veja o **resto por 11**. Se for 0 ou 1, o dígito é 0; senão, é **11 menos o resto**. Para o segundo, repita com 10 dígitos e pesos de 11 a 2.

**Exemplo com 123456789:** $10 + 18 + 24 + 28 + 30 + 30 + 28 + 24 + 18 = 210$. Resto por 11: 1. Primeiro dígito: **0**.

## Que erros ele pega?

| Erro | Pega? |
| --- | --- |
| Um dígito trocado por outro | sim, no EAN; quase sempre, no CPF |
| Dois vizinhos trocados de lugar | quase sempre |
| Vários erros juntos | 9 em cada 10, mais ou menos |

**Por que pesos diferentes?** Se todos valessem 1, 12 e 21 dariam a mesma soma. Com pesos 1 e 3: $1 + 6 = 7$ e $2 + 3 = 5$. Denunciado.

**Por que 11?** Porque é **primo**. Um erro de $e$ em uma posição de peso $p$ muda a soma em $p \cdot e$, e isso só é múltiplo de 11 se um deles for. Nunca é, com dígitos e pesos menores que 11. Na versão do ISBN antigo, em que o resto 10 virava a letra X, pega **todo** erro de um dígito.

> [!atencao] O EAN deixa passar algumas trocas
>
> Dois vizinhos que diferem em **5**, como 1 e 6, trocados de lugar mudam a soma em $2 \cdot 5 = 10$. Passa despercebido.

> [!atencao] Válido não quer dizer verdadeiro
>
> Fechar a conta só diz que o número **pode** existir. 111.111.111-11 fecha a conta do CPF, e é recusado por outra regra.

> [!sim] E os cartões?
>
> Usam o **algoritmo de Luhn**: dobre um dígito sim, um não, a partir da direita; some os algarismos; o total tem de ser múltiplo de 10.

## Treine

**1.** Um EAN tem soma 68 nos 12 primeiros. Qual o verificador?

> [!resposta] Ver a resposta
>
> **2**

**2.** E se a soma for 80?

> [!resposta] Ver a resposta
>
> **0**

**3.** No CPF, a soma deu resto 4. Qual o dígito?

> [!resposta] Ver a resposta
>
> $11 - 4 = 7$
