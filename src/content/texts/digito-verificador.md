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

```conta
Conta por conta, com 789100010010
7 \cdot 1 + 8 \cdot 3 + 9 \cdot 1 + 1 \cdot 3 | os quatro primeiros: $7 + 24 + 9 + 3 = 43$
0 + 0 + 0 + 1 \cdot 3 | os quatro seguintes: 3
0 + 0 + 1 \cdot 1 + 0 | os quatro últimos: 1
43 + 3 + 1 = 47 | a soma
47 + 3 = 50 | com o verificador, fecha um múltiplo de 10
```

Quem lê o código refaz a soma dos 13. Se não der múltiplo de 10, apita de novo.

## O CPF (módulo 11)

Os dois últimos dígitos são verificadores. Para o primeiro: multiplique os 9 dígitos por **10, 9, 8, …, 2**, some, e veja o **resto por 11**. Se for 0 ou 1, o dígito é 0; senão, é **11 menos o resto**. Para o segundo, repita com 10 dígitos e pesos de 11 a 2.

```conta
O primeiro dígito de 123456789
1 \cdot 10 + 2 \cdot 9 + 3 \cdot 8 = 52 | $10 + 18 + 24$
4 \cdot 7 + 5 \cdot 6 + 6 \cdot 5 = 88 | $28 + 30 + 30$
7 \cdot 4 + 8 \cdot 3 + 9 \cdot 2 = 70 | $28 + 24 + 18$
52 + 88 + 70 = 210 | a soma
210 = 11 \cdot 19 + 1 | resto 1
\text{dígito} = 0 | resto 0 ou 1 dá **0**
```

```conta
O segundo, agora com 1234567890
1 \cdot 11 + 2 \cdot 10 + 3 \cdot 9 + 4 \cdot 8 | $11 + 20 + 27 + 32 = 90$
5 \cdot 7 + 6 \cdot 6 + 7 \cdot 5 + 8 \cdot 4 | $35 + 36 + 35 + 32 = 138$
9 \cdot 3 + 0 \cdot 2 = 27 | o último é o dígito que acabou de sair
90 + 138 + 27 = 255 | a soma
255 = 11 \cdot 23 + 2 | resto 2
11 - 2 = 9 | o segundo é **9**: 123.456.789-09
```

## Que erros ele pega?

| Erro | Pega? |
| --- | --- |
| Um dígito trocado por outro | sim, no EAN; quase sempre, no CPF |
| Dois vizinhos trocados de lugar | quase sempre |
| Vários erros juntos | 9 em cada 10, mais ou menos |

**Por que pesos diferentes?** Se todos valessem 1, 12 e 21 dariam a mesma soma. Com pesos 1 e 3: $1 + 6 = 7$ e $2 + 3 = 5$. Denunciado.

**Por que 11?** Porque é **primo**. Um erro de $e$ em uma posição de peso $p$ muda a soma em $p \cdot e$, e isso só é múltiplo de 11 se um deles for. Nunca é, com dígitos e pesos menores que 11. Na versão do ISBN antigo, em que o resto 10 virava a letra X, pega **todo** erro de um dígito.

```conta
Um erro pequeno no CPF
4 \to 9 | alguém digita 9 no lugar do 4, na posição de peso 7
7 \cdot (9 - 4) = 35 | quanto a soma muda
210 + 35 = 245 = 11 \cdot 22 + 3 | o resto passa de 1 para 3
11 - 3 = 8 \ne 0 | o dígito esperado agora é 8: o erro foi **pego**
```

> [!atencao] O EAN deixa passar algumas trocas
>
> Dois vizinhos que diferem em **5**, como 1 e 6, trocados de lugar mudam a soma em $2 \cdot 5 = 10$. Passa despercebido.

```conta
Dois vizinhos trocados, com pesos 1 e 3
a + 3b | a soma dos dois, na ordem certa
b + 3a | depois da troca
(b + 3a) - (a + 3b) = 2(a - b) | quanto a soma mudou
2(a - b) = 10 | passa em branco quando $a$ e $b$ diferem em 5 (ou são iguais)
2(6 - 1) = 10 | é o caso do 1 e do 6
```

> [!atencao] Válido não quer dizer verdadeiro
>
> Fechar a conta só diz que o número **pode** existir. 111.111.111-11 fecha a conta do CPF, e é recusado por outra regra.

> [!sim] E os cartões?
>
> Usam o **algoritmo de Luhn**: dobre um dígito sim, um não, a partir da direita; some os algarismos; o total tem de ser múltiplo de 10.

```conta
Luhn em um número curto: 5917
7 + 1 \cdot 2 + 9 + 5 \cdot 2 | da direita para a esquerda: um sim, um não
7 + 2 + 9 + (1 + 0) | $5 \cdot 2 = 10$, e os algarismos dele somam 1
= 19 | não é múltiplo de 10: **recusado**
5918: \; 8 + 2 + 9 + 1 = 20 | com 8 no fim, **fecha**
```

## Treine

**1.** Um EAN tem soma 68 nos 12 primeiros. Qual o verificador?

> [!resposta] Ver a resposta
>
> O próximo múltiplo de 10 é 70: $70 - 68 =$ **2**

**2.** E se a soma for 80?

> [!resposta] Ver a resposta
>
> 80 já é múltiplo de 10: não falta nada. **0**

**3.** No CPF, a soma deu resto 4. Qual o dígito?

> [!resposta] Ver a resposta
>
> O resto não é 0 nem 1, então $11 - 4 =$ **7**
