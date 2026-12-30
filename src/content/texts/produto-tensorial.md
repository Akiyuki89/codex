> [!definicao]
>
> O **produto tensorial** (ou externo) de $\vec{u}$ e $\vec{v}$ é a tabela com **todos** os produtos:

$$
(\vec{u} \otimes \vec{v})_{ij} = u_iv_j \qquad\text{ou}\qquad \vec{u}\,\vec{v}^{\,T}
$$

> [!analogia] A tabuada
>
> Ponha 1, 2, 3 na lateral e 1, 2, 3 em cima. Em cada casa, o produto dos dois. A tabuada **é** um produto tensorial. Ela guarda todos os encontros possíveis, sem somar nenhum.

```figura
titulo: Lateral vezes topo
plano: -1.4 6.8 -0.6 5.6
altura: igual
eixos: nenhum
retangulo verde: -1 2.4 1 1.2 | 2
retangulo verde: -1 1.2 1 1.2 | 1
retangulo verde: -1 0 1 1.2 | 3
retangulo lilas: 0.4 4 1.5 1 | 1
retangulo lilas: 1.9 4 1.5 1 | 4
retangulo lilas: 3.4 4 1.5 1 | 0
retangulo lilas: 4.9 4 1.5 1 | 2
retangulo ambar: 0.4 2.4 1.5 1.2 | 2
retangulo ambar: 1.9 2.4 1.5 1.2 | 8
retangulo ambar: 3.4 2.4 1.5 1.2 | 0
retangulo ambar: 4.9 2.4 1.5 1.2 | 4
retangulo ambar: 0.4 1.2 1.5 1.2 | 1
retangulo ambar: 1.9 1.2 1.5 1.2 | 4
retangulo ambar: 3.4 1.2 1.5 1.2 | 0
retangulo ambar: 4.9 1.2 1.5 1.2 | 2
retangulo ambar: 0.4 0 1.5 1.2 | 3
retangulo ambar: 1.9 0 1.5 1.2 | 12
retangulo ambar: 3.4 0 1.5 1.2 | 0
retangulo ambar: 4.9 0 1.5 1.2 | 6
```

## Três produtos de vetores

| Produto | Dá | Ordem |
| --- | --- | --- |
| [interno](/conceitos/produto-interno) | um número | 0 |
| [vetorial](/conceitos/produto-vetorial) | um vetor (só 3D) | 1 |
| tensorial | uma matriz | 2 |

O interno é a soma da **diagonal** do tensorial. O vetorial sai das diferenças entre casas espelhadas. O tensorial guarda tudo, e os outros dois são resumos dele.

## Reconhecer

**$\begin{pmatrix} 6 & 9 \\ 4 & 6 \end{pmatrix}$ é um produto tensorial?**

### 1. As linhas são múltiplas?

$(6, 9)$ e $(4, 6)$: razão $1,5$ ✓

### 2. O topo

$(2, 3)$

### 3. A lateral

$(3, 2)$

### 4. Confira

$3 \cdot 2 = 6$, $3 \cdot 3 = 9$, $2 \cdot 2 = 4$, $2 \cdot 3 = 6$ ✓

Em geral: é produto simples quando o [posto](/conceitos/posto-de-uma-matriz) é 1.

> [!nao] Nem toda tabela é um produto
>
> $\begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix}$ tem posto 2: não existe lateral e topo que a gerem. É preciso **somar** dois produtos. Somas de produtos dão todas as tabelas.

## O espaço de todas

As somas de produtos $\vec{u} \otimes \vec{v}$ formam o espaço $U \otimes V$. As dimensões se **multiplicam**: $3 \times 4 = 12$. Compare com a soma direta, em que se somam: $3 + 4 = 7$.

Repetindo, $\vec{u} \otimes \vec{v} \otimes \vec{w}$ é uma caixa de ordem 3.

## Independência é produto

Um dado e uma moeda não se influenciam. A tabela de chances conjuntas é o produto tensorial das duas listas: $P(i, j) = p_iq_j$, com posto 1. Se a tabela **não** tem posto 1, há relação entre as coisas. É uma definição de independência que se vê no papel.

> [!sim] Emaranhamento
>
> Dois [qubits](/conceitos/matrizes-hermitianas-e-unitarias) independentes são um produto $\vec{a} \otimes \vec{b}$. Mas há estados que **não** são produto nenhum, como a identidade do aviso acima. Nesses, não faz sentido falar do estado de um deles sozinho. É o famoso emaranhamento, e ele é, na matemática, só isto: posto maior que 1.

## Regras

- $(a\vec{u}) \otimes \vec{v} = \vec{u} \otimes (a\vec{v}) = a(\vec{u} \otimes \vec{v})$.
- $(\vec{u} + \vec{w}) \otimes \vec{v} = \vec{u} \otimes \vec{v} + \vec{w} \otimes \vec{v}$.
- $(\vec{u} \otimes \vec{v})\vec{x} = (\vec{v} \cdot \vec{x})\,\vec{u}$.

A terceira explica a [projeção](/conceitos/projecao-como-matriz): $\hat{u} \otimes \hat{u}$ aplicado em $\vec{x}$ mede a sombra e a põe na direção de $\hat{u}$.

> [!nao] Só um fator recebe o número
>
> $2(\vec{u} \otimes \vec{v})$ não é $2\vec{u} \otimes 2\vec{v}$, que seria 4 vezes.

## Tensorial ou Kronecker?

São a mesma ideia. O [Kronecker](/conceitos/produto-de-kronecker) já entrega o resultado **arrumado** em uma matriz grande. O tensorial guarda os índices separados.

## Treine

**1.** $(1, 2) \otimes (3, 5)$.

> [!resposta] Ver a resposta
>
> $\begin{pmatrix} 3 & 5 \\ 6 & 10 \end{pmatrix}$.

**2.** Dimensão de $\mathbb{R}^5 \otimes \mathbb{R}^6$.

> [!resposta] Ver a resposta
>
> $30$.

**3.** $\begin{pmatrix} 0,06 & 0,14 \\ 0,24 & 0,56 \end{pmatrix}$ são chances conjuntas. Os dois eventos são independentes?

> [!resposta] Ver a resposta
>
> **Sim**: $(0,2;\; 0,8) \otimes (0,3;\; 0,7)$.
