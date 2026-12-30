> [!definicao]
>
> Um **processo de Poisson** com taxa $\lambda$ é uma sequência de eventos no tempo em que: os intervalos separados são **independentes**, a taxa é **constante** e nunca há dois ao mesmo tempo. O número de eventos em um tempo $t$ é

$$
N(t) \sim \text{Poisson}(\lambda t)
$$

> [!analogia] Gotas na calçada
>
> A chuva começa fraca. As gotas caem na calçada sem combinar. Em alguns quadrados caem três, em outros, nenhuma. Elas parecem se **amontoar**, mas ninguém mandou: acaso de verdade tem grupos e buracos. Se as gotas caíssem todas à mesma distância, aí sim haveria algo estranho.

```figura
titulo: A mesma linha, três perguntas
plano: -0.4 12.4 -1.4 3.4
altura: 250
eixos: nenhum
passo: Chegadas ao acaso, em média uma por minuto.
seta neutro: 0 0 12.2 0
ponto verde: 0.4 0
ponto verde: 1.9 0
ponto verde: 3.7 0
ponto verde: 4.3 0
ponto verde: 4.9 0
ponto verde: 5.4 0
ponto verde: 6.7 0
ponto verde: 7.5 0
ponto verde: 8.3 0
ponto verde: 8.9 0
ponto verde: 11.6 0
passo: Contar em 4 minutos: 3, 5 e 3. É Poisson com média 4.
seta neutro: 0 0 12.2 0
ponto verde: 0.4 0
ponto verde: 1.9 0
ponto verde: 3.7 0
ponto verde: 4.3 0
ponto verde: 4.9 0
ponto verde: 5.4 0
ponto verde: 6.7 0
ponto verde: 7.5 0
ponto verde: 8.3 0
ponto verde: 8.9 0
ponto verde: 11.6 0
tracejado lilas: 4 -0.8 4 1.8
tracejado lilas: 8 -0.8 8 1.8
texto lilas: 2 2.4 | 3
texto lilas: 6 2.4 | 5
texto lilas: 10 2.4 | 3
passo: Medir o vão entre duas chegadas: é exponencial com média 1.
seta neutro: 0 0 12.2 0
ponto verde: 0.4 0
ponto verde: 1.9 0
ponto verde: 3.7 0
ponto verde: 4.3 0
ponto verde: 4.9 0
ponto verde: 5.4 0
ponto verde: 6.7 0
ponto verde: 7.5 0
ponto verde: 8.3 0
ponto verde: 8.9 0
ponto verde: 11.6 0
segmento ambar: 0.4 1.4 1.9 1.4
segmento lilas: 1.9 1.4 3.7 1.4
segmento ambar: 8.9 1.4 11.6 1.4
texto ambar: 6 2.4 | vãos curtos e compridos
```

## As três distribuições de um processo só

| Pergunta | Distribuição |
| --- | --- |
| quantos em um tempo $t$? | [Poisson](/conceitos/distribuicao-de-poisson)$(\lambda t)$ |
| quanto até o próximo? | [exponencial](/conceitos/distribuicao-exponencial)$(\lambda)$ |
| quanto até o $k$-ésimo? | [gama](/conceitos/distribuicao-gama)$(k, \lambda)$ |

E mais uma, bonita: sabendo que houve **um** evento em uma hora, o instante dele é **uniforme** nessa hora.

## Passo a passo

**Um servidor recebe 3 pedidos por segundo.**

### 1. Nenhum em meio segundo

$\lambda t = 1{,}5$: $e^{-1,5} \approx 22{,}3\%$

### 2. Mais de 5 em um segundo

Poisson(3): $1 - P(X \le 5) \approx 8{,}4\%$

### 3. O próximo em menos de 0,1 s

$1 - e^{-0,3} \approx 25{,}9\%$

O passo 2 explica por que servidor dimensionado pela **média** cai: mesmo com chegadas perfeitamente comportadas, um em cada 12 segundos passa de 5 pedidos.

## Juntar e separar

**Juntar:** carros chegam a 4 por minuto, motos, a 2. Os veículos chegam a **6** por minuto, em um novo processo de Poisson. A chance de o próximo ser moto é $\frac{2}{6}$.

**Separar:** de cada pedido, 10% são compras, sorteadas independentes. As compras são um processo com taxa $0{,}1\lambda$, e o mais surpreendente: compras e não compras são **independentes** entre si.

> [!atencao] Acaso não é espalhado por igual
>
> Três acidentes na mesma semana, depois de meses sem nenhum: “está acontecendo alguma coisa!”. Pode ser só Poisson. Antes de procurar a causa, calcule a chance de o grupo aparecer sozinho.

> [!nao] Quando não é Poisson
>
> Ligações para a polícia às 3h e às 18h: a taxa muda (dá para usar $\lambda(t)$ variável). Passageiros que descem do mesmo trem: chegam em bando. Um terremoto gera outros: não há independência.

## Treine

**1.** 10 chamadas por hora. Chance de nenhuma em 15 minutos?

> [!resposta] Ver a resposta
>
> $e^{-2,5} \approx 8{,}2\%$.

**2.** Processos com taxas 5 e 3 juntos: tempo médio até o próximo evento?

> [!resposta] Ver a resposta
>
> $\frac{1}{8}$ da unidade de tempo.

**3.** Dos 60 visitantes por hora, 5% compram. Distribuição das compras em 2 horas?

> [!resposta] Ver a resposta
>
> Poisson com média 6.
