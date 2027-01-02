> [!definicao]
>
> Dada uma lista de $n$ amostras $x_0, \dots, x_{n-1}$, a **transformada discreta de Fourier** (DFT) dá $n$ coeficientes:

$$
X_k = \sum_{j=0}^{n-1} x_j\,\omega^{-jk} \qquad \omega = e^{2\pi i/n}
$$

$X_k$ mede quanto há, na lista, de uma onda que dá $k$ voltas.

> [!analogia] O acorde e as notas
>
> Alguém toca três teclas do piano ao mesmo tempo. O microfone grava **um** risco que treme. Um músico escuta e diz: dó, mi, sol. Ele trocou a descrição “como o ar tremeu a cada instante” por “que notas havia”. É o mesmo som, em outra [base](/conceitos/mudanca-de-base).

```figura
titulo: Uma mistura, e as suas duas notas
plano: 0 6.2832 -3.4 3.4
altura: 260
eixos: x
marcas: pi
controle: a 0 2 1.5 0.25
controle: b 0 1.5 1 0.25
leitura: {a} da onda de 1 volta e {b} da onda de 4 voltas
curva neutro: a*sen(x)
curva neutro: b*sen(4*x)
curva verde: a*sen(x)+b*sen(4*x)
```

## As ondas, em uma lista

Com $n = 4$, as voltas são de 90°, e $\omega = i$. As quatro ondas da base:

| $k$ | Onda | É |
| --- | --- | --- |
| 0 | $(1, 1, 1, 1)$ | parada |
| 1 | $(1, i, -1, -i)$ | uma volta |
| 2 | $(1, -1, 1, -1)$ | duas voltas |
| 3 | $(1, -i, -1, i)$ | uma volta, ao contrário |

São os cantos do círculo de raio 1 nos [complexos](/conceitos/numeros-complexos). Elas são **ortogonais** entre si, e cada uma mede $\sqrt{4}$.

```conta
De onde vêm os números
\omega^0 = 1 \quad \omega^1 = i \quad \omega^2 = -1 \quad \omega^3 = -i | cada multiplicação por $i$ gira 90°
k = 1: \; 1, \; \omega, \; \omega^2, \; \omega^3 | avança de um em um: $(1, i, -1, -i)$
k = 2: \; 1, \; \omega^2, \; \omega^4, \; \omega^6 | de dois em dois: $(1, -1, 1, -1)$
\omega^4 = 1 \quad \omega^6 = \omega^2 = -1 | quatro giros de 90° dão uma volta inteira
```

```conta
Duas ondas são ortogonais
\langle \vec{u}, \vec{v} \rangle = \sum u_j\,\overline{v_j} | nos complexos, conjugue a segunda
1 - i - 1 + i = 0 | $(1, i, -1, -i)$ com $(1, -1, 1, -1)$, casa a casa: **ortogonais**
i \cdot (-i) = -i^2 = 1 | cada casa vezes o próprio conjugado dá 1
1 + 1 + 1 + 1 = 4 | a onda 1 com ela mesma: tamanho $\sqrt{4}$
```

## Passo a passo

**$x = (5, 3, 1, 3)$.**

### 1. X₀, a soma

$5 + 3 + 1 + 3 = 12$

### 2. X₁

$5 - 3i - 1 + 3i = 4$

### 3. X₂

$5 - 3 + 1 - 3 = 0$

### 4. X₃

$5 + 3i - 1 - 3i = 4$

---

```conta
O $X_1$, termo a termo
\omega^{-1} = -i \quad \omega^{-2} = -1 \quad \omega^{-3} = i | o expoente é negativo: gira ao contrário
5 \cdot 1 + 3 \cdot (-i) + 1 \cdot (-1) + 3 \cdot i | cada amostra vezes o seu ponto do círculo
= (5 - 1) + (-3i + 3i) | separe a parte real da imaginária
= 4 | os $3i$ se cancelam
```

```conta
O $X_2$ e o $X_3$
5 \cdot 1 + 3 \cdot (-1) + 1 \cdot 1 + 3 \cdot (-1) | em $X_2$, os fatores se alternam entre 1 e $-1$
= 5 - 3 + 1 - 3 = 0 | nenhuma onda de duas voltas
5 \cdot 1 + 3 \cdot i + 1 \cdot (-1) + 3 \cdot (-i) | em $X_3$, o giro é o contrário do $X_1$
= 5 + 3i - 1 - 3i = 4 | o par de $X_1$
```

A leitura: a média é $\frac{12}{4} = 3$, e há **uma** onda de uma volta. De fato, a lista é $3 + 2\cos$: $3 + 2,\; 3 + 0,\; 3 - 2,\; 3 + 0$ ✓.

