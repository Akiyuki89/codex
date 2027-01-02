> [!definicao]
>
> Uma **cadeia de Markov** é um sistema que pula entre estados com chances fixas, em que o próximo só depende do **atual**. A **matriz de transição** $P$ tem, na coluna $j$, as chances de ir de $j$ para cada estado. Cada coluna soma 1.

$$
\vec{p}_{k+1} = P\vec{p}_k
$$

> [!analogia] O gato da casa
>
> De dez em dez minutos ele decide: continua no sofá, vai à cozinha ou à janela. A decisão só depende de **onde ele está agora**, e não de onde esteve de manhã. Você não prevê o próximo passo. Mas pode dizer, com precisão, que fração do dia ele passa no sofá.

```figura
titulo: Comece onde quiser, o fim é o mesmo
plano: 0 10 0 1.08
altura: 280
eixos: xy
controle: p 0 1 1 0.05
controle: k 0 10 0 1
leitura: começando com {100*p}% de sol, no dia {k} a chance é {100*(2/3+(p-2/3)*0.4^k)}%
segmento ambar: 0 0.66667 10 0.66667
curva verde: 0.66667+(p-0.66667)*0.4^x
ponto lilas: k 0.66667+(p-0.66667)*0.4^k
```

## Passo a passo

**Se hoje faz sol, amanhã faz sol com 80%. Se chove, faz sol com 40%.**

### 1. A matriz

$P = \begin{pmatrix} 0,8 & 0,4 \\ 0,2 & 0,6 \end{pmatrix}$ (colunas: hoje sol, hoje chuva)

### 2. Daqui a 2 dias, se hoje faz sol

$(1, 0) \to (0,8;\; 0,2) \to (0,72;\; 0,28)$

### 3. No longo prazo

$P\vec{p} = \vec{p}$: $0,2x = 0,4y$, então $x = 2y$

### 4. Some 1

$\left(\frac{2}{3}, \frac{1}{3}\right)$

---

```conta
Os dois primeiros dias
0,8 \cdot 1 + 0,4 \cdot 0 = 0,8 | amanhã, se hoje faz sol: chance de sol
0,8 \cdot 0,8 + 0,4 \cdot 0,2 = 0,64 + 0,08 = 0,72 | depois de amanhã: sol vindo de sol, mais sol vindo de chuva
0,2 \cdot 0,8 + 0,6 \cdot 0,2 = 0,16 + 0,12 = 0,28 | e chuva
0,72 + 0,28 = 1 | as chances sempre somam 1
```

```conta
A estacionária
0,8x + 0,4y = x | sol amanhã igual a sol hoje
0,4y = 0,2x \;\Rightarrow\; x = 2y | o que sai do sol é igual ao que entra
2y + y = 1 \;\Rightarrow\; y = \frac{1}{3} | as chances somam 1
x = \frac{2}{3} | dois terços de sol
0,8 \cdot \frac{2}{3} + 0,4 \cdot \frac{1}{3} = \frac{1,6 + 0,4}{3} = \frac{2}{3} | confere: um dia depois, igual
```

Dois terços dos dias são de sol, a qualquer prazo longo. É a **distribuição estacionária**.

## Por que 1 é sempre autovalor

As colunas somam 1. Então $(1, 1, \dots, 1)P = (1, 1, \dots, 1)$: 1 é autovalor de $P^T$, e portanto de $P$. E os [discos de Gershgorin](/conceitos/circulos-de-gershgorin) mostram que nenhum passa de 1. As outras partes encolhem, e só a estacionária fica.

A velocidade é o **segundo** autovalor: aqui $0,4$. O esquecimento do começo é $0,4^k$.

