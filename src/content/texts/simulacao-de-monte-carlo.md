> [!definicao]
>
> O **método de Monte Carlo** estima um valor repetindo um sorteio $N$ vezes e tirando a média dos resultados:

$$
E[g(X)] \approx \frac{1}{N}\sum_{i=1}^{N} g(x_i) \qquad \text{erro} \approx \frac{\sigma_g}{\sqrt{N}}
$$

> [!analogia] O baralho do doente
>
> Em 1946, o matemático Stanislaw Ulam, em repouso depois de uma doença, jogava paciência e quis saber a chance de ganhar. A conta era impossível. Aí pensou: “e se eu **jogar cem vezes** e contar?”. Era isso. Deram ao método o nome do cassino, e ele foi usado em segredo no projeto das bombas nucleares. Hoje calcula seguros, clima e a luz dos filmes de animação.

```figura
titulo: Contar pontos dentro do círculo
plano: -0.06 1.06 -0.06 1.06
altura: igual
eixos: nenhum
passo: Um quarto de círculo dentro do quadrado: a área é π/4.
retangulo neutro: 0 0 1 1
area verde: raiz(1-x^2) 0 1
passo: Jogue 40 pontos ao acaso. Caíram 31 dentro.
retangulo neutro: 0 0 1 1
area verde: raiz(1-x^2) 0 1
ponto ambar: 0.62 0.71
ponto ambar: 0.15 0.3
ponto ambar: 0.7 0.11
ponto ambar: 0.04 0.77
ponto neutro: 0.89 0.52
ponto ambar: 0.1 0.28
ponto ambar: 0.06 0.97
ponto ambar: 0.04 0.09
ponto ambar: 0.3 0.8
ponto ambar: 0.5 0.35
ponto neutro: 0.68 0.86
ponto ambar: 0.64 0.21
ponto ambar: 0.22 0.3
ponto ambar: 0.14 0.63
ponto ambar: 0.57 0.08
ponto ambar: 0.04 0.31
ponto neutro: 0.82 0.84
ponto ambar: 0.34 0.84
ponto ambar: 0.58 0.75
ponto ambar: 0.76 0.06
ponto neutro: 0.47 0.92
ponto ambar: 0.61 0.13
ponto ambar: 0.43 0.61
ponto neutro: 0.91 0.47
ponto ambar: 0.17 0.62
ponto ambar: 0.49 0.2
ponto ambar: 0.05 0.35
ponto ambar: 0.09 0.75
ponto ambar: 0.56 0.62
ponto ambar: 0.61 0.3
ponto ambar: 0.51 0.05
ponto neutro: 0.59 0.85
ponto neutro: 0.63 0.91
ponto neutro: 0.49 0.97
ponto ambar: 0.73 0.36
ponto ambar: 0.22 0.15
ponto ambar: 0.16 0.95
ponto ambar: 0.18 0.34
ponto ambar: 0.21 0.82
ponto neutro: 0.78 0.97
passo: 31/40 = 0,775. Vezes 4: π ≈ 3,1. Com mais pontos, melhora.
retangulo neutro: 0 0 1 1
area verde: raiz(1-x^2) 0 1
ponto ambar: 0.62 0.71
ponto ambar: 0.15 0.3
ponto ambar: 0.7 0.11
ponto ambar: 0.04 0.77
ponto neutro: 0.89 0.52
ponto ambar: 0.1 0.28
ponto ambar: 0.06 0.97
ponto ambar: 0.04 0.09
ponto ambar: 0.3 0.8
ponto ambar: 0.5 0.35
ponto neutro: 0.68 0.86
ponto ambar: 0.64 0.21
ponto ambar: 0.22 0.3
ponto ambar: 0.14 0.63
ponto ambar: 0.57 0.08
ponto ambar: 0.04 0.31
ponto neutro: 0.82 0.84
ponto ambar: 0.34 0.84
ponto ambar: 0.58 0.75
ponto ambar: 0.76 0.06
ponto neutro: 0.47 0.92
ponto ambar: 0.61 0.13
ponto ambar: 0.43 0.61
ponto neutro: 0.91 0.47
ponto ambar: 0.17 0.62
ponto ambar: 0.49 0.2
ponto ambar: 0.05 0.35
ponto ambar: 0.09 0.75
ponto ambar: 0.56 0.62
ponto ambar: 0.61 0.3
ponto ambar: 0.51 0.05
ponto neutro: 0.59 0.85
ponto neutro: 0.63 0.91
ponto neutro: 0.49 0.97
ponto ambar: 0.73 0.36
ponto ambar: 0.22 0.15
ponto ambar: 0.16 0.95
ponto ambar: 0.18 0.34
ponto ambar: 0.21 0.82
ponto neutro: 0.78 0.97
```

