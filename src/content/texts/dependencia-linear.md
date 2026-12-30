> [!definicao]
>
> Vetores são **linearmente dependentes** (LD) quando um deles é [combinação linear](/conceitos/combinacao-linear) dos outros. São **linearmente independentes** (LI) quando nenhum é. A forma exata da independência:

$$
a_1\vec{v}_1 + a_2\vec{v}_2 + \dots + a_k\vec{v}_k = \vec{0} \;\;\Rightarrow\;\; \text{todos os } a_i = 0
$$

> [!analogia] Instruções repetidas
>
> “Ande 3 para o norte.” “Ande 4 para o leste.” Duas informações. “E ande 5 para o nordeste, ali naquele ângulo.” Essa terceira não diz nada novo: as duas primeiras já levavam lá. Ela **depende** das outras. Já “suba 2 andares” é novidade: nenhuma combinação de norte e leste sobe um andar.

```figura
titulo: A terceira traz novidade?
plano: -3.4 4 -2.4 3.4
altura: igual
eixos: nenhum
controle: h 0 2.4 0 0.2
leitura: terceiro vetor (1.2, 1.4, {h}): com altura 0 ele sobra, com altura diferente de 0 é novidade
superficie3 neutro: u v 0 -2.2 2.2 -2.2 2.2
seta3 verde: 0 0 0 2 0 0
seta3 lilas: 0 0 0 0 2 0
seta3 ambar: 0 0 0 1.2 1.4 h
tracejado3 neutro: 1.2 1.4 0 1.2 1.4 h
```

## Com dois e com três

| Vetores | São LD quando |
| --- | --- |
| um | é o zero |
| dois | são **paralelos** |
| três, em 3D | estão no **mesmo plano** |

$(1, 2)$ e $(3, 6)$: LD, o segundo é o triplo. $(1, 2)$ e $(3, 5)$: LI.

## O círculo que se fecha

A definição com zero parece estranha. Veja o desenho por trás: uma mistura que dá zero é um **passeio que volta ao começo**.

```figura
titulo: Um passeio que volta para casa
plano: -1 6 -1 4.4
altura: igual
passo: Dois vetores não paralelos: não há como voltar.
seta verde: 0 0 4 1
seta lilas: 4 1 5 4
passo: Com um terceiro que os fecha, os três são dependentes.
seta verde: 0 0 4 1 | u
seta lilas: 4 1 5 4 | v
seta ambar: 5 4 0 0 | w
```

Se é possível voltar sem que todos os passos tenham tamanho zero, algum dos vetores “desfaz” os outros, e portanto é feito deles. Na figura, $\vec{u} + \vec{v} + \vec{w} = \vec{0}$, logo $\vec{w} = -\vec{u} - \vec{v}$.

> [!nao] A mistura zero sempre dá zero
>
> $0\vec{u} + 0\vec{v} = \vec{0}$ vale para **quaisquer** vetores e não prova nada. A pergunta é se existe **outro** jeito.

## Um exemplo

**$(1, 0, 2)$, $(0, 1, 1)$ e $(2, 3, 7)$.**

### 1. Tente fazer o terceiro

$a(1, 0, 2) + b(0, 1, 1)$

### 2. As duas primeiras casas

$a = 2$ e $b = 3$

### 3. A terceira casa

$2 \cdot 2 + 3 = 7$ ✓

### 4. Conclusão

**LD**: ele sobra

O [tópico seguinte](/conceitos/como-testar-independencia-linear) mostra um teste que funciona sem tentativa.

## Regras rápidas

- O vetor **nulo** no conjunto: LD, sempre.
- Um **repetido**, ou múltiplo de outro: LD.
- **Mais vetores que coordenadas**: LD. Três setas no plano sempre têm uma de sobra.
- Tirar um vetor de um conjunto LI: continua LI.
- Acrescentar um a um conjunto LD: continua LD.

> [!nao] Dois a dois não basta
>
> $(1, 0)$, $(0, 1)$ e $(1, 1)$: nenhum par é paralelo, e os três são LD. É preciso olhar o conjunto **inteiro**.

> [!sim] “Sobra” não aponta o culpado
>
> Na figura do passeio, qualquer um dos três pode ser tirado: cada um é feito dos outros dois. Dependência é defeito do **grupo**, e não de um vetor.

## Por que se quer independência

Com vetores LI, cada resultado tem **uma só** receita. Com LD, há infinitas: some à receita qualquer passeio que volte ao zero. É a diferença entre um endereço único e uma casa com vários endereços. As colunas de uma matriz são LI exatamente quando $A\vec{x} = \vec{b}$ **não** pode ter duas respostas.

## Fora dos números

**Em um cadastro:** idade e ano de nascimento são a mesma informação. Preço, quantidade e total: o terceiro depende dos outros dois, embora não de um jeito linear.

**Em estatística,** colunas quase dependentes atrapalham o [ajuste de uma reta](/conceitos/ajustar-uma-reta-aos-dados): o computador não sabe a qual delas dar o crédito.

## Treine

**1.** $(2, -1)$ e $(-4, 2)$.

> [!resposta] Ver a resposta
>
> **LD**: o segundo é $-2$ vezes o primeiro.

**2.** Quatro vetores quaisquer em $\mathbb{R}^3$.

> [!resposta] Ver a resposta
>
> **LD**, sempre: há mais vetores que coordenadas.

**3.** Os polinômios $1$, $x$ e $1 + 2x$.

> [!resposta] Ver a resposta
>
> **LD**: o terceiro é $1 \cdot 1 + 2 \cdot x$.
