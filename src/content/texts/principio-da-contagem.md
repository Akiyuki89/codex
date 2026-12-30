> [!definicao]
>
> **Princípio fundamental da contagem:** se uma escolha tem etapas, com $a$ opções na primeira, $b$ na segunda e $c$ na terceira, o total de jeitos é o **produto**.

$$
\text{total} = a \cdot b \cdot c
$$

> [!analogia] A mala de viagem
>
> Você levou 3 camisas e 2 calças. Vista a camisa 1: dá para usar com qualquer das 2 calças. A camisa 2, também. A camisa 3, também. São 2 looks **para cada** camisa: $3 \times 2 = 6$. As palavras “para cada” são o sinal de multiplicar.

```figura
titulo: A árvore de possibilidades
plano: -0.4 7.6 -0.4 6.4
altura: 290
eixos: nenhum
passo: Primeira etapa: 3 camisas, 3 galhos.
segmento verde: 0.4 3 3 5
segmento verde: 0.4 3 3 3
segmento verde: 0.4 3 3 1
ponto verde: 3 5 | camisa 1 @ 2.9 5.6
ponto verde: 3 3 | camisa 2 @ 2.9 3.6
ponto verde: 3 1 | camisa 3 @ 2.9 1.6
ponto neutro: 0.4 3
passo: De cada camisa saem 2 galhos, um por calça.
segmento verde: 0.4 3 3 5
segmento verde: 0.4 3 3 3
segmento verde: 0.4 3 3 1
segmento lilas: 3 5 6 5.5
segmento lilas: 3 5 6 4.5
segmento lilas: 3 3 6 3.5
segmento lilas: 3 3 6 2.5
segmento lilas: 3 1 6 1.5
segmento lilas: 3 1 6 0.5
ponto neutro: 0.4 3
ponto verde: 3 5
ponto verde: 3 3
ponto verde: 3 1
passo: Conte as pontas: 3 × 2 = 6 looks.
segmento neutro: 0.4 3 3 5
segmento neutro: 0.4 3 3 3
segmento neutro: 0.4 3 3 1
segmento neutro: 3 5 6 5.5
segmento neutro: 3 5 6 4.5
segmento neutro: 3 3 6 3.5
segmento neutro: 3 3 6 2.5
segmento neutro: 3 1 6 1.5
segmento neutro: 3 1 6 0.5
ponto ambar: 6 5.5 | 1 @ 6.6 5.5
ponto ambar: 6 4.5 | 2 @ 6.6 4.5
ponto ambar: 6 3.5 | 3 @ 6.6 3.5
ponto ambar: 6 2.5 | 4 @ 6.6 2.5
ponto ambar: 6 1.5 | 5 @ 6.6 1.5
ponto ambar: 6 0.5 | 6 @ 6.6 0.5
```

## O método dos risquinhos

Desenhe um risco para cada etapa e escreva em cima quantas opções ela tem.

**Quantas senhas de 4 números existem?**

$$
\underline{10} \cdot \underline{10} \cdot \underline{10} \cdot \underline{10} = 10\,000
$$

**E se não puder repetir número?** Na segunda casa, um dos dez já foi gasto:

$$
\underline{10} \cdot \underline{9} \cdot \underline{8} \cdot \underline{7} = 5\,040
$$

## Exemplo: placas de carro

A placa do Mercosul no Brasil tem o formato LLL N L NN: 4 letras e 3 números.

### 1. As letras

$26 \cdot 26 \cdot 26 \cdot 26 = 456\,976$

### 2. Os números

$10 \cdot 10 \cdot 10 = 1\,000$

### 3. Multiplique

$456\,976\,000$ placas

## Comece por quem manda

**Quantos números pares de 3 algarismos diferentes dá para formar com 1, 2, 3, 4 e 5?**

Quem tem exigência é o **último** algarismo: precisa ser 2 ou 4. Resolva-o primeiro.

### 1. Último

2 opções

### 2. Primeiro

sobraram 4

### 3. Do meio

sobraram 3

### 4. Total

$4 \cdot 3 \cdot 2 = 24$

> [!atencao] O zero na frente
>
> $035$ não é um número de 3 algarismos. Se o zero estiver entre as opções, a primeira casa tem uma a menos. Já em **senha**, o zero na frente vale.

> [!nao] Quando não multiplicar
>
> A regra exige que o **número** de opções de uma etapa não dependa do que foi escolhido antes. Se depender (por exemplo, a calça 2 só existe para a camisa 1), separe em casos e [some](/conceitos/somar-ou-multiplicar).

## Treine

**1.** Um cardápio tem 3 entradas, 5 pratos e 2 sobremesas. Quantas refeições completas?

> [!resposta] Ver a resposta
>
> $3 \cdot 5 \cdot 2 = 30$.

**2.** Uma prova tem 10 questões de verdadeiro ou falso. Quantos gabaritos?

> [!resposta] Ver a resposta
>
> $2^{10} = 1\,024$.

**3.** Números de 3 algarismos **diferentes**, usando de 0 a 9.

> [!resposta] Ver a resposta
>
> Primeira casa sem o zero: $9 \cdot 9 \cdot 8 = 648$.
