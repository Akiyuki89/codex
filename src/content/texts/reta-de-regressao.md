> [!definicao]
>
> A **reta de regressão** $\hat{y} = a + bx$ é a que deixa mínima a soma dos quadrados dos erros verticais. Os coeficientes são

$$
b = \frac{\sum(x_i - \bar{x})(y_i - \bar{y})}{\sum(x_i - \bar{x})^2} \qquad a = \bar{y} - b\bar{x}
$$

> [!analogia] O cabo de guerra
>
> Prenda um cabo de vassoura a cada ponto com um **elástico** vertical. Cada elástico puxa a vassoura para si, e quanto mais esticado, mais forte. Solte. Ela balança e para em uma posição, que é o acordo entre todos. É a reta de regressão.

```figura
titulo: Procure a melhor reta
plano: -0.4 6.4 -0.8 12.6
altura: 290
marcas: 1 2
controle: b 0 3 0.7 0.1
leitura: inclinação {b}: soma dos quadrados dos erros {34-34*b+10*b^2}
curva verde: 6+b*(x-3) 0 6.4
segmento erro: 1 3 1 6-2*b
segmento erro: 2 5 2 6-b
segmento erro: 3 4 3 6
segmento erro: 4 8 4 6+b
segmento erro: 5 10 5 6+2*b
ponto lilas: 1 3
ponto lilas: 2 5
ponto lilas: 3 4
ponto lilas: 4 8
ponto lilas: 5 10
ponto ambar: 3 6
```

Mexa na inclinação até achar o menor número. O ponto âmbar é o das **médias**, por onde a reta sempre passa.

## Passo a passo

**Horas 1, 2, 3, 4, 5 e notas 3, 5, 4, 8, 10.**

### 1. Médias

$\bar{x} = 3$ e $\bar{y} = 6$

### 2. Soma dos produtos

$17$ (a mesma da [correlação](/conceitos/correlacao-de-pearson))

### 3. Soma dos quadrados de x

$10$

### 4. Inclinação

$b = \frac{17}{10} = 1{,}7$

### 5. Altura

$a = 6 - 1{,}7 \cdot 3 = 0{,}9$

### 6. A reta

$\hat{y} = 0{,}9 + 1{,}7x$

## De onde vêm a e b

Queremos os valores de $a$ e $b$ que deixam a soma dos quadrados dos erros a menor possível. No ponto mais baixo, as derivadas são zero.

```conta
Primeiro, o $a$
S = \sum(y_i - a - bx_i)^2 | o erro de cada ponto, ao quadrado, somado
\frac{\partial S}{\partial a} = -2\sum(y_i - a - bx_i) = 0 | derive em $a$ e iguale a zero
\sum y_i - na - b\sum x_i = 0 | separe as somas; o $a$ aparece $n$ vezes
\bar{y} - a - b\bar{x} = 0 | divida por $n$
a = \bar{y} - b\bar{x} | isole: a reta passa por $(\bar{x}, \bar{y})$
```

```conta
Depois, o $b$
y_i - a - bx_i = (y_i - \bar{y}) - b(x_i - \bar{x}) | troque o $a$ pelo que achamos
S = S_{yy} - 2b\,S_{xy} + b^2 S_{xx} | abra os quadrados: uma parábola em $b$
\frac{dS}{db} = -2S_{xy} + 2b\,S_{xx} = 0 | derive e iguale a zero
b = \frac{S_{xy}}{S_{xx}} | isole: produtos sobre quadrados de $x$
```

Aqui $S_{xy}$ é a soma dos produtos dos desvios, e $S_{xx}$ e $S_{yy}$, as somas dos quadrados.

