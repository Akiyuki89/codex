> [!definicao]
>
> Uma **combinação linear** de vetores é multiplicar cada um por um número e **somar** os resultados:

$$
\vec{w} = a\,\vec{u} + b\,\vec{v}
$$

Os números $a$ e $b$ são os **coeficientes**.

> [!analogia] Misturar tintas
>
> Com vermelho e amarelo você faz laranja. Muda a medida e o laranja muda. Mas **nunca** sai azul, por mais que você tente. Uma combinação linear é a mistura: os vetores são as tintas, os coeficientes são as medidas. E a pergunta que importa é: que cores **dá para fazer** com estas latas?

```figura
titulo: Um tanto de u, um tanto de v
plano: -6 6 -4.6 4.6
altura: igual
controle: a -2 2 1 0.25
controle: b -2 2 1 0.25
leitura: {a}·(2, 1) + {b}·(−1, 2) = ({2*a-b}; {a+2*b})
seta neutro: 0 0 2 1
seta neutro: 0 0 -1 2
seta verde: 0 0 2*a a
seta lilas: 2*a a 2*a-b a+2*b
seta ambar: 0 0 2*a-b a+2*b
```

Dois botões, e a ponta âmbar vai a **qualquer lugar** do plano. Tente levá-la a $(1, 3)$.

## Fazer a mistura

**$2\,(1, 3) - 4\,(2, 0) + (5, -1)$.**

### 1. Estique cada um

$(2, 6)$, $(-8, 0)$, $(5, -1)$

### 2. Some os x

$2 - 8 + 5 = -1$

### 3. Some os y

$6 + 0 - 1 = 5$

### 4. Resultado

$(-1, 5)$

## Descobrir a receita

A pergunta ao contrário é a que mais aparece. **Quanto de $(2, 1)$ e quanto de $(-1, 2)$ dá $(4, 7)$?**

$$
a\,(2, 1) + b\,(-1, 2) = (4, 7)
$$

Cada coordenada vira uma equação:

$$
2a - b = 4 \qquad a + 2b = 7
$$

Resolvendo, $a = 3$ e $b = 2$. Confira: $(6, 3) + (-2, 4) = (4, 7)$.

> [!sim] Esta é a ideia mais importante do módulo
>
> Todo **sistema de equações** é uma receita a descobrir: que mistura das colunas dá o vetor da direita? Guarde esta frase. Ela volta em cada submódulo.

## O que dá para alcançar

| Você tem | Alcança |
| --- | --- |
| uma seta | uma reta |
| duas setas paralelas | a mesma reta |
| duas não paralelas | um plano |
| três fora do mesmo plano | o espaço |

A segunda linha é a que pega: a segunda seta **não acrescentou nada**. É como ter duas latas da mesma tinta. O conjunto de tudo o que se alcança tem nome, [conjunto gerador](/conceitos/conjunto-gerador), e a lata repetida também: [dependência linear](/conceitos/dependencia-linear).

> [!nao] Receita impossível
>
> Tente fazer $(1, 0)$ com $(1, 2)$ e $(2, 4)$. Seria $a + 2b = 1$ e $2a + 4b = 0$. A segunda diz $a + 2b = 0$. Contradição: **não dá**. As duas setas são paralelas, e $(1, 0)$ está fora da linha delas.

## Com pesos que somam 1

Se $a + b = 1$ e nenhum é negativo, a mistura cai **no segmento** entre os dois vetores. É a média com pesos de [dividir um segmento](/conceitos/dividir-um-segmento). Com três vetores, cai dentro do triângulo.

## Onde você já fez isto

- **Cor na tela:** todo ponto é $r \cdot$ vermelho $+\, g \cdot$ verde $+\, b \cdot$ azul.
- **Som:** uma nota de violão é uma mistura de ondas puras. É a [série de Fourier](/conceitos/series-de-fourier).
- **Nota final:** $0,4 \cdot$ prova $+\, 0,6 \cdot$ trabalho.
- **Coordenadas:** $(4, 7)$ sempre foi $4\,\vec{i} + 7\,\vec{j}$.

## Treine

**1.** $3\,(1, 0) - 2\,(0, 1)$.

> [!resposta] Ver a resposta
>
> $(3, -2)$.

**2.** Escreva $(5, 1)$ como mistura de $(1, 1)$ e $(1, -1)$.

> [!resposta] Ver a resposta
>
> $a + b = 5$ e $a - b = 1$: $a = 3$, $b = 2$.

**3.** $(3, 7)$ é mistura de $(1, 2)$ e $(2, 4)$?

> [!resposta] Ver a resposta
>
> **Não**: as misturas são múltiplos de $(1, 2)$, e $\frac{7}{3} \neq 2$.
