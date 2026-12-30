> [!definicao]
>
> Dois vetores são **ortogonais** quando $\langle \vec{u}, \vec{v} \rangle = 0$. Escreve-se $\vec{u} \perp \vec{v}$. Um **conjunto ortogonal** é aquele em que todos os pares são ortogonais.

> [!analogia] Os botões da mesa de som
>
> Em uma mesa bem feita, o botão do grave só mexe no grave. Você ajusta um e depois o outro, sem voltar atrás. Em uma mal feita, girar o grave estraga o agudo, e você fica preso, corrigindo sem parar. Direções ortogonais são botões que **não se atrapalham**.

```figura
titulo: Pitágoras com três catetos
plano: -3.6 4 -2.2 3.6
altura: igual
eixos: nenhum
vista: 25 22
controle: a 0.5 2.5 2 0.25
controle: b 0.5 2.5 2 0.25
controle: c 0.5 2.5 1.5 0.25
leitura: {a}² + {b}² + {c}² = {a^2+b^2+c^2}   diagonal = {raiz(a^2+b^2+c^2)}
seta3 verde: 0 0 0 a 0 0
seta3 lilas: a 0 0 a b 0
seta3 neutro: a b 0 a b c
seta3 ambar: 0 0 0 a b c
tracejado3 neutro: 0 0 0 a b 0
```

## Em mais dimensões

**$(1, 2, -1, 3)$ e $(4, -1, 5, 1)$:** $4 - 2 - 5 + 3 = 0$. São ortogonais em $\mathbb{R}^4$. Não dá para ver, e dá para garantir.

## Pitágoras geral

Se $\vec{v}_1, \dots, \vec{v}_k$ são ortogonais entre si:

$$
\lVert \vec{v}_1 + \dots + \vec{v}_k \rVert^2 = \lVert \vec{v}_1 \rVert^2 + \dots + \lVert \vec{v}_k \rVert^2
$$

Os termos cruzados são todos zero e somem. Em estatística, o mesmo teorema se chama “a variância da soma é a soma das variâncias”, para coisas sem relação entre si.

## Ortogonais são independentes

Suponha $a\vec{u} + b\vec{v} + c\vec{w} = \vec{0}$, com os três ortogonais e não nulos. Faça o produto interno dos dois lados com $\vec{u}$:

$$
a\,\lVert \vec{u} \rVert^2 + 0 + 0 = 0 \;\Rightarrow\; a = 0
$$

O mesmo com $\vec{v}$ e $\vec{w}$. Todos zero: [independentes](/conceitos/dependencia-linear). Sem escalonar nada.

> [!nao] A volta não vale
>
> $(1, 0)$ e $(1, 1)$ são independentes e **não** são ortogonais. Ortogonal é a versão mais forte: independente **e** em ângulo reto.

> [!sim] Limite de lugares
>
> Em $\mathbb{R}^n$ cabem no máximo $n$ vetores não nulos ortogonais entre si. No plano, dois. No espaço, três.

## Separar uma mistura

**$\vec{w} = (7, 4)$ é mistura de $\vec{u} = (2, 1)$ e $\vec{v} = (-1, 2)$. Quanto de cada?** Eles são ortogonais, então:

### 1. Quanto de u

$\frac{\vec{w} \cdot \vec{u}}{\vec{u} \cdot \vec{u}} = \frac{18}{5} = 3,6$

### 2. Quanto de v

$\frac{\vec{w} \cdot \vec{v}}{\vec{v} \cdot \vec{v}} = \frac{1}{5} = 0,2$

### 3. Confira

$(7,2 - 0,2;\; 3,6 + 0,4) = (7, 4)$ ✓

Cada coeficiente saiu **sozinho**, sem sistema. Se os vetores não fossem ortogonais, isso daria errado.

## Quase ortogonais

Em dimensões altas acontece algo que a intuição não espera: vetores **ao acaso** são quase ortogonais. Em 1000 dimensões, o ângulo entre dois sorteados fica quase sempre entre 85° e 95°. É espaço demais para que se encontrem. Isso permite a um modelo de linguagem guardar muito mais assuntos do que tem de coordenadas.

## Onde aparece

- **Celular:** aparelhos vizinhos usam códigos ortogonais, e a antena separa um do outro com produtos internos.
- **[Som](/conceitos/produto-interno-de-funcoes):** ondas de frequências diferentes são ortogonais.
- **Experimentos:** um bom plano de testes muda os fatores em direções ortogonais, para saber qual deles fez efeito.

## Treine

**1.** Para que $k$ os vetores $(k, 2, 1)$ e $(3, -1, 5)$ são ortogonais?

> [!resposta] Ver a resposta
>
> $3k - 2 + 5 = 0$: $k = -1$.

**2.** $\vec{u} \perp \vec{v}$, com tamanhos 5 e 12. Tamanho de $\vec{u} - \vec{v}$?

> [!resposta] Ver a resposta
>
> $13$.

**3.** Um vetor ortogonal a si mesmo?

> [!resposta] Ver a resposta
>
> Só o **zero**.
