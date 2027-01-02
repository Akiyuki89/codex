> [!definicao]
>
> **Combinação com repetição** é escolher $p$ itens entre $n$ tipos, sem ordem, podendo repetir o tipo.

$$
CR_{n,p} = \binom{n + p - 1}{p}
$$

> [!analogia] O copo de sorvete
>
> São 3 sabores e um copo de 4 bolas. Pode ser 4 de chocolate. O garçom anota com risquinhos em três colunas separadas por duas barras: ★★/★/★ quer dizer 2 de chocolate, 1 de morango e 1 de creme. Cada pedido é uma fila de **4 estrelas e 2 barras**. Contar pedidos virou contar essas filas.

```figura
titulo: Mude as barras e muda o pedido
plano: 0 7 -0.6 3
altura: 220
eixos: nenhum
passo: ★★/★/★: 2 de chocolate, 1 de morango, 1 de creme.
disco verde: 1 1.5 0.28
disco verde: 2 1.5 0.28
segmento ambar: 3 0.7 3 2.3
disco lilas: 4 1.5 0.28
segmento ambar: 5 0.7 5 2.3
disco neutro: 6 1.5 0.28
texto neutro: 3.5 -0.1 | 2 + 1 + 1
passo: ★★★//★: 3, nenhum, 1. Barras coladas: coluna vazia.
disco verde: 1 1.5 0.28
disco verde: 2 1.5 0.28
disco verde: 3 1.5 0.28
segmento ambar: 4 0.7 4 2.3
segmento ambar: 5 0.7 5 2.3
disco neutro: 6 1.5 0.28
texto neutro: 3.5 -0.1 | 3 + 0 + 1
passo: Escolha as 2 posições das barras entre 6: C(6, 2) = 15.
circulo neutro: 1 1.5 0.28
circulo neutro: 2 1.5 0.28
circulo neutro: 3 1.5 0.28
circulo neutro: 4 1.5 0.28
circulo neutro: 5 1.5 0.28
circulo neutro: 6 1.5 0.28
texto ambar: 3.5 -0.1 | 6 lugares, 2 barras: 15 pedidos
```

## De onde vem a fórmula

Todo pedido vira uma fila com dois tipos de símbolo. Contar pedidos é contar filas.

```conta
Dos sabores às estrelas
p \text{ estrelas} | uma para cada item escolhido
n - 1 \text{ barras} | para separar $n$ colunas bastam $n - 1$ divisórias
p + (n - 1) = n + p - 1 \text{ lugares} | o comprimento da fila
\binom{n+p-1}{p} | escolha em quais lugares ficam as estrelas; as barras ocupam o resto
```

## Passo a passo

**4 bolas, 3 sabores.**

### 1. Estrelas

4 (as bolas)

### 2. Barras

$3 - 1 = 2$ (as divisórias)

### 3. Lugares

$4 + 2 = 6$

### 4. Escolha os das estrelas

$\binom{6}{4} = 15$

```conta
A conta e a conferência
\binom{6}{4} = \binom{6}{2} = \frac{6 \cdot 5}{2} = 15 | escolher 4 lugares para estrelas é escolher 2 para barras
\text{tudo de um sabor: } 3 | 4 + 0 + 0, com 3 sabores possíveis
\text{3 + 1: } 3 \cdot 2 = 6 | qual sabor tem três bolas e qual tem uma
\text{2 + 2: } 3 \qquad \text{2 + 1 + 1: } 3 | o sabor que fica de fora; o sabor que aparece duas vezes
3 + 6 + 3 + 3 = 15 | a lista por tipos bate com a fórmula
```

## O disfarce: soluções inteiras

**Quantas soluções tem $x + y + z = 10$, com inteiros de 0 para cima?**

É distribuir 10 estrelas em 3 colunas:

```conta
Dez estrelas, duas barras
10 + 2 = 12 | lugares na fila
\binom{12}{2} = \frac{12 \cdot 11}{2} = 66 | escolha onde ficam as 2 barras
\star\star\star\vert\star\star\star\star\star\vert\star\star | um exemplo: $x = 3$, $y = 5$, $z = 2$
```

**E se cada um for pelo menos 1?** Entregue 1 para cada antes. Sobram 7 para distribuir livremente:

```conta
Cada um com pelo menos 1
x = x' + 1,\quad y = y' + 1,\quad z = z' + 1 | o que passa do 1 obrigatório
(x' + 1) + (y' + 1) + (z' + 1) = 10 | troque na equação
x' + y' + z' = 10 - 3 = 7 | passe os três 1 para o outro lado; agora zero vale
\binom{7 + 2}{2} = \binom{9}{2} = \frac{9 \cdot 8}{2} = 36 | 7 estrelas e 2 barras
```

## Itens iguais ou diferentes?

| 5 para 3 crianças | Conta | Total |
| --- | --- | --- |
| balas **iguais** | $\binom{7}{2}$ | 21 |
| presentes **diferentes** | $3^5$ | 243 |

> [!atencao] As estrelas precisam ser iguais
>
> Com presentes diferentes, importa **qual** foi para quem, e as estrelas não servem. Cada presente escolhe uma criança: $3 \cdot 3 \cdot 3 \cdot 3 \cdot 3$.

> [!nao] Não some uma barra a mais
>
> Para separar 3 colunas bastam **2** divisórias. Quem usa 3 barras acha $\binom{7}{3} = 35$ e erra. Três quartos, duas paredes.

## Treine

**1.** Seis pastéis, 4 sabores. Quantos pedidos?

> [!resposta] Ver a resposta
>
> 6 estrelas e $4 - 1 = 3$ barras: 9 lugares. Escolha os das barras.
>
> $$
> \binom{9}{3} = \frac{9 \cdot 8 \cdot 7}{6} = \frac{504}{6} = 84
> $$

**2.** Soluções de $a + b = 7$ com inteiros a partir de 0.

> [!resposta] Ver a resposta
>
> 7 estrelas e 1 barra: 8 lugares, e a barra escolhe um.
>
> $$
> \binom{8}{1} = 8
> $$
>
> A lista confirma: $0+7$, $1+6$, $2+5$, $3+4$, $4+3$, $5+2$, $6+1$, $7+0$.

**3.** Dez moedas iguais para 4 pessoas, cada uma com pelo menos 2.

> [!resposta] Ver a resposta
>
> Entregue 2 a cada um antes: $4 \cdot 2 = 8$. Sobram $10 - 8 = 2$ moedas livres.
>
> 2 estrelas e $4 - 1 = 3$ barras: 5 lugares.
>
> $$
> \binom{5}{3} = \binom{5}{2} = \frac{5 \cdot 4}{2} = 10
> $$
