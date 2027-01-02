> [!definicao]
>
> O **percentil** $p$ é o valor que tem $p\%$ dos dados abaixo dele. Os **quartis** cortam os dados em quatro partes iguais: $Q_1$ (25%), $Q_2$ (50%, a [mediana](/conceitos/mediana)) e $Q_3$ (75%).

$$
\text{IQR} = Q_3 - Q_1
$$

> [!analogia] A curva do pediatra
>
> “Seu filho está no percentil 80 de altura.” Quer dizer: em uma fila de 100 crianças da mesma idade, ele é mais alto que **80**. Não é nota, não é porcentagem de altura. É **posição na fila**. E o percentil 30 não é problema: é só outro lugar na fila.

```figura
titulo: Quatro partes com a mesma quantidade
plano: -0.6 20.6 -0.016 0.165
altura: 260
eixos: x
marcas: 5 0
controle: s 0.3 0.8 0.5 0.1
leitura: Q1 = {7*exp(-0.6745*s)}, mediana 7, Q3 = {7*exp(0.6745*s)}
area verde: 0.3989/(x*s)*exp(-(ln(x/7)/s)^2/2) 7*exp(-0.6745*s) 7*exp(0.6745*s)
curva neutro: 0.3989/(x*s)*exp(-(ln(x/7)/s)^2/2) 0.05 20.6
segmento lilas: 7 0 7 0.3989/(7*s)
texto verde: 14 0.14 | a metade do meio
```

As partes têm a mesma **quantidade** de dados, e não a mesma largura. Em dados tortos, a última é bem mais comprida.

## Passo a passo

**Idades: 18, 20, 21, 23, 25, 28, 30, 34, 41, 52, 60.**

### 1. Ordene e ache a mediana

11 dados: o 6º, $Q_2 = 28$

### 2. A metade de baixo

18, 20, **21**, 23, 25: $Q_1 = 21$

### 3. A metade de cima

30, 34, **41**, 52, 60: $Q_3 = 41$

### 4. IQR

$41 - 21 = 20$ anos

```conta
As posições, com 11 dados
\frac{11 + 1}{2} = 6 | a posição da mediana: o sexto, 28
6 - 1 = 5 | sobram 5 dados abaixo dela e 5 acima
\frac{5 + 1}{2} = 3 | a mediana de cada metade é a terceira: 21 e 41
\text{IQR} = 41 - 21 = 20 | o tamanho da metade central
```

> [!atencao] Programas podem discordar
>
> Existem pelo menos **nove** regras para o quartil. Uma planilha pode dar 22 e 37,5 para os mesmos dados. Todas valem. Com muitos dados, a diferença some.

## Achar um percentil qualquer

Para o percentil $p$ em $n$ dados ordenados, uma regra simples: a posição é $\frac{p}{100} \cdot n$, arredondada para **cima**.

**P90 de 50 tempos de espera:** posição $45$. Pegue o 45º menor.

```conta
Percentis nos 11 dados do exemplo
P_{90}:\quad \frac{90}{100} \cdot 11 = 9,9 \to 10 | arredonde para cima: o décimo, 52
P_{40}:\quad \frac{40}{100} \cdot 11 = 4,4 \to 5 | o quinto, 25
\frac{9}{11} \approx 82\% \qquad \frac{10}{11} \approx 91\% | até o nono não chega a 90%; até o décimo, chega
```

## Por que o IQR é útil

Ele ignora os 25% de cada ponta. Troque o 60 por 600: a amplitude vai de 42 para 582, o desvio dispara, e o IQR continua **20**.

Em um sino, $\text{IQR} \approx 1{,}35\,\sigma$.

```conta
De onde vem o $1,35$
P(Z \le z) = 0,75 \Rightarrow z = 0,6745 | na tabela da normal, ao contrário
Q_3 = \mu + 0,6745\,\sigma \qquad Q_1 = \mu - 0,6745\,\sigma | o sino é simétrico
Q_3 - Q_1 = 2 \cdot 0,6745\,\sigma \approx 1,35\,\sigma | o $\mu$ cancela
```

## Percentis altos: quem sofre

Um site responde com mediana de 80 ms. Parece ótimo. Mas o **P99** é 4 segundos: 1 em cada 100 pedidos trava. Se uma página faz 50 pedidos, a chance de pegar pelo menos um desses é

$$
1 - 0{,}99^{50} \approx 39{,}5\%
$$

```conta
Por que 50 pedidos pioram tudo
0,99 | a chance de um pedido ser rápido
0,99^{50} \approx 0,605 | os 50 rápidos, se forem independentes: multiplique
1 - 0,605 = 0,395 | pelo menos um lento: 39,5% das páginas
```

Por isso se acompanham os [percentis de latência](/conceitos/percentis-de-latencia), e não a média.

> [!nao] Não faça média de percentis
>
> O P95 do dia **não** é a média dos P95 de cada hora. É preciso juntar os dados e calcular de novo.

> [!sim] Percentil e escore z
>
> Em dados normais, um vira o outro pela [tabela](/conceitos/tabela-da-normal): $z = 1$ é o percentil 84, $z = 2$ é o 97,7.

## Treine

**1.** Quartis de 2, 4, 6, 8, 10, 12, 14?

> [!resposta] Ver a resposta
>
> São 7: a mediana é o quarto, $Q_2 = 8$.
>
> Metade de baixo: 2, **4**, 6. Metade de cima: 10, **12**, 14.
>
> $Q_1 = 4$ e $Q_3 = 12$.

**2.** Você acertou 60% da prova e ficou no percentil 90. Foi bem?

> [!resposta] Ver a resposta
>
> Muito: superou 90% das pessoas em uma prova difícil.

**3.** $Q_1 = 10$, $Q_2 = 12$, $Q_3 = 25$. Os dados são simétricos?

> [!resposta] Ver a resposta
>
> Não. Compare as duas metades da caixa:
>
> $12 - 10 = 2$ e $25 - 12 = 13$.
>
> A parte de cima é bem mais esticada.
