> [!definicao]
>
> Cada **gráfico** responde a um tipo de pergunta. Escolha pela pergunta e pelo [tipo da variável](/conceitos/tipos-de-variaveis-estatisticas), e não pela aparência.

> [!analogia] A placa de trânsito
>
> A 100 km/h, você tem um segundo para ler. Uma placa boa tem **uma** ideia, letras grandes e nenhum enfeite. Um gráfico é uma placa. Se precisa de um parágrafo de explicação, está na placa errada.

```figura
titulo: Os mesmos números, quatro perguntas
plano: -0.6 10.6 -0.8 7.4
altura: 270
eixos: nenhum
passo: Barras: qual é maior?
segmento neutro: 0 0 10 0
retangulo verde: 1 0 1.4 5 | A @ 1.7 -0.5
retangulo verde: 3.2 0 1.4 6.2 | B @ 3.9 -0.5
retangulo verde: 5.4 0 1.4 3.1 | C @ 6.1 -0.5
retangulo verde: 7.6 0 1.4 4.2 | D @ 8.3 -0.5
passo: Linha: como mudou com o tempo?
segmento neutro: 0 0 10 0
segmento lilas: 0.6 1.5 2.4 2.4
segmento lilas: 2.4 2.4 4.2 2.1
segmento lilas: 4.2 2.1 6 4
segmento lilas: 6 4 7.8 4.6
segmento lilas: 7.8 4.6 9.6 6.3
ponto lilas: 0.6 1.5
ponto lilas: 2.4 2.4
ponto lilas: 4.2 2.1
ponto lilas: 6 4
ponto lilas: 7.8 4.6
ponto lilas: 9.6 6.3
passo: Histograma: que forma têm os dados?
segmento neutro: 0 0 10 0
retangulo ambar: 1 0 1.3 1
retangulo ambar: 2.3 0 1.3 3.4
retangulo ambar: 3.6 0 1.3 6
retangulo ambar: 4.9 0 1.3 4.4
retangulo ambar: 6.2 0 1.3 2
retangulo ambar: 7.5 0 1.3 0.8
passo: Dispersão: uma acompanha a outra?
segmento neutro: 0 0 10 0
segmento neutro: 0 0 0 7
ponto verde: 1 1.4
ponto verde: 2 1.1
ponto verde: 2.6 2.7
ponto verde: 3.9 2.6
ponto verde: 4.8 4
ponto verde: 5.7 3.3
ponto verde: 6.6 5.1
ponto verde: 7.9 4.8
ponto verde: 8.8 6.2
```

## A tabela

| Pergunta | Gráfico |
| --- | --- |
| qual categoria é maior? | barras |
| como mudou no tempo? | linha |
| qual a forma? | [histograma](/conceitos/histograma) |
| os grupos diferem? | [boxplot](/conceitos/boxplot) |
| uma acompanha a outra? | [dispersão](/conceitos/grafico-de-dispersao) |
| que parte do todo? | barras empilhadas |
| três medidas juntas? | dispersão com cor ou tamanho |
| só dois ou três números? | **nenhum**: escreva |

## O olho tem preferências

Do que se lê melhor para o que se lê pior:

### 1. Posição em uma régua comum

pontos, barras

### 2. Comprimento

barras empilhadas

### 3. Ângulo

pizza

### 4. Área

bolhas

### 5. Cor

mapas de calor

Quanto mais importante o número, mais **alto** na lista ele deve estar.

## E a pizza?

Serve para **duas ou três** fatias bem diferentes, somando 100%. Com oito fatias, ninguém sabe se a verde é maior que a azul. Em barras, dá para ver na hora.

```conta
Por que a pizza perde: 11% contra 13%
0,11 \cdot 360^\circ \approx 39,6^\circ | o ângulo da fatia A
0,13 \cdot 360^\circ \approx 46,8^\circ | o da fatia B: 7 graus a mais, viradas para lados diferentes
\frac{13}{11} \approx 1,18 | em barras, B fica 18% mais comprida, lado a lado com A
```

## Pequenos cuidados que mudam tudo

- **Ordene** as barras por tamanho, e não por ordem alfabética (a não ser que haja uma ordem natural, como meses).
- Nomes compridos? Barras **deitadas**.
- Escreva o nome ao lado da linha em vez de usar uma legenda distante.
- Destaque **uma** cor, e deixe o resto cinza.
- Título com a conclusão: “Vendas dobraram em maio” diz mais que “Vendas por mês”.
- Não dependa só de verde e vermelho: 1 em cada 12 homens não distingue bem.

> [!atencao] Linha entre categorias
>
> Ligar “São Paulo”, “Bahia” e “Acre” com uma linha sugere uma passagem de um para o outro. Não há meio do caminho entre dois estados. Linha é para o que tem **ordem e continuidade**, como o tempo.

> [!sim] Faça o gráfico antes da conta
>
> Quatro conjuntos de dados inventados por Anscombe, em 1973, têm a mesma média, a mesma variância e a mesma correlação. No gráfico, um é uma nuvem, outro é uma parábola, outro é uma reta com um ponto fora. Os resumos não contam. O olho vê na hora.

```conta
Anscombe: mesmos resumos, desenhos diferentes
10, 8, 13, 9, 11, 14, 6, 4, 12, 7, 5 | o $x$ dos três primeiros conjuntos: média $\frac{99}{11} = 9$
\bar{y} = \frac{82,5}{11} = 7,5 | a média do $y$, em todos os quatro
\hat{y} = 3 + 0,5x | a reta que o computador devolve, sempre a mesma
x = 10:\quad 3 + 5 = 8 | a previsão é igual, mesmo onde não há reta nenhuma
```

## Treine

Que gráfico?

**1.** Temperatura de cada dia do mês.

> [!resposta] Ver a resposta
>
> Os dias têm ordem e continuidade: há um caminho entre um e o seguinte.
>
> **Linha.**

**2.** Altura e peso de 200 pessoas.

> [!resposta] Ver a resposta
>
> São duas medidas de cada pessoa, e a pergunta é se uma acompanha a outra.
>
> **Dispersão**, com 200 pontos.

**3.** Salários em cinco departamentos.

> [!resposta] Ver a resposta
>
> É comparar a forma de cinco grupos, e salários têm cauda.
>
> **Boxplots lado a lado.**
