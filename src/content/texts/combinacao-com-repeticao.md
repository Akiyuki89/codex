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

## O disfarce: soluções inteiras

**Quantas soluções tem $x + y + z = 10$, com inteiros de 0 para cima?**

É distribuir 10 estrelas em 3 colunas:

$$
\binom{10 + 2}{2} = \binom{12}{2} = 66
$$

**E se cada um for pelo menos 1?** Entregue 1 para cada antes. Sobram 7 para distribuir livremente:

$$
\binom{7 + 2}{2} = \binom{9}{2} = 36
$$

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
> $\binom{6 + 3}{3} = 84$.

**2.** Soluções de $a + b = 7$ com inteiros a partir de 0.

> [!resposta] Ver a resposta
>
> $\binom{8}{1} = 8$: de $0 + 7$ até $7 + 0$.

**3.** Dez moedas iguais para 4 pessoas, cada uma com pelo menos 2.

> [!resposta] Ver a resposta
>
> Entregue 8, sobram 2: $\binom{5}{3} = 10$.
