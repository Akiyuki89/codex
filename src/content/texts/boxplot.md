> [!definicao]
>
> O **boxplot** desenha cinco números: mínimo, $Q_1$, mediana, $Q_3$ e máximo. Os valores além de $1{,}5\,\text{IQR}$ da caixa são marcados como pontos soltos.

> [!analogia] O ônibus visto de cima
>
> A caixa é onde está a **metade do meio** dos passageiros, a turma apertada no centro. A linha é a pessoa do meio. Os bigodes vão até o primeiro e o último sentados. E o ponto solto é aquele que ficou para trás correndo na calçada.

```figura
titulo: Montando a caixa
plano: 3 35 -0.6 5
altura: 250
eixos: x
marcas: 5 0
passo: Os onze dados, em ordem.
ponto neutro: 7 0.6
ponto neutro: 8 0.6
ponto neutro: 9 0.6
ponto neutro: 10 0.6
ponto neutro: 11 0.6
ponto neutro: 12 0.6
ponto neutro: 14 0.6
ponto neutro: 15 0.6
ponto neutro: 16 0.6
ponto neutro: 18 0.6
ponto neutro: 32 0.6
passo: Caixa do Q1 = 9 ao Q3 = 16. A linha é a mediana, 12.
ponto neutro: 7 0.6
ponto neutro: 8 0.6
ponto neutro: 9 0.6
ponto neutro: 10 0.6
ponto neutro: 11 0.6
ponto neutro: 12 0.6
ponto neutro: 14 0.6
ponto neutro: 15 0.6
ponto neutro: 16 0.6
ponto neutro: 18 0.6
ponto neutro: 32 0.6
retangulo verde: 9 1.6 7 1.6
segmento lilas: 12 1.6 12 3.2 | 12 @ 12 3.7
passo: Bigodes até o último dado dentro das cercas. O 32 fica solto.
ponto neutro: 7 0.6
ponto neutro: 8 0.6
ponto neutro: 9 0.6
ponto neutro: 10 0.6
ponto neutro: 11 0.6
ponto neutro: 12 0.6
ponto neutro: 14 0.6
ponto neutro: 15 0.6
ponto neutro: 16 0.6
ponto neutro: 18 0.6
ponto neutro: 32 0.6
retangulo verde: 9 1.6 7 1.6
segmento lilas: 12 1.6 12 3.2 | 12 @ 12 3.7
segmento verde: 7 2.4 9 2.4
segmento verde: 16 2.4 18 2.4
segmento verde: 7 2 7 2.8
segmento verde: 18 2 18 2.8
ponto erro: 32 2.4 | atípico @ 31 3.3
```

## Passo a passo

**Entregas: 7, 8, 9, 10, 11, 12, 14, 15, 16, 18, 32.**

### 1. Cinco números

$7, 9, 12, 16, 32$

### 2. Cercas

$9 - 10{,}5 = -1{,}5$ e $16 + 10{,}5 = 26{,}5$

### 3. Bigode de baixo

até o menor dado dentro: 7

### 4. Bigode de cima

até o maior dado dentro: **18**, e não 26,5

### 5. Pontos soltos

32

> [!atencao] O bigode para em um dado
>
> Ele não vai até a cerca. Vai até o último valor **real** antes dela. A cerca nem aparece no desenho.

## Como ler

- **Caixa curta:** a metade central é parecida entre si.
- **Mediana fora do meio da caixa:** dados tortos.
- **Bigode de cima comprido:** cauda para a direita.
- Cada pedaço (bigode, meia caixa, meia caixa, bigode) tem uns **25%** dos dados. Pedaço comprido não tem mais dados: tem dados mais **espalhados**.

## Onde ele brilha: comparar

Doze histogramas lado a lado são uma confusão. Doze caixas, uma por mês, contam a história em um olhar.

```figura
titulo: Tempo de espera em três postos
plano: -4 64 -0.4 7
altura: 260
eixos: x
marcas: 10 0
retangulo verde: 12 5 10 1.1
segmento verde: 16 5 16 6.1
segmento verde: 5 5.55 12 5.55
segmento verde: 22 5.55 34 5.55
texto verde: 50 5.55 | posto A
retangulo lilas: 14 3 18 1.1
segmento lilas: 20 3 20 4.1
segmento lilas: 6 3.55 14 3.55
segmento lilas: 32 3.55 56 3.55
texto lilas: 50 4.3 | posto B
retangulo ambar: 24 1 6 1.1
segmento ambar: 27 1 27 2.1
segmento ambar: 18 1.55 24 1.55
segmento ambar: 30 1.55 36 1.55
texto ambar: 50 1.55 | posto C
```

O A é o mais rápido. O C é mais lento e **previsível**. O B tem mediana boa, mas quem dá azar espera quase uma hora.

> [!nao] O que a caixa esconde
>
> Dados com **dois picos** e dados uniformes podem ter a mesma caixa. E ela não mostra quantos dados há: 5 e 5 mil parecem iguais. Desenhar os pontos por cima resolve os dois problemas.

## Treine

**1.** Cinco números de 3, 5, 6, 8, 9, 11, 15?

> [!resposta] Ver a resposta
>
> $3, 5, 8, 11, 15$.

**2.** Nesse caso, há atípicos?

> [!resposta] Ver a resposta
>
> IQR 6: cercas em $-4$ e 20. Não há.

**3.** Duas caixas não se sobrepõem nem um pouco. O que sugere?

> [!resposta] Ver a resposta
>
> Grupos bem diferentes. Um [teste](/conceitos/comparar-duas-medias) confirma.
