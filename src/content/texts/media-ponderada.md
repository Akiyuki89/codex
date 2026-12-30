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

> [!atencao] Divida pela soma dos pesos
>
> O erro clássico é dividir por 3, porque são três notas. Daria $13{,}7$. Se o resultado saiu **fora** da faixa dos valores (aqui, de 5 a 10), a conta está errada.

## Pesos em porcentagem

Se os pesos já somam 1 (ou 100%), não precisa dividir. Prova 60%, trabalho 40%:

$$
0{,}6 \cdot 5 + 0{,}4 \cdot 9 = 6{,}6
$$

## Onde ela se esconde

**Preço médio.** Comprei 100 ações a R\$ 10 e 300 a R\$ 14. O preço médio é $\frac{1000 + 4200}{400} = 13$, e não 12.

**Média de médias.** Loja A: nota 4,8, com 10 avaliações. Loja B: 4,2, com 990. Juntas: $\frac{48 + 4158}{1000} \approx 4{,}21$.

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
> $\frac{18}{3} = 6$.

**2.** Misturo 2 kg de café a R\$ 30 com 3 kg a R\$ 40. Preço do quilo?

> [!resposta] Ver a resposta
>
> $\frac{60 + 120}{5} = 36$.

**3.** Tenho 6 na prova (peso 3). Quanto preciso no trabalho (peso 2) para média 7?

> [!resposta] Ver a resposta
>
> $18 + 2x = 35$: $x = 8{,}5$.
