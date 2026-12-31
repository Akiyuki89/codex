> [!definicao]
>
> A **distância de Hamming** entre duas palavras de mesmo tamanho é o número de **posições em que diferem**. A **distância mínima** $d$ de um código é a menor distância entre duas palavras **válidas** diferentes.

> [!analogia] Nomes de filhos
>
> Quem chamou os filhos de Ana, Rui e Eduardo não se confunde nem gritando de longe. Quem tem Ana, Ani e Ane sofre: uma letra mal ouvida vira **outra** filha. Nomes bem diferentes aguentam barulho.

```figura
titulo: As oito palavras de 3 bits
plano: -0.75 5.15 -0.75 4.95
altura: igual
eixos: nenhum
passo: Vizinhas diferem em uma letra. A distância é contar arestas.
segmento neutro: 0.46 0 2.54 0
segmento neutro: 0 0.46 0 2.54
segmento neutro: 3 0.46 3 2.54
segmento neutro: 0.46 3 2.54 3
segmento neutro: 1.86 1.2 3.94 1.2
segmento neutro: 1.4 1.66 1.4 3.74
segmento neutro: 4.4 1.66 4.4 3.74
segmento neutro: 1.86 4.2 3.94 4.2
segmento neutro: 0.35 0.3 1.05 0.9
segmento neutro: 3.35 0.3 4.05 0.9
segmento neutro: 0.35 3.3 1.05 3.9
segmento neutro: 3.35 3.3 4.05 3.9
disco neutro: 0 0 0.46 | 000
disco neutro: 3 0 0.46 | 100
disco neutro: 0 3 0.46 | 010
disco neutro: 3 3 0.46 | 110
disco neutro: 1.4 1.2 0.46 | 001
disco neutro: 4.4 1.2 0.46 | 101
disco neutro: 1.4 4.2 0.46 | 011
disco neutro: 4.4 4.2 0.46 | 111
passo: Só valem 000 e 111. Estão a 3 passos.
segmento neutro: 0.46 0 2.54 0
segmento neutro: 0 0.46 0 2.54
segmento neutro: 3 0.46 3 2.54
segmento neutro: 0.46 3 2.54 3
segmento neutro: 1.86 1.2 3.94 1.2
segmento neutro: 1.4 1.66 1.4 3.74
segmento neutro: 4.4 1.66 4.4 3.74
segmento neutro: 1.86 4.2 3.94 4.2
segmento neutro: 0.35 0.3 1.05 0.9
segmento neutro: 3.35 0.3 4.05 0.9
segmento neutro: 0.35 3.3 1.05 3.9
segmento neutro: 3.35 3.3 4.05 3.9
disco verde: 0 0 0.46 | 000
disco neutro: 3 0 0.46 | 100
disco neutro: 0 3 0.46 | 010
disco neutro: 3 3 0.46 | 110
disco neutro: 1.4 1.2 0.46 | 001
disco neutro: 4.4 1.2 0.46 | 101
disco neutro: 1.4 4.2 0.46 | 011
disco ambar: 4.4 4.2 0.46 | 111
passo: Cada palavra errada está mais perto de uma das duas.
segmento neutro: 0.46 0 2.54 0
segmento neutro: 0 0.46 0 2.54
segmento neutro: 3 0.46 3 2.54
segmento neutro: 0.46 3 2.54 3
segmento neutro: 1.86 1.2 3.94 1.2
segmento neutro: 1.4 1.66 1.4 3.74
segmento neutro: 4.4 1.66 4.4 3.74
segmento neutro: 1.86 4.2 3.94 4.2
segmento neutro: 0.35 0.3 1.05 0.9
segmento neutro: 3.35 0.3 4.05 0.9
segmento neutro: 0.35 3.3 1.05 3.9
segmento neutro: 3.35 3.3 4.05 3.9
disco verde: 0 0 0.46 | 000
disco verde: 3 0 0.46 | 100
disco verde: 0 3 0.46 | 010
disco ambar: 3 3 0.46 | 110
disco verde: 1.4 1.2 0.46 | 001
disco ambar: 4.4 1.2 0.46 | 101
disco ambar: 1.4 4.2 0.46 | 011
disco ambar: 4.4 4.2 0.46 | 111
```

## Contar

10**1**10**0**1 e 10**0**10**1**1 diferem em **2** posições. Com zeros e uns, faça o [ou exclusivo](/conceitos/portas-logicas) e conte os 1.

É uma distância de verdade: $d(x, x) = 0$, ida é igual à volta, e atalho não aumenta:

$$
d(x, z) \le d(x, y) + d(y, z)
$$

## O que um código aguenta

| Distância mínima $d$ | Detecta | Corrige |
| --- | --- | --- |
| 1 | 0 | 0 |
| 2 | 1 | 0 |
| 3 | 2 | 1 |
| 5 | 4 | 2 |
| 7 | 6 | 3 |

**Detectar:** com até $d - 1$ erros, uma palavra válida não consegue virar **outra** válida.

**Corrigir:** com até $t$ erros, em que $2t < d$, a palavra recebida ainda está mais perto da **original** do que de qualquer outra. Escolha a mais próxima:

$$
t = \left\lfloor \frac{d - 1}{2} \right\rfloor
$$

## Repetir três vezes

Envie 000 no lugar de 0, e 111 no lugar de 1. Distância 3: corrige 1 erro. Chegou 101? Foi 111. Mas gasta o **triplo**.

O [código de Hamming](/conceitos/codigo-de-hamming) tem a mesma distância 3 e protege 4 bits com só **3** a mais.

## O limite de Hamming

Em volta de cada palavra válida, ponha uma **bola** com todas as que têm até $t$ erros. As bolas não podem se tocar. Com $n$ bits, corrigindo 1 erro, cada bola tem $n + 1$ palavras:

$$
\text{palavras válidas} \le \frac{2^n}{n + 1}
$$

Com $n = 7$: $\frac{128}{8} = 16$. E o código de Hamming tem **exatamente** 16. As bolas preenchem tudo, sem sobra: é um código **perfeito**.

> [!atencao] Corrigir errado
>
> Um código que corrige 1 erro, diante de **2** erros, “conserta” para a palavra errada, todo confiante. Escolha entre corrigir pouco e detectar muito.

> [!sim] No mundo
>
> QR Code meio rasgado, disco riscado, foto vinda de uma sonda: todos usam palavras bem afastadas. E a biologia compara trechos de DNA contando letras diferentes.

## Treine

**1.** Qual a distância entre CASA e CAMA?

> [!resposta] Ver a resposta
>
> **1**

**2.** Um código tem distância mínima 6. Quantos erros detecta e quantos corrige?

> [!resposta] Ver a resposta
>
> Detecta **5**, corrige **2**.

**3.** Dá para ter um código de 5 bits com 8 palavras que corrija 1 erro?

> [!resposta] Ver a resposta
>
> $\frac{32}{6} = 5{,}3$: no máximo 5. **Não**.
