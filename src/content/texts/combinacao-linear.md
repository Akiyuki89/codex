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

```conta
Achar as medidas $a$ e $b$
b = 2a - 4 | isole $b$ na primeira: passe $b$ para a direita e 4 para a esquerda
a + 2(2a - 4) = 7 | ponha essa conta no lugar de $b$, na segunda
a + 4a - 8 = 7 | o 2 multiplica os dois de dentro
5a = 15 | junte os $a$ e passe o 8 somando
a = 3 | divida por 5
b = 2 \cdot 3 - 4 = 2 | volte à primeira linha com $a = 3$
```

```conta
Conferir a receita
3\,(2, 1) + 2\,(-1, 2) | use as medidas encontradas
= (6, 3) + (-2, 4) | estique cada vetor
= (4, 7) | some: $6 - 2 = 4$ e $3 + 4 = 7$
```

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

Há receitas impossíveis. Tente fazer $(1, 0)$ com $(1, 2)$ e $(2, 4)$:

```conta
Uma receita que não existe
a\,(1, 2) + b\,(2, 4) = (1, 0) | a pergunta, com medidas desconhecidas
a + 2b = 1 | primeira coordenada
2a + 4b = 0 | segunda coordenada
a + 2b = 0 | divida a segunda equação por 2
\erro{1 = 0} | a mesma soma $a + 2b$ teria de valer 1 e 0 ao mesmo tempo
```

> [!nao] Receita impossível
>
> A contradição avisa: **não dá**. As duas setas são paralelas, e $(1, 0)$ está fora da linha delas.

## Com pesos que somam 1

Se $a + b = 1$ e nenhum é negativo, a mistura cai **no segmento** entre os dois vetores. Veja por quê:

```conta
Por que cai no segmento
\vec{w} = a\,\vec{u} + b\,\vec{v} | a mistura
= (1 - b)\,\vec{u} + b\,\vec{v} | como $a + b = 1$, troque $a$ por $1 - b$
= \vec{u} - b\,\vec{u} + b\,\vec{v} | o $\vec{u}$ multiplica os dois de dentro
= \vec{u} + b\,(\vec{v} - \vec{u}) | saia de $\vec{u}$ e ande a fração $b$ do caminho até $\vec{v}$
```

```conta
Com números: 30% de um, 70% do outro
\vec{u} = (0, 0) \qquad \vec{v} = (10, 20) | as duas pontas
0,3\,(0, 0) + 0,7\,(10, 20) = (7, 14) | os pesos somam 1
\frac{7}{10} = \frac{14}{20} = 0,7 | andou 70% do caminho nas duas direções: está no segmento
```

É a média com pesos de [dividir um segmento](/conceitos/dividir-um-segmento). Com três vetores, cai dentro do triângulo.

## Onde você já fez isto

- **Cor na tela:** todo ponto é $r \cdot$ vermelho $+\, g \cdot$ verde $+\, b \cdot$ azul.
- **Som:** uma nota de violão é uma mistura de ondas puras. É a [série de Fourier](/conceitos/series-de-fourier).
- **Nota final:** $0,4 \cdot$ prova $+\, 0,6 \cdot$ trabalho.
- **Coordenadas:** $(4, 7)$ sempre foi $4\,\vec{i} + 7\,\vec{j}$.

## Treine

**1.** $3\,(1, 0) - 2\,(0, 1)$.

> [!resposta] Ver a resposta
>
> Estique: $3\,(1, 0) = (3, 0)$ e $-2\,(0, 1) = (0, -2)$.
>
> Some: $(3 + 0,\; 0 - 2) = (3, -2)$.
>
> Resultado: **$(3, -2)$**.

**2.** Escreva $(5, 1)$ como mistura de $(1, 1)$ e $(1, -1)$.

> [!resposta] Ver a resposta
>
> Pelas coordenadas: $a + b = 5$ e $a - b = 1$.
>
> Some as duas: $2a = 6$, então $a = 3$. Na primeira, $3 + b = 5$ dá $b = 2$.
>
> Confira: $3\,(1, 1) + 2\,(1, -1) = (3, 3) + (2, -2) = (5, 1)$.

**3.** $(3, 7)$ é mistura de $(1, 2)$ e $(2, 4)$?

> [!resposta] Ver a resposta
>
> Como $(2, 4) = 2\,(1, 2)$, toda mistura é $a\,(1, 2) + 2b\,(1, 2) = (a + 2b)\,(1, 2)$: um múltiplo de $(1, 2)$.
>
> Em um múltiplo de $(1, 2)$, a segunda coordenada é o dobro da primeira. Em $(3, 7)$, o dobro de 3 é 6, e não 7.
>
> **Não** é mistura.
