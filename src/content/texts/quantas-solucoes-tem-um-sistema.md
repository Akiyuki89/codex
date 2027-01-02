> [!definicao]
>
> Depois de [escalonar](/conceitos/escalonamento), um sistema cai em um de três casos:

- **uma** solução: há pivô em **todas** as letras;
- **infinitas**: falta pivô em alguma letra, e não há contradição;
- **nenhuma**: aparece uma linha $0 = $ número diferente de zero.

> [!analogia] Marcar um jantar
>
> “Pode ser qualquer dia desta semana.” Infinitas opções: falta decidir. “Só na quinta, às 20h.” **Uma.** “Eu só posso na quinta.” “E eu, qualquer dia menos quinta.” **Nenhuma**: as exigências brigam. Todo sistema linear termina como uma dessas conversas.

```figura
titulo: Mude um número e o final muda
plano: -4 6 -3 5
altura: igual
controle: a -1 3 1 0.5
controle: b 0 8 6 1
leitura: x + 2y = 4   e   {a}x + 2y = {b}   (a = 1: paralelas; b = 4 também: iguais)
nivel neutro: x+2*y 4
nivel verde: a*x+2*y b
```

Com $a$ diferente de 1, sempre se cruzam. Com $a = 1$, são paralelas. E com $a = 1$ e $b = 4$, uma fica em cima da outra.

## Ler a escada

| Última linha da escada | Final |
| --- | --- |
| $0\;0\;3 \mid 6$ | uma |
| $0\;0\;0 \mid 0$ | infinitas |
| $0\;0\;0 \mid 2$ | nenhuma |

**Vale para 3 letras.** No caso geral, o que manda é a contagem de pivôs, a seguir.

## A regra geral: conte

Com $n$ letras, compare o número de pivôs:

1. Há pivô na coluna da **direita**, a de $\vec{b}$? Nenhuma solução.
2. Senão, há $n$ pivôs? **Uma.**
3. Senão, há menos que $n$? Infinitas, com $n - \text{pivôs}$ letras livres.

O número de pivôs tem nome, [posto](/conceitos/posto-de-uma-matriz), e a regra se chama teorema de Rouché-Capelli.

Veja os três finais saindo do **mesmo** lado esquerdo e de um parecido:

```conta
Final 1: uma solução
\left(\begin{array}{rr|r} 1 & 2 & 3 \\ 2 & 5 & 8 \end{array}\right) | duas letras
\left(\begin{array}{rr|r} 1 & 2 & 3 \\ 0 & 1 & 2 \end{array}\right) | $L_2 \to L_2 - 2L_1$: $2 - 2$, $5 - 4$ e $8 - 6$
\text{2 pivôs, 2 letras} | pivô em todas as letras: **uma** solução
y = 2 \quad x = 3 - 2 \cdot 2 = -1 | é esta, $(-1, 2)$
```

```conta
Final 2: infinitas
\left(\begin{array}{rr|r} 1 & 2 & 3 \\ 2 & 4 & 6 \end{array}\right) | trocamos o 5 por 4 e o 8 por 6
\left(\begin{array}{rr|r} 1 & 2 & 3 \\ 0 & 0 & 0 \end{array}\right) | $L_2 \to L_2 - 2L_1$: a linha 2 inteira sumiu
\text{1 pivô, 2 letras} | sobra $2 - 1 = 1$ letra livre, o $y$
y = t \quad x = 3 - 2t | uma solução para cada $t$: com $t = 0$, $(3, 0)$
```

```conta
Final 3: nenhuma
\left(\begin{array}{rr|r} 1 & 2 & 3 \\ 2 & 4 & 8 \end{array}\right) | agora só o lado direito mudou, de 6 para 8
\left(\begin{array}{rr|r} 1 & 2 & 3 \\ 0 & 0 & 2 \end{array}\right) | $L_2 \to L_2 - 2L_1$: $8 - 6 = 2$
\erro{0 = 2} | pivô na coluna da direita: **nenhuma** solução
```

## Passo a passo

**Para que $k$ o sistema $x + 2y = 3$, $2x + 4y = k$ tem solução?**

### 1. Elimine

$L_2 - 2L_1$

### 2. Nova linha

$0x + 0y = k - 6$

### 3. Se k = 6

$0 = 0$: **infinitas**

### 4. Se não

contradição: **nenhuma**

---

```conta
A eliminação do passo 1, inteira
\left(\begin{array}{rr|r} 1 & 2 & 3 \\ 2 & 4 & k \end{array}\right) | o sistema com o $k$ na matriz
\left(\begin{array}{rr|r} 1 & 2 & 3 \\ 0 & 0 & k-6 \end{array}\right) | $L_2 \to L_2 - 2L_1$: $2 - 2$, $4 - 4$ e $k - 2 \cdot 3$
0 = k - 6 | o que a linha 2 exige
k = 6 | só com este valor a exigência é verdadeira
```