## A receita

### 1. Escreva o problema como uma média

chance é a média de uma indicadora: 1 se deu certo, 0 se não

### 2. Sorteie

gere os valores ao acaso, com a distribuição certa

### 3. Calcule e guarde

um resultado por sorteio

### 4. Tire a média e o erro

$\bar{g} \pm 1{,}96\frac{s}{\sqrt{N}}$

## Quanto erra?

Para estimar $\pi$ com dardos, cada ponto dá 4 ou 0, com desvio $1{,}64$:

| Pontos | Erro típico |
| --- | --- |
| 100 | 0,16 |
| 10 000 | 0,016 |
| 1 000 000 | 0,0016 |

Cem vezes mais trabalho para **uma casa decimal** a mais. Para $\pi$, é um método péssimo: há [séries](/conceitos/usos-das-series) que dão 15 casas em poucas parcelas.

## Então por que usar?

Porque o erro $\frac{1}{\sqrt{N}}$ **não depende da dimensão**. Uma integral em 1 variável, com 10 fatias por eixo, pede 10 contas. Em 20 variáveis, pediria $10^{20}$. O Monte Carlo com um milhão de sorteios nem percebe a diferença.

$$
\int_a^b f(x)\,dx \approx (b - a) \cdot \text{média de } f \text{ em pontos ao acaso}
$$

## Exemplo sem fórmula

**Um projeto tem 3 tarefas em sequência, cada uma com duração incerta, e uma revisão que se repete com 30% de chance. Qual o prazo que se cumpre em 90% das vezes?** Escrever a distribuição exata é um pesadelo. Sorteie 10 mil projetos, ponha as durações em ordem e pegue a de número 9000. É o percentil 90.

> [!atencao] Lixo entra, lixo sai
>
> A simulação responde sobre o **modelo**, e não sobre o mundo. Se as tarefas atrasam juntas e você sorteou como independentes, dez milhões de sorteios vão dar uma resposta muito precisa e errada.

> [!nao] Eventos raros dão trabalho
>
> Para estimar uma chance de 1 em um milhão, um milhão de sorteios dão, em média, **um** acerto. Existem truques, como a amostragem por importância: sortear mais onde interessa e corrigir com pesos.

> [!sim] Prova e simulação se ajudam
>
> Resolveu um problema de probabilidade no papel? Simule. Se os números não baterem, a conta está errada. Foi assim que muita gente se convenceu do [Monty Hall](/conceitos/problema-de-monty-hall).

## Treine

**1.** Em 2000 dardos, 1580 caíram no quarto de círculo. Estime $\pi$.

> [!resposta] Ver a resposta
>
> $4 \cdot 0{,}79 = 3{,}16$.

**2.** Com 10 mil sorteios o erro é 0,02. Quantos para 0,01?

> [!resposta] Ver a resposta
>
> 40 mil.

**3.** Como estimar a chance de haver aniversário repetido entre 23 pessoas?

> [!resposta] Ver a resposta
>
> Sorteie 23 dias muitas vezes, e conte a fração de vezes com repetição.
