> [!definicao]
>
> A **surpresa** de um evento de chance $p$ é $\log_2\frac{1}{p}$. A **entropia** de $X$ é a surpresa média:

$$
H(X) = \sum_x p(x)\log_2\frac{1}{p(x)} \quad \text{bits}
$$

> [!analogia] Cara a cara
>
> No jogo de adivinhar o personagem, com 16 cartas na mesa, uma boa pergunta corta metade: 16, 8, 4, 2, 1. **Quatro perguntas** de sim ou não. A entropia de 16 opções iguais é 4 bits. Se você já sabe que quase sempre é o mesmo personagem, chuta logo ele: em média, precisa de menos perguntas. Menos dúvida, menos entropia.

```figura
titulo: A moeda honesta é a que mais surpreende
plano: -0.06 1.06 -0.1 1.15
altura: 260
marcas: 0.25 0.5
controle: p 0.05 0.95 0.5 0.05
leitura: moeda com {100*p}% de cara: {0-p*log2(p)-(1-p)*log2(1-p)} bit por lançamento
curva verde: 0-x*log2(x)-(1-x)*log2(1-x) 0.0001 0.9999
ponto ambar: p 0-p*log2(p)-(1-p)*log2(1-p)
```

## Por que o logaritmo

Queremos que surpresas **independentes somem**. Duas moedas caindo cara: chance $\frac{1}{2} \cdot \frac{1}{2}$, surpresa $1 + 1 = 2$. A função que transforma produto em soma é o [logaritmo](/conceitos/propriedades-dos-logaritmos).

| Evento | Chance | Surpresa |
| --- | --- | --- |
| o sol nasceu | $1$ | 0 bits |
| moeda deu cara | $\frac{1}{2}$ | 1 bit |
| dado deu 6 | $\frac{1}{6}$ | 2,58 bits |
| ganhei na Mega | $1/50$ milhões | 25,6 bits |

## Passo a passo

**O tempo: sol 50%, nublado 25%, chuva 12,5%, neve 12,5%.**

### 1. Surpresas

$1$, $2$, $3$ e $3$ bits

### 2. Vezes a chance

$0{,}5 + 0{,}5 + 0{,}375 + 0{,}375$

### 3. Entropia

$1{,}75$ bit

**O que isso quer dizer?** Dê códigos curtos aos dias comuns: sol = 0, nublado = 10, chuva = 110, neve = 111. Em média, $1{,}75$ símbolo por dia, menos que os 2 de um código de tamanho fixo. E **nenhum** código sem perda faz melhor. É o teorema de Shannon, de 1948, e a razão de um arquivo zip ter um limite.

## Propriedades

- $H \ge 0$, e só é zero quando não há dúvida.
- Com $n$ opções, o máximo é $\log_2 n$, quando são todas iguais.
- Independentes: $H(X, Y) = H(X) + H(Y)$.
- Informação ajuda em média: $H(X \mid Y) \le H(X)$.

## Senhas

Uma senha **sorteada** de 8 letras minúsculas tem $8\log_2 26 \approx 37{,}6$ bits. Quatro palavras sorteadas de uma lista de 7776: $4 \cdot 12{,}9 \approx 51{,}7$ bits. A de palavras é mais forte **e** mais fácil de lembrar. Cada bit a mais **dobra** o trabalho de quem tenta adivinhar.

> [!atencao] O que conta é o sorteio
>
> “P@ssw0rd!” tem 9 símbolos variados e entropia quase zero: está em toda lista de senhas. A entropia mede **como foi escolhida**, e não a cara dela.

> [!nao] Bits ou nats
>
> Com $\log_2$, a unidade é o bit. Com $\ln$, é o nat, comum em aprendizado de máquina. Um nat vale $1{,}44$ bit.

> [!sim] Para onde ir depois
>
> Comparar uma previsão com a realidade usa a [divergência KL](/conceitos/entropia-e-divergencia-kl) e a entropia cruzada, o “erro” que as redes neurais tentam diminuir.

## Treine

**1.** Entropia de um sorteio entre 32 opções iguais?

> [!resposta] Ver a resposta
>
> 5 bits.

**2.** Uma moeda que cai cara em 90% das vezes?

> [!resposta] Ver a resposta
>
> $0{,}9 \cdot 0{,}152 + 0{,}1 \cdot 3{,}32 \approx 0{,}47$ bit.

**3.** Quantas perguntas de sim ou não, no mínimo, para achar 1 entre 1000?

> [!resposta] Ver a resposta
>
> $\log_2 1000 \approx 9{,}97$: 10 perguntas.
