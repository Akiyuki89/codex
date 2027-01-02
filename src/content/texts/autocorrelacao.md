> [!definicao]
>
> A **autocorrelação** de defasagem $k$ é a [correlação](/conceitos/correlacao-de-pearson) entre a série e ela mesma, $k$ passos antes:

$$
r_k = \frac{\sum_t (y_t - \bar{y})(y_{t-k} - \bar{y})}{\sum_t (y_t - \bar{y})^2}
$$

> [!analogia] O eco
>
> Bata palmas em um salão vazio e escute: a palma volta depois de um instante, mais fraca. Compare o som com ele mesmo atrasado, e o ponto em que tudo “encaixa” diz o tamanho do salão. A autocorrelação procura o **eco** nos dados.

```figura
titulo: Quanto dura a memória
plano: -0.8 12.8 -1.15 1.15
altura: 250
marcas: 1 0.5
controle: f -0.9 0.9 0.7 0.1
leitura: hoje = {f} × ontem + novidade: depois de 5 passos, sobra {f^5}
retangulos verde: abs(f)^x*((1+sinal(f))/2+(1-sinal(f))/2*cos(pi*x)) -0.5 12.5 13 0.5
```

## Passo a passo

**Série: 2, 4, 6, 4, 2, 4, 6, 4 (média 4).**

### 1. Desvios

$-2, 0, 2, 0, -2, 0, 2, 0$

### 2. Soma dos quadrados

$16$

### 3. Defasagem 2: multiplique cada um pelo de dois antes

$-4, 0, -4, 0, -4, 0$: soma $-12$

### 4. Divida

$r_2 = -0{,}75$: dois passos depois, está do lado **oposto**

### 5. Defasagem 4

$4 + 0 + 4 + 0 = 8$: $r_4 = 0{,}5$, volta ao mesmo lado

```conta
Os pares da defasagem 2
2 \cdot (-2) = -4 \qquad 0 \cdot 0 = 0 | o terceiro com o primeiro; o quarto com o segundo
(-2) \cdot 2 = -4 \qquad 0 \cdot 0 = 0 | o quinto com o terceiro; o sexto com o quarto
2 \cdot (-2) = -4 \qquad 0 \cdot 0 = 0 | os dois últimos pares
r_2 = \frac{-12}{16} = -0,75 | sobre a soma dos quadrados
r_4 = \frac{8}{16} = 0,5 | só 4 pares cabem: por isso não chega a 1
```

O ciclo é de 4 passos, e a autocorrelação achou.

## Ler o gráfico das defasagens

| Desenho | Quer dizer |
| --- | --- |
| tudo perto de zero | ruído: nada a prever |
| cai aos poucos | memória curta |
| cai muito devagar | tendência: use diferenças |
| picos em 12, 24, 36 | ciclo anual |
| alterna o sinal | compensa: alto, baixo, alto |

O que passa de $\pm\frac{2}{\sqrt{n}}$ dificilmente é acaso. Com 100 dados, $\pm 0{,}2$.

```conta
De onde vem o $\frac{2}{\sqrt{n}}$
\text{Var}(r_k) \approx \frac{1}{n} | em ruído puro, o $r_k$ é quase normal, com média 0
\text{desvio} = \frac{1}{\sqrt{n}} | a raiz
\pm 2 \cdot \frac{1}{\sqrt{n}} | 95% ficam a até 2 desvios
\frac{2}{\sqrt{100}} = 0,2 | com 100 dados
```

## O modelo que se apoia em si mesmo

O **autorregressivo** mais simples, AR(1):

$$
y_t = \phi\,y_{t-1} + \text{novidade}_t
$$

- $\phi = 0$: ruído puro.
- $\phi = 0{,}7$: lembra um pouco. $r_k = 0{,}7^k$.
- $\phi = 1$: [passeio aleatório](/conceitos/passeio-aleatorio). A memória não acaba nunca.

```conta
Por que $r_k = \phi^k$
y_t\,y_{t-k} = \phi\,y_{t-1}\,y_{t-k} + \text{novidade}_t \cdot y_{t-k} | multiplique o modelo pelo valor de $k$ passos antes
c_k = \phi\,c_{k-1} + 0 | tire a média: a novidade não tem ligação com o passado
c_k = \phi^k c_0 | repita $k$ vezes
r_k = \frac{c_k}{c_0} = \phi^k | divida pela variância
0,7^1 = 0,7 \quad 0,7^2 = 0,49 \quad 0,7^3 \approx 0,34 | a memória some depressa
```

## Por que isso importa na estatística toda

Cem temperaturas medidas **minuto a minuto** quase não trazem novidade: a das 10h01 é igual à das 10h00. Com autocorrelação $\phi$, cem dados valem por apenas

$$
n_{ef} \approx n\,\frac{1 - \phi}{1 + \phi}
$$

Para $\phi = 0{,}8$: $100 \cdot \frac{0{,}2}{1{,}8} \approx 11$. O [erro padrão](/conceitos/erro-padrao) de verdade é **3 vezes** maior do que a fórmula comum diz.

```conta
De onde vem o tamanho efetivo
\text{Var}(\bar{y}) \approx \frac{\sigma^2}{n}\left(1 + 2\phi + 2\phi^2 + \cdots\right) | dados ligados: entram as covariâncias, duas a duas
= \frac{\sigma^2}{n}\left(1 + \frac{2\phi}{1 - \phi}\right) | soma da série geométrica
= \frac{\sigma^2}{n} \cdot \frac{1 + \phi}{1 - \phi} | junte as frações
n_{ef} = n\,\frac{1 - \phi}{1 + \phi} | o $n$ que daria essa variância com dados independentes
\sqrt{\frac{1 + 0,8}{1 - 0,8}} = \sqrt{9} = 3 | quanto cresce o erro padrão
```

> [!atencao] O erro mais comum com dados no tempo
>
> Usar testes feitos para dados independentes em medidas seguidas. Tudo parece significativo. Confira a autocorrelação dos [resíduos](/conceitos/residuos-da-regressao): se há desenho, as margens de erro estão pequenas demais.

> [!sim] Fora das séries
>
> A mesma ideia acha o tom de uma nota musical, o batimento do coração em um relógio de pulso e vizinhos parecidos em um mapa (autocorrelação espacial).

## Treine

**1.** Temperatura de cada hora: em que defasagem há um pico forte?

> [!resposta] Ver a resposta
>
> O ciclo é de um dia, e cada passo é uma hora:
>
> **24** (e de novo em 48, 72...).

**2.** AR(1) com $\phi = 0{,}5$. $r_3$?

> [!resposta] Ver a resposta
>
> $$
> r_3 = 0{,}5^3 = 0{,}125
> $$

**3.** Com $n = 400$, a partir de que valor $r_k$ chama atenção?

> [!resposta] Ver a resposta
>
> $$
> \frac{2}{\sqrt{400}} = \frac{2}{20} = 0{,}1
> $$
