> [!definicao]
>
> $X$ tem distribuição de **Bernoulli** com chance $p$ se vale 1 (“sucesso”) com probabilidade $p$ e 0 (“fracasso”) com $1 - p$.

$$
E(X) = p \qquad \text{Var}(X) = p(1 - p)
$$

> [!analogia] O interruptor
>
> A lâmpada acende ou não acende. O e-mail é aberto ou não é. A pessoa vota ou não vota. Tudo o que se responde com **sim ou não** é uma Bernoulli. “Sucesso” é só o nome do 1: em um estudo de doença, o “sucesso” pode ser estar doente.

```figura
titulo: A dúvida é maior no meio a meio
plano: -0.07 1.07 -0.05 0.31
altura: 260
marcas: 0.25 0.1
controle: p 0 1 0.3 0.05
leitura: p = {p}: média {p}, variância {p*(1-p)}, desvio {raiz(p*(1-p))}
curva verde: x*(1-x) 0 1
ponto ambar: p p*(1-p)
tracejado ambar: p 0 p p*(1-p)
```

## De onde vêm a média e a variância

```conta
Com a letra $p$
E(X) = 1 \cdot p + 0 \cdot (1 - p) = p | cada valor vezes a chance dele
E(X^2) = 1^2 \cdot p + 0^2 \cdot (1 - p) = p | 1 e 0 não mudam ao quadrado
\text{Var}(X) = p - p^2 | média dos quadrados menos quadrado da média
= p(1 - p) | ponha o $p$ em evidência
```

```conta
Por que o máximo é no meio a meio
v(p) = p - p^2 | a variância como função de $p$
v'(p) = 1 - 2p | derive
1 - 2p = 0 \Rightarrow p = \frac{1}{2} | no topo, a derivada é zero
v\left(\tfrac{1}{2}\right) = \frac{1}{2} \cdot \frac{1}{2} = 0,25 | a maior variância possível
```

## Por que usar 0 e 1

Porque **somar conta**. Pergunte a 5 pessoas se gostam de café: 1, 0, 1, 1, 0. A soma é 3: três gostam. A média é $\frac{3}{5} = 0{,}6$: 60% gostam. Uma **proporção é uma média de zeros e uns**, e por isso toda a teoria das médias serve para porcentagens.

## Passo a passo

**10% dos cliques viram compra. $X = 1$ se um clique vira compra.**

### 1. Média

$1 \cdot 0{,}1 + 0 \cdot 0{,}9 = 0{,}1$

### 2. Média dos quadrados

$1^2 = 1$ e $0^2 = 0$: também $0{,}1$

### 3. Variância

$0{,}1 - 0{,}1^2 = 0{,}09$

### 4. Desvio

$0{,}3$

## O que faz com repetições

| Pergunta | Distribuição |
| --- | --- |
| uma tentativa: deu certo? | Bernoulli |
| $n$ tentativas: quantas deram? | [binomial](/conceitos/distribuicao-binomial) |
| quantas até a primeira dar? | [geométrica](/conceitos/distribuicao-geometrica) |
| quantas até a $r$-ésima? | [binomial negativa](/conceitos/distribuicao-binomial-negativa) |

> [!atencao] As repetições precisam obedecer
>
> O tijolo só empilha se $p$ for **o mesmo** em todas as tentativas e se elas forem **independentes**. Um cobrador de pênaltis cansado no quinto chute não é a mesma Bernoulli do primeiro.

> [!sim] Onde ela está sem avisar
>
> A previsão “70% de chance de chuva”, a resposta de um classificador, a vida ou a morte de um paciente em um estudo. A [regressão logística](/conceitos/regressao-logistica-em-formulas) nada mais é do que uma Bernoulli cujo $p$ depende dos dados.

## Treine

**1.** Qual $p$ dá variância $0{,}25$?

> [!resposta] Ver a resposta
>
> $p(1 - p) = 0{,}25$ vira $p^2 - p + 0{,}25 = 0$.
>
> $$
> (p - 0{,}5)^2 = 0 \quad\Rightarrow\quad p = 0{,}5
> $$
>
> É a maior variância possível.

**2.** Se $\text{Var}(X) = 0{,}21$, quanto pode valer $p$?

> [!resposta] Ver a resposta
>
> $p - p^2 = 0{,}21$, ou $p^2 - p + 0{,}21 = 0$.
>
> $\Delta = 1 - 0{,}84 = 0{,}16$, com raiz $0{,}4$.
>
> $$
> p = \frac{1 \pm 0{,}4}{2}
> $$
>
> **$0{,}3$ ou $0{,}7$**. Prova: $0{,}3 \cdot 0{,}7 = 0{,}21$.

**3.** De 200 pessoas, a soma das respostas (1 = sim) deu 58. Proporção de sim?

> [!resposta] Ver a resposta
>
> A proporção é a média dos zeros e uns:
>
> $$
> \frac{58}{200} = \frac{29}{100} = 29\%
> $$
