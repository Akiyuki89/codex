> [!definicao]
>
> As **propriedades das combinações** são igualdades que valem para todo $n$ e $p$. Todas têm uma história de escolher gente por trás.

> [!analogia] O carro de cinco lugares
>
> São 7 amigos e cabem 5. Você pode escolher quem **vai**: 5 nomes. Ou escolher quem **fica**: 2 nomes. É a mesma decisão, então o número de jeitos é igual. Prefira a conta menor.

```figura
titulo: A linha 8 é um espelho
plano: -0.8 8.8 -8 82
altura: 250
eixos: x
marcas: 1 0
controle: p 0 8 3 1
leitura: C(8, {p}) = C(8, {8-p}) = {fat(8)/(fat(p)*fat(8-p))}
retangulos neutro: fat(8)/(fat(x)*fat(8-x)) -0.5 8.5 9 0.5
retangulos verde: fat(8)/(fat(x)*fat(8-x)) p-0.5 p+0.5 1 0.5
retangulos lilas: fat(8)/(fat(x)*fat(8-x)) 8-p-0.5 8-p+0.5 1 0.5
```

## 1. As pontas

$$
\binom{n}{0} = 1 \qquad \binom{n}{n} = 1 \qquad \binom{n}{1} = n
$$

Há um só jeito de não levar ninguém, e um só de levar todos.

## 2. Complementares

$$
\binom{n}{p} = \binom{n}{n-p}
$$

**Exemplo:** $\binom{50}{48} = \binom{50}{2} = \frac{50 \cdot 49}{2} = 1225$. Pela conta original seriam 48 fatores em cima.

## 3. Relação de Stifel

$$
\binom{n}{p} + \binom{n}{p+1} = \binom{n+1}{p+1}
$$

**Por quê:** chega um novato na turma, a Zoe. Os grupos de $p+1$ na turma nova ou têm a Zoe (faltam $p$ entre os antigos) ou não têm (são $p+1$ entre os antigos). Some os dois casos. É ela que monta o [triângulo de Pascal](/conceitos/triangulo-de-pascal).

**Exemplo:** $\binom{6}{2} + \binom{6}{3} = 15 + 20 = 35 = \binom{7}{3}$ ✓

## 4. Soma da linha

$$
\binom{n}{0} + \binom{n}{1} + \cdots + \binom{n}{n} = 2^n
$$

**Por quê:** cada um dos $n$ ingredientes entra ou não entra. São 2 opções para cada: $2^n$ pizzas. Contar por tamanho dá a mesma coisa.

**Exemplo:** com 5 ingredientes, $1 + 5 + 10 + 10 + 5 + 1 = 32$.

## 5. Tirar o capitão

$$
p\binom{n}{p} = n\binom{n-1}{p-1}
$$

**Por quê:** escolher o time e depois o capitão dele, ou escolher o capitão e depois completar o time.

## 6. Vandermonde

$$
\binom{m+n}{r} = \sum_{k=0}^{r} \binom{m}{k}\binom{n}{r-k}
$$

**Por quê:** para tirar $r$ pessoas de $m$ mulheres e $n$ homens, some os casos com 0, 1, 2... mulheres.

> [!atencao] Igualdade com duas soluções
>
> Se $\binom{10}{x} = \binom{10}{3}$, então $x = 3$ **ou** $x = 7$. Quem esquece o complementar perde metade da resposta.

## Treine

**1.** Calcule $\binom{100}{98}$.

> [!resposta] Ver a resposta
>
> $\binom{100}{2} = 4950$.

**2.** Com 6 opcionais, quantos carros diferentes a loja pode montar?

> [!resposta] Ver a resposta
>
> $2^6 = 64$, contando o sem nada.

**3.** Resolva $\binom{12}{x} = \binom{12}{x+2}$.

> [!resposta] Ver a resposta
>
> $x + (x + 2) = 12$: $x = 5$.
