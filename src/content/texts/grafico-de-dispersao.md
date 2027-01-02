> [!definicao]
>
> O **gráfico de dispersão** mostra pares $(x_i, y_i)$ como pontos no plano. Cada ponto é **um** indivíduo, com duas medidas.

> [!analogia] O baile
>
> Cada casal entra no salão e se posiciona: a altura de um diz quantos passos para a direita, e a do outro, quantos para a frente. Visto do lustre, o salão mostra um desenho. Se os casais formam uma faixa inclinada, altos dançam com altos. Se estão espalhados por todo canto, a altura não importou.

```figura
titulo: Quatro nuvens, quatro histórias
plano: -0.4 10.4 -0.4 7.4
altura: 270
eixos: nenhum
passo: Positiva e forte: quando uma sobe, a outra sobe.
segmento neutro: 0 0 10 0
segmento neutro: 0 0 0 7
ponto verde: 3.45 2.98
ponto verde: 1.16 1.80
ponto verde: 5.38 3.62
ponto verde: 0.84 0.93
ponto verde: 1.33 1.44
ponto verde: 4.36 3.24
ponto verde: 2.53 1.86
ponto verde: 6.21 4.76
ponto verde: 4.11 2.79
ponto verde: 3.14 2.68
ponto verde: 1.81 1.94
ponto verde: 7.93 5.46
ponto verde: 2.14 1.28
ponto verde: 6.69 4.13
ponto verde: 5.83 4.15
ponto verde: 6.86 5.34
ponto verde: 8.46 5.26
ponto verde: 7.14 4.44
ponto verde: 1.57 2.74
ponto verde: 4.95 3.21
ponto verde: 5.71 3.25
ponto verde: 9.10 6.11
passo: Negativa: quando uma sobe, a outra desce.
segmento neutro: 0 0 10 0
segmento neutro: 0 0 0 7
ponto lilas: 4.81 3.54
ponto lilas: 6.88 2.33
ponto lilas: 6.39 3.90
ponto lilas: 3.09 4.55
ponto lilas: 4.01 4.03
ponto lilas: 2.03 5.34
ponto lilas: 7.49 2.32
ponto lilas: 1.68 5.39
ponto lilas: 8.43 2.26
ponto lilas: 1.23 4.90
ponto lilas: 8.54 1.84
ponto lilas: 7.96 2.24
ponto lilas: 4.28 3.58
ponto lilas: 3.76 5.36
ponto lilas: 1.87 4.27
ponto lilas: 4.91 4.03
ponto lilas: 5.86 3.07
ponto lilas: 3.86 2.82
ponto lilas: 6.78 1.97
ponto lilas: 5.19 2.78
ponto lilas: 7.76 0.83
ponto lilas: 6.27 3.02
passo: Sem relação: saber uma não ajuda a adivinhar a outra.
segmento neutro: 0 0 10 0
segmento neutro: 0 0 0 7
ponto neutro: 1.07 0.90
ponto neutro: 2.40 1.47
ponto neutro: 3.59 0.82
ponto neutro: 0.50 1.41
ponto neutro: 1.42 2.68
ponto neutro: 0.73 5.75
ponto neutro: 6.09 1.39
ponto neutro: 2.80 2.58
ponto neutro: 8.23 6.46
ponto neutro: 4.74 3.40
ponto neutro: 3.62 2.09
ponto neutro: 8.04 1.47
ponto neutro: 5.31 1.38
ponto neutro: 5.44 0.66
ponto neutro: 5.31 6.37
ponto neutro: 8.36 4.68
ponto neutro: 2.02 5.13
ponto neutro: 5.35 5.17
ponto neutro: 2.56 3.61
ponto neutro: 0.75 2.18
ponto neutro: 2.86 4.66
ponto neutro: 9.20 3.18
passo: Curva: há relação forte, mas não é uma reta.
segmento neutro: 0 0 10 0
segmento neutro: 0 0 0 7
ponto ambar: 2.44 2.80
ponto ambar: 0.97 5.03
ponto ambar: 1.05 4.40
ponto ambar: 8.54 4.53
ponto ambar: 7.17 2.87
ponto ambar: 3.50 1.55
ponto ambar: 2.19 3.43
ponto ambar: 6.55 1.39
ponto ambar: 9.20 5.95
ponto ambar: 4.44 0.58
ponto ambar: 8.87 4.79
ponto ambar: 2.26 2.46
ponto ambar: 0.78 5.94
ponto ambar: 4.24 1.34
ponto ambar: 2.84 2.43
ponto ambar: 7.30 2.54
ponto ambar: 2.98 1.86
ponto ambar: 9.21 5.27
ponto ambar: 7.02 1.86
ponto ambar: 8.84 4.21
ponto ambar: 2.63 1.66
ponto ambar: 4.99 1.32
```