Aqui nunca há solução única, qualquer que seja o $k$: as duas retas são paralelas.

## Com três planos

```figura
titulo: Três planos sem nenhum ponto comum
plano: -3.8 4 -2.8 3.4
altura: igual
eixos: nenhum
vista: 20 18
passo: Dois planos se cruzam em uma linha.
poligono3 verde: -2.4 -2.2 -1 2.4 -2.2 -1 2.4 2.2 -1 -2.4 2.2 -1
poligono3 lilas: -2.4 -2 -1.4 2.4 -2 -1.4 2.4 0.7 2.6 -2.4 0.7 2.6
segmento3 ambar: -2.4 -1.73 -1 2.4 -1.73 -1
passo: O terceiro corta cada um em outra linha. São três quinas, e nunca as três juntas.
poligono3 verde: -2.4 -2.2 -1 2.4 -2.2 -1 2.4 2.2 -1 -2.4 2.2 -1
poligono3 lilas: -2.4 -2 -1.4 2.4 -2 -1.4 2.4 0.7 2.6 -2.4 0.7 2.6
poligono3 neutro: -2.4 2 -1.4 2.4 2 -1.4 2.4 -0.7 2.6 -2.4 -0.7 2.6
segmento3 ambar: -2.4 -1.73 -1 2.4 -1.73 -1
segmento3 ambar: -2.4 1.73 -1 2.4 1.73 -1
segmento3 ambar: -2.4 0 1.56 2.4 0 1.56
```

Dois a dois se encontram, e os três juntos, não. Parece uma barraca. É o caso que engana: nenhum plano é paralelo a outro, e **mesmo assim** não há solução.

> [!nao] Mesmo número de equações e letras não garante nada
>
> Três equações com três letras **costumam** ter uma solução. Só a escada confirma. A terceira pode ser cópia das outras duas, ou brigar com elas.

## Mais letras que equações

Com 2 equações e 5 letras, há no máximo 2 pivôs, então sobram ao menos 3 letras. **Nunca** haverá solução única: ou nenhuma, ou infinitas.

E com mais equações que letras, como 5 equações em 2 letras? Em geral se contradizem. É o que acontece com medidas reais: cinco pontos quase em linha, e nenhuma reta passa por todos. A saída é procurar a **menos errada**: os [mínimos quadrados](/conceitos/minimos-quadrados).

## Os nomes da escola

| Sigla | Nome | Soluções |
| --- | --- | --- |
| SPD | possível e determinado | uma |
| SPI | possível e indeterminado | infinitas |
| SI | impossível | nenhuma |

## Por que não existe “duas”

Se $\vec{p}$ e $\vec{q}$ são soluções, o meio do caminho também é: $A \cdot \frac{\vec{p} + \vec{q}}{2} = \frac{\vec{b} + \vec{b}}{2} = \vec{b}$. E o meio do meio, e assim por diante. Duas soluções já trazem a reta inteira.

A prova para **qualquer** ponto da reta, e não só o do meio:

```conta
Todo ponto da reta resolve
A\vec{p} = \vec{b} \qquad A\vec{q} = \vec{b} | as duas soluções que supomos ter
\vec{x} = \vec{p} + t(\vec{q} - \vec{p}) | um ponto qualquer da reta que passa por elas
A\vec{x} = A\vec{p} + t(A\vec{q} - A\vec{p}) | a matriz entra na soma e deixa o número $t$ sair
= \vec{b} + t(\vec{b} - \vec{b}) | troque $A\vec{p}$ e $A\vec{q}$ por $\vec{b}$
= \vec{b} | o parêntese é zero: vale para todo $t$
```

## Treine

**1.** $x + y = 2$ e $3x + 3y = 6$.

> [!resposta] Ver a resposta
>
> $L_2 \to L_2 - 3L_1$: $3 - 3 = 0$, $3 - 3 = 0$ e $6 - 6 = 0$.
>
> Sobra $0 = 0$, com 1 pivô e 2 letras: **infinitas**.
>
> Com $y = t$, a primeira dá $x = 2 - t$. As soluções são $(2 - t,\; t)$. Com $t = 5$: $-3 + 5 = 2$.

**2.** A escada tem 3 pivôs, 5 letras e nenhuma contradição. Quantas livres?

> [!resposta] Ver a resposta
>
> Cada pivô prende uma letra. Letras livres: $5 - 3 = 2$.
>
> Como há letra livre e não há contradição, são **infinitas** soluções.

**3.** Para que $a$ o sistema $x + y = 1$, $ax + 2y = 3$ tem solução única?

> [!resposta] Ver a resposta
>
> $L_2 \to L_2 - aL_1$: $a - a = 0$, $2 - a$ e $3 - a$.
>
> A linha 2 diz $(2 - a)\,y = 3 - a$.
>
> Dá para dividir quando $2 - a \neq 0$. Logo, há solução única para todo **$a \neq 2$**.
>
> Com $a = 2$, a linha vira $0 = 1$: nenhuma.
