> [!definicao]
>
> Com valores $x_i$ e **pesos** $w_i$, a **média ponderada** é

$$
\bar{x}_w = \frac{w_1x_1 + w_2x_2 + \cdots + w_nx_n}{w_1 + w_2 + \cdots + w_n}
$$

> [!analogia] O café com leite
>
> Meia xícara de café forte com meia de leite dá um meio-termo. Três quartos de café com um quarto de leite sai bem mais escuro. Os ingredientes são os **mesmos**; muda a dose. A média ponderada é a cor da mistura.

```figura
titulo: A dose puxa a mistura
plano: 2 10.6 -2.4 2.6
altura: 200
eixos: x
marcas: 1 0
controle: w 0 10 4 1
leitura: nota 4 com peso {w} e nota 9 com peso {10-w}: média {(4*w+9*(10-w))/10}
disco verde: 4 0.9 0.1+0.06*w | 4 @ 4 2
disco lilas: 9 0.9 0.1+0.06*(10-w) | 9 @ 9 2
seta ambar: (4*w+9*(10-w))/10 1.8 (4*w+9*(10-w))/10 0.15
```

## Passo a passo

**Prova 1 (peso 2): 5. Prova 2 (peso 3): 7. Trabalho (peso 1): 10.**

### 1. Multiplique

$5 \cdot 2 = 10$, $7 \cdot 3 = 21$, $10 \cdot 1 = 10$

### 2. Some

$41$

### 3. Some os pesos

$6$

### 4. Divida

$\frac{41}{6} \approx 6{,}83$

```conta
Peso é repetição
5, 5, \quad 7, 7, 7, \quad 10 | peso 2 quer dizer: a nota conta duas vezes
\frac{5 + 5 + 7 + 7 + 7 + 10}{6} | média comum, de 6 notas
= \frac{5 \cdot 2 + 7 \cdot 3 + 10 \cdot 1}{2 + 3 + 1} | junte as repetidas: é a fórmula com pesos
= \frac{41}{6} \approx 6,83 | por isso se divide por 6, e não por 3
```

> [!atencao] Divida pela soma dos pesos
>
> O erro clássico é dividir por 3, porque são três notas. Daria $13{,}7$. Se o resultado saiu **fora** da faixa dos valores (aqui, de 5 a 10), a conta está errada.

## Pesos em porcentagem

Se os pesos já somam 1 (ou 100%), não precisa dividir. Prova 60%, trabalho 40%:

$$
0{,}6 \cdot 5 + 0{,}4 \cdot 9 = 6{,}6
$$

```conta
Por que não precisa dividir
\frac{0,6 \cdot 5 + 0,4 \cdot 9}{0,6 + 0,4} | a fórmula completa
= \frac{3,0 + 3,6}{1} | os pesos somam 1: dividir por 1 não muda nada
= 6,6 | a nota
```

```conta
E por que fica entre o menor e o maior
5 \le x_i \le 9 | todos os valores estão nessa faixa
5w_i \le w_ix_i \le 9w_i | multiplique pelo peso, que é positivo
5\sum w_i \le \sum w_ix_i \le 9\sum w_i | some todas as linhas
5 \le \bar{x}_w \le 9 | divida pela soma dos pesos
```

## Onde ela se esconde

**Preço médio.** Comprei 100 ações a R\$ 10 e 300 a R\$ 14. O preço médio é $\frac{1000 + 4200}{400} = 13$, e não 12.

**Média de médias.** Loja A: nota 4,8, com 10 avaliações. Loja B: 4,2, com 990. Juntas: $\frac{48 + 4158}{1000} \approx 4{,}21$.

```conta
As duas contas abertas
100 \cdot 10 + 300 \cdot 14 = 1\,000 + 4\,200 = 5\,200 | quanto gastei nas ações
\frac{5\,200}{400} = 13 | por ação: mais perto de 14, onde comprei mais
10 \cdot 4,8 + 990 \cdot 4,2 = 48 + 4\,158 = 4\,206 | a soma das notas das duas lojas
\frac{4\,206}{1\,000} = 4,206 | quase a nota da loja B, que tem 99% das avaliações
```

**[Valor esperado](/conceitos/valor-esperado).** Os pesos são as probabilidades.

**[Centro de massa](/conceitos/centro-de-massa).** Os pesos são... os pesos.

> [!sim] Pesos que envelhecem
>
> Para seguir algo que muda, dê mais peso ao recente: 50% para hoje, 25% para ontem, 12,5% para anteontem... É a [suavização exponencial](/conceitos/medias-moveis-e-suavizacao).

> [!nao] Trocar os pesos muda o vencedor
>
> O hospital A pode ter resultado melhor em **cada** tipo de paciente e pior no total, só porque atende mais casos graves. É o [paradoxo de Simpson](/conceitos/paradoxo-de-simpson).

## Treine

**1.** Notas 8 (peso 1) e 5 (peso 2).

> [!resposta] Ver a resposta
>
> $$
> \frac{8 \cdot 1 + 5 \cdot 2}{1 + 2} = \frac{18}{3} = 6
> $$

**2.** Misturo 2 kg de café a R\$ 30 com 3 kg a R\$ 40. Preço do quilo?

> [!resposta] Ver a resposta
>
> Os pesos são os quilos: $2 \cdot 30 = 60$ e $3 \cdot 40 = 120$.
>
> $$
> \frac{60 + 120}{5} = \frac{180}{5} = 36
> $$
>
> R\$ 36 o quilo.

**3.** Tenho 6 na prova (peso 3). Quanto preciso no trabalho (peso 2) para média 7?

> [!resposta] Ver a resposta
>
> $$
> \frac{6 \cdot 3 + 2x}{5} = 7
> $$
>
> $18 + 2x = 35$, logo $2x = 17$.
>
> $$
> x = 8{,}5
> $$
