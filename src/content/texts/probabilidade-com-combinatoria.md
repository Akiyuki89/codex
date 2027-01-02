> [!definicao]
>
> Em sorteios de grupos, a probabilidade é uma divisão de duas contagens:

$$
P = \frac{\text{grupos favoráveis}}{\text{grupos possíveis}}
$$

> [!analogia] O time do recreio
>
> Há 10 crianças, e 4 jogam muito bem. O professor sorteia 3. Para saber a chance de virem 3 craques, conte os trios só de craques e divida pelos trios possíveis. Não importa quem foi chamado primeiro: importa o **trio**.

```figura
titulo: Trio sorteado de 4 craques e 6 comuns
plano: -0.8 3.8 -0.07 0.62
altura: 250
eixos: x
marcas: 1 0
controle: k 0 3 1 1
leitura: {k} craque(s) no trio: {100*(24/(fat(k)*fat(4-k)))*(720/(fat(3-k)*fat(3+k)))/120}%
retangulos neutro: (24/(fat(x)*fat(4-x)))*(720/(fat(3-x)*fat(3+x)))/120 -0.5 3.5 4 0.5
retangulos verde: (24/(fat(x)*fat(4-x)))*(720/(fat(3-x)*fat(3+x)))/120 k-0.5 k+0.5 1 0.5
```

## Passo a passo

**10 crianças, 4 craques, sorteio de 3. Chance de exatamente 2 craques?**

### 1. Trios possíveis

$\binom{10}{3} = 120$

### 2. Dois craques

$\binom{4}{2} = 6$

### 3. Um comum

$\binom{6}{1} = 6$

### 4. Divida

$\frac{6 \cdot 6}{120} = 30\%$

```conta
As três contagens, abertas
\binom{10}{3} = \frac{10 \cdot 9 \cdot 8}{3 \cdot 2 \cdot 1} = \frac{720}{6} = 120 | todos os trios entre 10 crianças
\binom{4}{2} = \frac{4 \cdot 3}{2} = 6 | duplas de craques
\binom{6}{1} = 6 | o terceiro, entre os 6 comuns
6 \cdot 6 = 36 | para cada dupla de craques, 6 opções de comum
P = \frac{36}{120} = 0,3 = 30\% | favoráveis sobre possíveis
```

Confira somando todos os casos possíveis:

```conta
De zero a três craques
\binom{4}{0}\binom{6}{3} = 20 \qquad \binom{4}{1}\binom{6}{2} = 60 | nenhum craque; um craque
\binom{4}{2}\binom{6}{1} = 36 \qquad \binom{4}{3}\binom{6}{0} = 4 | dois craques; três craques
20 + 60 + 36 + 4 = 120 | os quatro casos formam todos os trios: nada faltou
```

## Mega-Sena, de verdade

Seu jogo tem 6 números. O sorteio tira 6 entre 60: 6 “seus” e 54 “dos outros”.

| Acertos | Conta | Chance |
| --- | --- | --- |
| 6 (sena) | $1$ | 1 em 50 063 860 |
| 5 (quina) | $\binom{6}{5}\binom{54}{1}$ | 1 em 154 518 |
| 4 (quadra) | $\binom{6}{4}\binom{54}{2}$ | 1 em 2 332 |

```conta
A quina e a quadra, abertas
\binom{6}{5}\binom{54}{1} = 6 \cdot 54 = 324 | 5 dos seus números e 1 dos outros 54
\frac{50\,063\,860}{324} \approx 154\,518 | um sorteio bom em cada 154 518
\binom{6}{4} = 15 \qquad \binom{54}{2} = \frac{54 \cdot 53}{2} = 1\,431 | 4 dos seus e 2 dos outros
15 \cdot 1\,431 = 21\,465 | sorteios que dão a quadra
\frac{50\,063\,860}{21\,465} \approx 2\,332 | um em cada 2 332
```

Dois jogos por semana levariam uns 480 mil anos para somar 50 milhões de jogos.

## Pôquer

**Chance de um flush (5 cartas do mesmo naipe) em 5 cartas:**

$$
\frac{4 \cdot \binom{13}{5}}{\binom{52}{5}} = \frac{5\,148}{2\,598\,960} \approx 0{,}2\%
$$

```conta
De onde vem o 5 148
\binom{13}{5} = \frac{13 \cdot 12 \cdot 11 \cdot 10 \cdot 9}{120} = \frac{154\,440}{120} = 1\,287 | 5 cartas entre as 13 de um naipe
4 \cdot 1\,287 = 5\,148 | qualquer um dos 4 naipes serve
\frac{5\,148}{2\,598\,960} \approx 0,00198 | perto de uma mão em cada 505
```

Primeiro escolha o naipe (4 jeitos), depois as cartas dele.

> [!atencao] Não misture os critérios
>
> Se contar os possíveis **com** ordem ($10 \cdot 9 \cdot 8 = 720$), conte os favoráveis com ordem também. Em cima com, embaixo sem: a resposta sai errada, e às vezes maior que 1.

## Pelo caminho da multiplicação

O mesmo “3 craques em 3” pode sair tirando um por vez:

$$
\frac{4}{10} \cdot \frac{3}{9} \cdot \frac{2}{8} = \frac{1}{30}
$$

E pelas combinações: $\frac{\binom{4}{3}}{120} = \frac{4}{120} = \frac{1}{30}$ ✓. Se os dois caminhos concordam, a resposta está certa.

## Treine

**1.** Uma caixa com 8 lâmpadas boas e 2 queimadas. Tirando 2, chance de as duas serem boas?

> [!resposta] Ver a resposta
>
> Duplas possíveis: $\binom{10}{2} = \frac{10 \cdot 9}{2} = 45$.
>
> Duplas só de boas: $\binom{8}{2} = \frac{8 \cdot 7}{2} = 28$.
>
> $$
> \frac{28}{45} \approx 0,622
> $$
>
> Uma por vez dá igual: $\frac{8}{10} \cdot \frac{7}{9} = \frac{56}{90} = \frac{28}{45}$ ✓

**2.** Ana e Bia estão em um grupo de 6, e 2 serão sorteados. Chance de serem elas?

> [!resposta] Ver a resposta
>
> Duplas possíveis: $\binom{6}{2} = \frac{6 \cdot 5}{2} = 15$. Só uma delas é Ana e Bia.
>
> $$
> \frac{1}{15} \approx 6,7\%
> $$

**3.** Um anagrama de AMOR é sorteado. Chance de começar com vogal?

> [!resposta] Ver a resposta
>
> Possíveis: $4! = 24$.
>
> Favoráveis: A ou O na frente (2 opções) e as outras 3 letras em qualquer ordem ($3! = 6$). São $2 \cdot 6 = 12$.
>
> $$
> \frac{12}{24} = \frac{1}{2} = 50\%
> $$
