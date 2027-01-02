> [!definicao]
>
> Um **processo aleatório** (ou estocástico) é uma sequência de variáveis aleatórias ao longo do tempo. Esta página junta os que o módulo ensinou.

> [!analogia] Quatro andarilhos
>
> Um conta os passos (Poisson). Um troca de sala conforme a sala em que está (Markov). Um treme sem parar (browniano). E um só garante que, na média, não sai do lugar (martingal).

```figura
titulo: O erro cai com a raiz
plano: -5 105 -0.1 1.1
altura: 250
marcas: 25 0.5
controle: n 1 100 16 1
leitura: com {n} dados, o erro é {100/raiz(n)}% do original
curva verde: 1/raiz(x) 1 105
ponto ambar: n 1/raiz(n)
```

## Os limites

| Nome | Diz |
| --- | --- |
| [Markov](/conceitos/desigualdades-de-markov-e-chebyshev) | $P(X \ge a) \le \frac{\mu}{a}$ |
| [Chebyshev](/conceitos/desigualdades-de-markov-e-chebyshev) | fora de $k\sigma$: até $\frac{1}{k^2}$ |
| [Grandes números](/conceitos/lei-dos-grandes-numeros) | $\bar{X}_n \to \mu$ |
| [Central do limite](/conceitos/teorema-central-do-limite) | $\bar{X}_n \approx N\left(\mu, \frac{\sigma^2}{n}\right)$ |

## Os processos

| Nome | Regra | Resultado |
| --- | --- | --- |
| [Passeio](/conceitos/passeio-aleatorio) | $\pm 1$ | desvio $\sqrt{n}$ |
| [Markov](/conceitos/cadeias-de-markov) | só o agora | $P\vec{p} = \vec{p}$ |
| [Poisson](/conceitos/processo-de-poisson) | taxa $\lambda$ | média $\lambda t$ |
| [Browniano](/conceitos/movimento-browniano) | contínuo | desvio $\sqrt{t}$ |
| [Martingal](/conceitos/martingais) | jogo justo | $E(M_T) = M_0$ |

## Fórmulas de bolso

**[Ruína](/conceitos/ruina-do-apostador), jogo justo:** chegar a $N$ com $k$ tem chance $\frac{k}{N}$ e dura $k(N-k)$ rodadas.

**[Little](/conceitos/filas-e-lei-de-little):** $L = \lambda W$.

**Fila simples:** $W = \frac{1}{\mu - \lambda}$.

**[Monte Carlo](/conceitos/simulacao-de-monte-carlo):** erro $\frac{\sigma}{\sqrt{N}}$.

**[Entropia](/conceitos/entropia-e-surpresa):** $\sum p\log_2\frac{1}{p}$.

> [!atencao] Onde se tropeça
>
> A lei dos grandes números não compensa nada. O teorema central fala da **média**, e não dos dados. Os dois pedem independência. A lei pede também que a média exista. O teorema central pede mais: variância finita.

> [!sim] A raiz manda em tudo
>
> Erro da média, distância do passeio, tempo de difusão, precisão da simulação: sempre $\sqrt{n}$. Quer o dobro de precisão? Pague quatro vezes.

## Treine

**1.** Média 10, $X \ge 0$. No máximo quantos valores passam de 40?

> [!resposta] Ver a resposta
>
> 25%, por Markov.

**2.** $\sigma = 20$, $n = 400$. Erro padrão?

> [!resposta] Ver a resposta
>
> 1.

**3.** Uma loja tem 15 clientes dentro, e cada um fica 10 minutos. Quantos entram por hora?

> [!resposta] Ver a resposta
>
> $\frac{15}{10} = 1{,}5$ por minuto: 90 por hora.
