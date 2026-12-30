> [!definicao]
>
> $X$ tem distribuição **uniforme** no intervalo $[a, b]$ se

$$
f(x) = \frac{1}{b - a} \;\text{ para } a \le x \le b
$$

$$
E(X) = \frac{a + b}{2} \qquad \text{Var}(X) = \frac{(b-a)^2}{12}
$$

> [!analogia] O metrô das 8
>
> Os trens passam de 10 em 10 minutos, certinhos. Você chega sem olhar o relógio. Sua espera pode ser qualquer coisa entre 0 e 10 minutos, e nenhum valor é preferido. Esperar entre 2 e 5 minutos tem chance de $\frac{3}{10}$: o **tamanho do pedaço** sobre o tamanho todo.

```figura
titulo: O retângulo tem sempre área 1
plano: -0.7 10.7 -0.06 0.62
altura: 250
eixos: x
marcas: 1 0
controle: b 2 10 10 1
controle: c 0 2 2 0.25
leitura: de 0 a {b}: altura {1/b}, e até {c} a chance é {100*c/b}%
retangulo neutro: 0 0 b 1/b
retangulo verde: 0 0 c 1/b
segmento ambar: b/2 0 b/2 1/b
```

## Passo a passo

**Espera uniforme entre 0 e 10 minutos.**

### 1. Menos de 3 minutos

$\frac{3}{10} = 30\%$

### 2. Mais de 6

$\frac{4}{10} = 40\%$

### 3. Média e desvio

$5$ min e $\frac{10}{\sqrt{12}} \approx 2{,}89$ min

### 4. Já esperei 6. Chance de esperar mais de 8?

sobraram 4 minutos, 2 deles servem: $\frac{2}{4} = 50\%$

No passo 4, a espera **tem memória**: quem já esperou sabe que o trem está mais perto. Compare com a [exponencial](/conceitos/distribuicao-exponencial), que não tem.

## De onde vem o 12

$$
\text{Var} = \int_0^1 x^2\,dx - \left(\frac{1}{2}\right)^2 = \frac{1}{3} - \frac{1}{4} = \frac{1}{12}
$$

Esse é o caso de largura 1. Para largura $b - a$, multiplique por $(b-a)^2$.

## Onde aparece

- **Arredondamento:** ao arredondar para o inteiro, o erro é uniforme entre $-0{,}5$ e $0{,}5$, com desvio $0{,}29$.
- **Sorteios:** o computador gera uniformes de 0 a 1, e delas saem [todas as outras](/conceitos/transformar-uma-variavel-aleatoria).
- **Falta de informação:** quando só se sabem os limites.

> [!atencao] A altura pode passar de 1
>
> De 0 a $0{,}2$, a densidade é 5. Tudo certo: a área é $5 \cdot 0{,}2 = 1$.

> [!nao] Uniforme em uma coisa, torta em outra
>
> Se o lado de um quadrado é uniforme entre 0 e 1, a área **não é**. “Ao acaso” sempre depende de **qual** medida foi sorteada.

## Treine

**1.** $X$ uniforme entre 5 e 25. $P(X > 20)$?

> [!resposta] Ver a resposta
>
> $\frac{5}{20} = 25\%$.

**2.** Média e variância dessa variável?

> [!resposta] Ver a resposta
>
> 15 e $\frac{400}{12} \approx 33{,}3$.

**3.** Quebre um palito de 10 cm em um ponto ao acaso. Chance de o maior pedaço ter mais de 7 cm?

> [!resposta] Ver a resposta
>
> O ponto cai antes de 3 ou depois de 7: 60%.
