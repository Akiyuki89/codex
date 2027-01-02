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

```conta
Como ver que $(1, 2)$ e $(3, 5)$ são LI
a\,(1, 2) + b\,(3, 5) = (0, 0) | procure uma mistura que dê zero
a + 3b = 0 \quad 2a + 5b = 0 | uma equação por coordenada
a = -3b | isole o $a$ na primeira
-6b + 5b = 0 \;\Rightarrow\; b = 0 | troque na segunda: $-b = 0$
a = -3 \cdot 0 = 0 | só a mistura com **todas** as medidas zero dá zero: LI
```

```conta
A mesma conta em $(1, 2)$ e $(3, 6)$
a + 3b = 0 \quad 2a + 6b = 0 | uma equação por coordenada
a = -3b | isole o $a$
-6b + 6b = 0 \;\Rightarrow\; 0 = 0 | a segunda não exige nada: $b$ fica livre
b = 1, \; a = -3 | uma escolha que não é zero
-3\,(1, 2) + 1\,(3, 6) = (0, 0) | há outro jeito de dar zero: LD
```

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

```conta
Por que as duas definições dizem o mesmo
a\vec{u} + b\vec{v} + c\vec{w} = \vec{0} | uma mistura que dá zero, com algum número diferente de zero, digamos o $c$
c\vec{w} = -a\vec{u} - b\vec{v} | passe os outros dois para a direita
\vec{w} = -\frac{a}{c}\vec{u} - \frac{b}{c}\vec{v} | divida por $c$, que não é zero: $\vec{w}$ é **mistura** dos outros
\vec{w} = p\vec{u} + q\vec{v} | agora a volta: suponha que $\vec{w}$ é mistura
p\vec{u} + q\vec{v} - 1\vec{w} = \vec{0} | passe $\vec{w}$: a mistura dá zero, e o $-1$ não é zero
```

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

---

```conta
A mesma resposta, como passeio que volta ao zero
2\,(1, 0, 2) + 3\,(0, 1, 1) = (2, 3, 7) | $2 + 0$, $0 + 3$ e $4 + 3$
2\,\vec{v}_1 + 3\,\vec{v}_2 - 1\,\vec{v}_3 | passe o terceiro para o mesmo lado
= (2 + 0 - 2,\; 0 + 3 - 3,\; 4 + 3 - 7) | some coordenada por coordenada
= (0, 0, 0) | as medidas $2$, $3$ e $-1$ não são zero: LD
```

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

```conta
Várias receitas para o mesmo vetor
(1, 0), \; (0, 1), \; (1, 1) | três setas no plano: uma sobra
1\,(1, 0) + 1\,(0, 1) - 1\,(1, 1) = (0, 0) | o passeio que volta ao zero
3\,(1, 0) + 5\,(0, 1) + 0\,(1, 1) = (3, 5) | uma receita para $(3, 5)$
4\,(1, 0) + 6\,(0, 1) - 1\,(1, 1) = (3, 5) | a mesma receita mais o passeio: outra
0\,(1, 0) + 2\,(0, 1) + 3\,(1, 1) = (3, 5) | tirando o passeio três vezes: mais uma
```

## Fora dos números

**Em um cadastro:** idade e ano de nascimento são a mesma informação. Preço, quantidade e total: o terceiro depende dos outros dois, embora não de um jeito linear.

**Em estatística,** colunas quase dependentes atrapalham o [ajuste de uma reta](/conceitos/ajustar-uma-reta-aos-dados): o computador não sabe a qual delas dar o crédito.

## Treine

**1.** $(2, -1)$ e $(-4, 2)$.

> [!resposta] Ver a resposta
>
> $-4 \div 2 = -2$ e $2 \div (-1) = -2$: a mesma razão nas duas casas.
>
> O segundo é $-2$ vezes o primeiro: **LD**. De fato, $2\,(2, -1) + 1\,(-4, 2) = (0, 0)$.

**2.** Quatro vetores quaisquer em $\mathbb{R}^3$.

> [!resposta] Ver a resposta
>
> Procurar $a\vec{v}_1 + b\vec{v}_2 + c\vec{v}_3 + d\vec{v}_4 = \vec{0}$ dá 3 equações, uma por coordenada, com 4 letras.
>
> Sobra pelo menos $4 - 3 = 1$ letra livre: há solução que não é zero.
>
> **LD**, sempre.

**3.** Os polinômios $1$, $x$ e $1 + 2x$.

> [!resposta] Ver a resposta
>
> O terceiro é mistura dos outros: $1 \cdot 1 + 2 \cdot x = 1 + 2x$.
>
> Em forma de zero: $1 \cdot (1) + 2 \cdot (x) - 1 \cdot (1 + 2x) = 0$.
>
> **LD**.