## As quatro perguntas

### 1. Direção

sobe ou desce?

### 2. Forma

reta, curva ou grupos separados?

### 3. Força

os pontos ficam colados no desenho ou soltos?

### 4. Exceções

há alguém longe de todos?

## Um exemplo para o módulo inteiro

Cinco alunos, horas de estudo e nota:

| Horas $x$ | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- |
| Nota $y$ | 3 | 5 | 4 | 8 | 10 |

```conta
Medir a subida sem desenhar
\bar{x} = \frac{1 + 2 + 3 + 4 + 5}{5} = 3 | a média das horas
\bar{y} = \frac{3 + 5 + 4 + 8 + 10}{5} = \frac{30}{5} = 6 | a média das notas
(1, 3) \ \text{ e } \ (2, 5) | abaixo nas duas: canto de baixo, à esquerda
(4, 8) \ \text{ e } \ (5, 10) | acima nas duas: canto de cima, à direita
4 \text{ de } 5 | pontos nos cantos que sobem, e nenhum nos que descem: direção positiva
```

A nuvem sobe, em forma parecida com reta, e é forte, com o aluno de 3 horas um pouco abaixo. Nos próximos tópicos, esses cinco pontos ganham uma [correlação](/conceitos/correlacao-de-pearson), uma [reta](/conceitos/reta-de-regressao) e uma [medida de qualidade](/conceitos/coeficiente-de-determinacao).

## Quem vai em qual eixo

No $x$, o que vem antes, o que você controla ou a causa suspeita (horas de estudo). No $y$, o que responde (nota). Se nenhuma das duas manda, tanto faz.

> [!atencao] Cada ponto precisa de um par
>
> Alturas de 30 alunos e pesos de **outros** 30 não formam dispersão. As duas medidas têm de ser do mesmo indivíduo.

> [!nao] Muitos pontos viram um borrão
>
> Com 100 mil pontos, tudo fica preto. Use pontos transparentes, sorteie uma parte ou pinte quadradinhos pela quantidade.

> [!sim] Tente o logaritmo
>
> Se tudo se amontoa em um canto (população e renda de cidades), use escala logarítmica nos dois eixos. Uma bagunça às vezes vira uma [reta](/conceitos/ajustar-outras-curvas).

```conta
O logaritmo endireita a nuvem
(1, 1) \quad (10, 100) \quad (100, 10\,000) | três cidades inventadas: os dois primeiros pontos ficam colados
\log_{10} 1 = 0 \quad \log_{10} 10 = 1 \quad \log_{10} 100 = 2 | logaritmo dos $x$
\log_{10} 100 = 2 \qquad \log_{10} 10\,000 = 4 | logaritmo dos $y$ (o primeiro é 0)
(0, 0) \quad (1, 2) \quad (2, 4) | os novos pontos: uma reta, subindo 2 a cada passo
```

## Treine

Que direção você espera?

**1.** Idade do carro e preço.

> [!resposta] Ver a resposta
>
> **Negativa.** Um carro de 2 anos por R\$ 80 mil e um de 10 anos por R\$ 30 mil:
>
> $$
> \frac{30 - 80}{10 - 2} = -6{,}25
> $$
>
> O preço cai, uns R\$ 6 mil por ano.

**2.** Tamanho do sapato e nota em história, entre adultos.

> [!resposta] Ver a resposta
>
> Nenhuma.

**3.** Temperatura e consumo de energia, em uma cidade com ar-condicionado no verão e aquecedor no inverno.

> [!resposta] Ver a resposta
>
> Curva em U: alta nas duas pontas.