## Voltar

Como a base é ortogonal, a volta é a mesma conta, com o sinal trocado e dividida por $n$:

$$
x_j = \frac{1}{n}\sum_{k} X_k\,\omega^{jk}
$$

```conta
Recuperar a lista de $X = (12, 4, 0, 4)$
x_0 = \frac{12 + 4 + 0 + 4}{4} = \frac{20}{4} = 5 | com $j = 0$, todos os fatores são 1
x_1 = \frac{12 + 4i + 0 - 4i}{4} = \frac{12}{4} = 3 | fatores $1, i, -1, -i$
x_2 = \frac{12 - 4 + 0 - 4}{4} = \frac{4}{4} = 1 | fatores $1, -1, 1, -1$
x_3 = \frac{12 - 4i + 0 + 4i}{4} = \frac{12}{4} = 3 | fatores $1, -i, -1, i$: voltou $(5, 3, 1, 3)$
```

A matriz $F$ das ondas, dividida por $\sqrt{n}$, é a versão complexa de uma [matriz ortogonal](/conceitos/matrizes-ortogonais): **[unitária](/conceitos/matrizes-hermitianas-e-unitarias)**. Nada se perde na ida.

> [!nao] Os espelhos no fim da lista
>
> Para dados reais, $X_3$ é o par de $X_1$: a onda que gira ao contrário. Só a primeira metade da lista traz novidade. Achar que uma nota aguda apareceu no fim é o engano de quem começa.

## FFT: o atalho que mudou o mundo

Fazer a conta direto custa $n^2$. A **FFT** separa as amostras pares das ímpares, resolve cada metade, e costura. Repetindo a divisão, custa cerca de $n\log_2 n$:

| $n$ | Direto | FFT |
| --- | --- | --- |
| 1.024 | 1 milhão | 10 mil |
| 1 milhão | 1 trilhão | 20 milhões |

```conta
A costura, na lista $(5, 3, 1, 3)$
(5, 1) \quad (3, 3) | as amostras de lugar par e as de lugar ímpar
5 + 1 = 6 \quad 5 - 1 = 4 | a DFT de tamanho 2 das pares: soma e diferença
3 + 3 = 6 \quad 3 - 3 = 0 | a das ímpares
X_0 = 6 + 6 = 12 \quad X_2 = 6 - 6 = 0 | costure as somas: mais e menos
X_1 = 4 - 0i = 4 \quad X_3 = 4 + 0i = 4 | costure as diferenças, com o giro $\omega^{-1} = -i$
```

O mesmo $(12, 4, 0, 4)$, com cada pedaço calculado uma vez e usado duas.

Sem ela não haveria celular, streaming nem ressonância magnética em tempo útil.

> [!sim] Quantas amostras?
>
> Para enxergar uma onda, é preciso medir **mais de duas vezes** por volta. O ouvido vai até uns 20 mil tremores por segundo, e por isso o CD guarda 44.100 amostras. Medindo pouco, uma onda rápida se disfarça de lenta: é a roda do carro que parece girar para trás no filme.

## O que se faz com as frequências

- **Limpar som:** zere a frequência do zumbido e volte.
- **Comprimir:** guarde só os coeficientes grandes.
- **Borrar e reconhecer imagens:** [convolução](/conceitos/convolucao-como-matriz) vira multiplicação simples.
- **Achar ritmos:** batimentos, marés, vendas por dia da semana.

## Treine

**1.** DFT de $(1, 1, 1, 1)$.

> [!resposta] Ver a resposta
>
> $X_0 = 1 + 1 + 1 + 1 = 4$.
>
> $X_1 = 1 - i - 1 + i = 0$, $X_2 = 1 - 1 + 1 - 1 = 0$ e $X_3 = 1 + i - 1 - i = 0$.
>
> $(4, 0, 0, 0)$: só a onda parada.

**2.** DFT de $(1, -1, 1, -1)$.

> [!resposta] Ver a resposta
>
> $X_0 = 1 - 1 + 1 - 1 = 0$.
>
> $X_1 = 1 + i - 1 - i = 0$ e $X_3 = 1 - i - 1 + i = 0$.
>
> $X_2 = 1 + 1 + 1 + 1 = 4$: os sinais combinam em todas as casas.
>
> $(0, 0, 4, 0)$: só a de duas voltas.

**3.** $X_0 = 30$, com $n = 10$. O que isso diz?

> [!resposta] Ver a resposta
>
> $X_0$ é a soma das 10 amostras.
>
> $\frac{30}{10} = 3$: a média das amostras é $3$.
