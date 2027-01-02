> [!definicao]
>
> Uma página de **consulta** para sequências e séries. Cada bloco leva ao tópico que explica o porquê.

> [!analogia] O painel do carro
>
> Você não abre o capô para saber se há gasolina. Olha o painel. Aqui estão os ponteiros principais. Se algum acender uma luz vermelha, vá ao tópico correspondente, que é o manual.

```figura
titulo: Três séries, três velocidades
plano: 0 16 -0.3 3.6
altura: 260
marcas: 5 1
passo: 1/2ⁿ: geométrica. Gruda no limite em poucos passos.
pontos verde: 2-0.5^(k-1) 1 15
passo: 1/n²: série p com p = 2. Converge, com preguiça.
pontos lilas: 1.6449-1/k+1/(2*k^2)-1/(6*k^3) 1 15
passo: 1/n: harmônica. Parece parar, e não para nunca.
pontos erro: ln(k)+0.5772+1/(2*k) 1 15
```

## Sequências

| Sequência | Limite |
| --- | --- |
| $\frac{1}{n^p}$, $p > 0$ | $0$ |
| $r^n$, $\lvert r \rvert < 1$ | $0$ |
| $\sqrt[n]{n}$ | $1$ |
| $\left(1 + \frac{x}{n}\right)^n$ | $e^x$ |
| $\frac{x^n}{n!}$ | $0$ |

Só sobe e tem teto: [converge](/conceitos/limite-de-uma-sequencia).

## Somas exatas

$$
\sum_{n=0}^{\infty} ar^n = \frac{a}{1 - r} \qquad \sum_{n=1}^{\infty} (b_n - b_{n+1}) = b_1 - \lim b_n
$$

$$
\sum_{n=1}^{\infty} \frac{1}{n^2} = \frac{\pi^2}{6} \qquad \sum_{n=1}^{\infty} \frac{(-1)^{n+1}}{n} = \ln 2
$$

## Testes

| Teste | Use quando | Converge se |
| --- | --- | --- |
| [divergência](/conceitos/propriedades-das-series) | sempre, antes | não diz |
| [geométrica](/conceitos/serie-geometrica) | $r^n$ | $\lvert r \rvert < 1$ |
| [série p](/conceitos/serie-harmonica-e-series-p) | $\frac{1}{n^p}$ | $p > 1$ |
| [razão](/conceitos/teste-da-razao-e-da-raiz) | $n!$, $c^n$ | $L < 1$ |
| [raiz](/conceitos/teste-da-razao-e-da-raiz) | $(\ldots)^n$ | $L < 1$ |
| [comparação](/conceitos/teste-da-comparacao) | polinômios | como a outra |
| [Leibniz](/conceitos/teste-de-leibniz) | sinais trocam | desce até 0 |
| [integral](/conceitos/teste-da-integral) | dá para integrar | $\int$ finita |

[Absoluta](/conceitos/convergencia-absoluta): converge até com módulo. Condicional: só com os sinais.

## Potências

Raio pela razão, $\lvert x - a \rvert < R$. **Teste as pontas.** Dentro do raio, [derive e integre](/conceitos/derivar-e-integrar-series) termo a termo.

## Taylor

$$
f(x) = \sum_{n=0}^{\infty} \frac{f^{(n)}(a)}{n!}(x - a)^n
$$

| Função | Começo | Raio |
| --- | --- | --- |
| $e^x$ | $1 + x + \frac{x^2}{2!}$ | $\infty$ |
| $\operatorname{sen} x$ | $x - \frac{x^3}{3!}$ | $\infty$ |
| $\cos x$ | $1 - \frac{x^2}{2!}$ | $\infty$ |
| $\frac{1}{1 - x}$ | $1 + x + x^2$ | $1$ |
| $\ln(1 + x)$ | $x - \frac{x^2}{2}$ | $1$ |
| $\arctg x$ | $x - \frac{x^3}{3}$ | $1$ |
| $(1 + x)^p$ | $1 + px$ | $1$ |

## Erros

| Situação | Erro no máximo |
| --- | --- |
| alternada | próximo termo |
| Taylor | $\frac{M\lvert x - a \rvert^{n+1}}{(n + 1)!}$ |
| integral | $\int_n^{\infty} f$ |

## As armadilhas

> [!nao] Leia antes de entregar
>
> As duas primeiras respondem pela maioria dos erros.

- “Os termos vão a zero, então converge.” **Não.**
- Confundir a lista dos **termos** com a das **somas**.
- Concluir algo com $L = 1$.
- Esquecer as pontas do intervalo.
- Usar a soma geométrica com $\lvert r \rvert \ge 1$.
- Errar o primeiro termo quando o índice não começa em 0.

## Treine

**1.** $\sum_{n=1}^{\infty} \frac{4}{3^n}$

> [!resposta] Ver a resposta
>
> Geométrica: o primeiro termo, com $n = 1$, é $\frac{4}{3}$, e $r = \frac{1}{3}$.
>
> $$
> \frac{\frac{4}{3}}{1 - \frac{1}{3}} = \frac{4}{3} \cdot \frac{3}{2} = 2
> $$

**2.** $\sum \frac{n^3}{n!}$ converge?

> [!resposta] Ver a resposta
>
> Há fatorial: razão.
>
> $$
> \frac{(n + 1)^3}{(n + 1)!} \cdot \frac{n!}{n^3} = \left(\frac{n + 1}{n}\right)^3 \cdot \frac{1}{n + 1} \to 1 \cdot 0 = 0
> $$
>
> $L = 0 < 1$: **converge**.

**3.** Intervalo de convergência de $\sum \frac{x^n}{\sqrt{n}}$.

> [!resposta] Ver a resposta
>
> Razão: $\lvert x \rvert \cdot \sqrt{\frac{n}{n + 1}} \to \lvert x \rvert$, então $R = 1$.
>
> Em $x = 1$: $\sum \frac{1}{\sqrt{n}}$, com $p = \frac{1}{2}$, diverge. Em $x = -1$: alternada, e $\frac{1}{\sqrt{n}}$ desce até 0, converge.
>
> Intervalo: **$[-1, 1)$**.