```conta
O clima, dia por dia, em uma fórmula
0,8 + 0,6 = 1,4 \;\Rightarrow\; \lambda_2 = 1,4 - 1 = 0,4 | o traço entrega o segundo autovalor
0,4x + 0,4y = 0 \;\Rightarrow\; (1, -1) | o autovetor dele
(1, 0) = \left(\frac{2}{3}, \frac{1}{3}\right) + \frac{1}{3}(1, -1) | começar com sol, partido nas duas direções
\text{sol no dia } k = \frac{2}{3} + \frac{1}{3} \cdot 0,4^k | a primeira parte fica, a segunda encolhe
k = 2: \; \frac{2}{3} + \frac{0,16}{3} = \frac{2,16}{3} = 0,72 | o mesmo número da etapa 2
```

> [!nao] Linha ou coluna?
>
> Muitos livros põem as chances de saída nas **linhas**, e então se escreve $\vec{p}^{\,T}P$. Os dois jeitos valem. Veja qual lado soma 1 antes de multiplicar.

## Quando o começo não se esquece

- **Ciclos:** se de A sempre se vai a B e de B sempre a A, fica-se pulando. Autovalor $-1$.
- **Ilhas:** se há grupos sem passagem entre si, o fim depende de em que ilha se começou.

Sem ciclos fixos e com caminho de todo estado para todo estado, o limite existe e é único. É [Perron-Frobenius](/conceitos/teorema-de-perron-frobenius).

## Estados que prendem

**O jogador tem 1 real, aposta 1 por vez com chance de 50%, e para em 0 ou em 3.** Os estados 0 e 3 são **absorventes**: quem entra não sai. Seja $x_1$ a chance de chegar a 3 tendo 1: $x_1 = \frac{1}{2}x_2$ e $x_2 = \frac{1}{2}x_1 + \frac{1}{2}$. Dá $x_1 = \frac{1}{3}$.

```conta
As duas equações
x_1 = \frac{1}{2} \cdot 0 + \frac{1}{2}x_2 | com 1 real: metade das vezes cai em 0, metade vai a 2
x_2 = \frac{1}{2}x_1 + \frac{1}{2} \cdot 1 | com 2 reais: metade volta a 1, metade chega a 3
x_1 = \frac{1}{2}\left(\frac{1}{2}x_1 + \frac{1}{2}\right) = \frac{1}{4}x_1 + \frac{1}{4} | ponha a segunda na primeira
\frac{3}{4}x_1 = \frac{1}{4} \;\Rightarrow\; x_1 = \frac{1}{3} | junte e divida
x_2 = 2x_1 = \frac{2}{3} | com 2 reais, a chance dobra
```

Mesmo em jogo justo, quem tem menos dinheiro perde mais vezes.

> [!sim] Texto que se escreve sozinho
>
> Conte, em um livro, que palavra costuma vir depois de cada uma. Isso é uma matriz de transição. Sorteie, e sai texto que parece quase certo. O teclado do celular fazia isso. Os modelos de linguagem de hoje olham muito mais que a última palavra, mas a pergunta é a mesma: **qual vem a seguir?**

## Treine

**1.** Estacionária de $\begin{pmatrix} 0,9 & 0,5 \\ 0,1 & 0,5 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $0,9x + 0,5y = x$ dá $0,1x = 0,5y$, ou $x = 5y$.
>
> Somam 1: $6y = 1$, $y = \frac{1}{6}$.
>
> $\left(\frac{5}{6}, \frac{1}{6}\right)$.

**2.** Complete a coluna: $(0,3;\; 0,45;\; ?)$.

> [!resposta] Ver a resposta
>
> A coluna soma 1: $1 - 0,3 - 0,45 = 0,25$.

**3.** No clima do exemplo, hoje chove. Chance de sol depois de amanhã?

> [!resposta] Ver a resposta
>
> Hoje chove: $(0, 1)$. Amanhã, a segunda coluna: $(0,4;\; 0,6)$.
>
> Sol depois de amanhã: $0,8 \cdot 0,4 + 0,4 \cdot 0,6 = 0,32 + 0,24 = 0,56$.
>
> $56\%$.
