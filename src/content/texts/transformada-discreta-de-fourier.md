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

A leitura: a média é $\frac{12}{4} = 3$, e há **uma** onda de uma volta. De fato, a lista é $3 + 2\cos$: $3 + 2,\; 3 + 0,\; 3 - 2,\; 3 + 0$ ✓.

## Voltar

Como a base é ortogonal, a volta é a mesma conta, com o sinal trocado e dividida por $n$:

$$
x_j = \frac{1}{n}\sum_{k} X_k\,\omega^{jk}
$$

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
> $(4, 0, 0, 0)$: só a onda parada.

**2.** DFT de $(1, -1, 1, -1)$.

> [!resposta] Ver a resposta
>
> $(0, 0, 4, 0)$: só a de duas voltas.

**3.** $X_0 = 30$, com $n = 10$. O que isso diz?

> [!resposta] Ver a resposta
>
> A média das amostras é $3$.