```conta
Conferir nos cinco alunos
S(b) = 34 - 34b + 10b^2 | com $S_{yy} = 34$, $S_{xy} = 17$, $S_{xx} = 10$
S(1,7) = 34 - 57,8 + 28,9 = 5,1 | o valor da fórmula
S(1,6) = 34 - 54,4 + 25,6 = 5,2 | um pouco menos inclinada: pior
S(1,8) = 34 - 61,2 + 32,4 = 5,2 | um pouco mais: pior também
```

## Ler a reta

- **$b = 1{,}7$:** quem estuda uma hora a mais tem nota 1,7 maior, **em média**.
- **$a = 0{,}9$:** a nota prevista com zero hora.
- **Prever:** com 3,5 horas, $0{,}9 + 5{,}95 = 6{,}85$.

O chapéu em $\hat{y}$ lembra que é um valor **previsto**.

> [!atencao] Não saia da faixa
>
> Com 10 horas, a reta prevê **17,9** em uma prova que vale 10. Os dados vão de 1 a 5 horas. Fora dali, a reta é um chute. Isso se chama extrapolação.

## A ligação com o r

$$
b = r\,\frac{s_y}{s_x}
$$

```conta
Por que $b = r\,\frac{s_y}{s_x}$
b = \frac{S_{xy}}{S_{xx}} = \frac{S_{xy}}{\sqrt{S_{xx}}\sqrt{S_{xx}}} | escreva $S_{xx}$ como raiz vezes raiz
= \frac{S_{xy}}{\sqrt{S_{xx}}\sqrt{S_{yy}}} \cdot \frac{\sqrt{S_{yy}}}{\sqrt{S_{xx}}} | multiplique e divida por $\sqrt{S_{yy}}$
= r \cdot \frac{s_y}{s_x} | o primeiro pedaço é o $r$; no segundo, os $n - 1$ cancelam
0,922 \cdot \frac{\sqrt{34}}{\sqrt{10}} \approx 0,922 \cdot 1,844 \approx 1,70 | nos cinco alunos
```

Em escores z: $\hat{z}_y = r\,z_x$. Quem está 2 desvios acima em $x$ é previsto só $2r$ desvios acima em $y$. Como $|r| < 1$, a previsão é sempre **menos extrema**. É a [regressão à média](/conceitos/regressao-a-media), e daí vem o nome.

## De y para x é outra reta

Para prever as horas pela nota, **não** isole o $x$. Refaça a conta trocando os papéis: $b' = \frac{17}{34} = 0{,}5$, e não $\frac{1}{1{,}7} \approx 0{,}59$. Uma reta diminui os erros verticais, e a outra, os horizontais.

> [!sim] Por que essa fórmula
>
> A soma dos quadrados é uma [parábola em $b$](/conceitos/minimos-quadrados), e o mínimo está onde a derivada é zero. A versão com vetores, em que a reta é uma **sombra**, está em [ajustar uma reta aos dados](/conceitos/ajustar-uma-reta-aos-dados).

> [!nao] Associação, e não efeito
>
> “Quem estuda uma hora a mais **tem** nota maior” não é igual a “se você **estudar** uma hora a mais, a nota sobe 1,7”. A segunda frase é sobre [causa](/conceitos/correlacao-nao-e-causa).

## Treine

**1.** Soma dos produtos 30, soma dos quadrados de $x$ 20, médias 4 e 10. A reta?

> [!resposta] Ver a resposta
>
> $b = \frac{30}{20} = 1{,}5$.
>
> $a = 10 - 1{,}5 \cdot 4 = 4$.
>
> $$
> \hat{y} = 4 + 1{,}5x
> $$

**2.** Que nota ela prevê para $x = 6$?

> [!resposta] Ver a resposta
>
> $$
> 4 + 1{,}5 \cdot 6 = 4 + 9 = 13
> $$

**3.** $r = 0{,}6$, $s_x = 2$, $s_y = 10$. Inclinação?

> [!resposta] Ver a resposta
>
> $$
> b = r\,\frac{s_y}{s_x} = 0{,}6 \cdot \frac{10}{2} = 3
> $$
