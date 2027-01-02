> [!definicao]
>
> Soma de vetores e multiplicação por número seguem **oito propriedades**. São as mesmas da aritmética comum, e é graças a elas que se resolve equação com vetor do jeito de sempre.

> [!analogia] As regras do trânsito em outra cidade
>
> Você viaja e aluga um carro. Sorte: lá também se para no vermelho. Tudo o que você sabe dirigir continua valendo. Vetores são outra cidade, e estas oito regras são a boa notícia: a álgebra que você já sabe **serve aqui também**.

```figura
titulo: Agrupar de outro jeito não muda a chegada
plano: -0.6 8 -0.6 6
altura: igual
passo: Três passos em fila: u, v e w.
seta verde: 0 0 3 0.5 | u @ 2.3 0.85
seta lilas: 3 0.5 4 3 | v @ 4 1.6
seta neutro: 4 3 7 5 | w @ 5.9 3.7
passo: Junte u com v primeiro, depois w.
seta neutro: 0 0 3 0.5
seta neutro: 3 0.5 4 3
seta verde: 0 0 4 3 | u + v @ 1.4 1.8
seta lilas: 4 3 7 5 | w @ 5.9 3.7
passo: Ou junte v com w antes. A chegada é a mesma.
seta verde: 0 0 3 0.5 | u @ 2.3 0.85
seta neutro: 3 0.5 4 3
seta neutro: 4 3 7 5
seta lilas: 3 0.5 7 5 | v + w @ 5.8 2.4
seta ambar: 0 0 7 5 | u + v + w @ 2.6 2.9
```

## As quatro da soma

| Nome | Regra |
| --- | --- |
| comutativa: a ordem é livre | $\vec{u} + \vec{v} = \vec{v} + \vec{u}$ |
| associativa: o grupo é livre | $(\vec{u} + \vec{v}) + \vec{w} = \vec{u} + (\vec{v} + \vec{w})$ |
| neutro: parado não muda | $\vec{v} + \vec{0} = \vec{v}$ |
| oposto: ida e volta | $\vec{v} + (-\vec{v}) = \vec{0}$ |

## As quatro do número

| Nome | Regra |
| --- | --- |
| distribui no vetor | $k(\vec{u} + \vec{v}) = k\vec{u} + k\vec{v}$ |
| distribui no número | $(k + m)\vec{v} = k\vec{v} + m\vec{v}$ |
| associa os números | $k(m\vec{v}) = (km)\vec{v}$ |
| um não muda | $1\vec{v} = \vec{v}$ |

A terceira diz: esticar 2 vezes e depois 3 é esticar **6** de uma vez.

## Por que valem

Porque cada componente é um número comum, e número comum já obedece. Veja a prova da primeira:

```conta
A ordem da soma é livre
\vec{u} + \vec{v} = (a + c,\; b + d) | some componente com componente
= (c + a,\; d + b) | com números comuns, $a + c = c + a$
= \vec{v} + \vec{u} | e isso é a soma na outra ordem
```

E a da distributiva, que é a mais usada:

```conta
O número entra no parêntese
k(\vec{u} + \vec{v}) = k\,(a + c,\; b + d) | primeiro a soma
= (ka + kc,\; kb + kd) | multiplique cada componente: distributiva dos números
= (ka, kb) + (kc, kd) | separe em duas setas
= k\vec{u} + k\vec{v} | cada uma é $k$ vezes a seta original
```

Com números: $2\,[(1, 3) + (4, -1)] = 2\,(5, 2) = (10, 4)$. Pelo outro caminho, $(2, 6) + (8, -2) = (10, 4)$. Igual.

Todas as oito saem desse jeito: abra em componentes e use a regra dos números.

## Para que servem: resolver equação

**Ache $\vec{x}$ em $2\vec{x} + (1, 3) = (7, -5)$.**

### 1. Passe para o outro lado

$2\vec{x} = (7, -5) - (1, 3)$

### 2. Subtraia

$2\vec{x} = (6, -8)$

### 3. Divida por 2

$\vec{x} = (3, -4)$

Você fez isso sem pensar, como se fosse $2x + 1 = 7$. Só pôde porque as oito regras valem.

## Simplificar

```conta
Juntar antes de abrir
3(\vec{u} - 2\vec{v}) + 2(\vec{u} + 3\vec{v}) | a expressão inteira
= 3\vec{u} - 6\vec{v} + 2\vec{u} + 6\vec{v} | cada número entra no seu parêntese
= 3\vec{u} + 2\vec{u} | $-6\vec{v}$ cancela com $+6\vec{v}$
= 5\vec{u} | junte: 3 setas mais 2 setas iguais
```

Com $\vec{u} = (1, 2)$ e $\vec{v} = (3, 0)$: $3\,(-5, 2) + 2\,(10, 2) = (-15, 6) + (20, 4) = (5, 10)$, que é $5\,(1, 2)$.

O $\vec{v}$ sumiu antes de alguém abrir as componentes. Simplifique **primeiro**, substitua depois: a conta encolhe.

## O que não existe

> [!nao] Estas contas não fazem sentido
>
> $\vec{v} + 5$ não existe: não se soma seta com número. $\frac{\vec{u}}{\vec{v}}$ não existe. E $\vec{u} > \vec{v}$ também não: setas não ficam em fila. Compare os **tamanhos**, se precisar.

E a multiplicação de vetor por vetor? Existe, mas não é uma só, e tem regras próprias: o [produto escalar](/conceitos/produto-escalar), que dá um número, e o [produto vetorial](/conceitos/produto-vetorial), que dá outro vetor.

## Uma prova de geometria em três linhas

Os pontos médios dos lados de **qualquer** quadrilátero formam um paralelogramo. Sejam $A, B, C, D$ os vértices. O lado que vai do meio de $AB$ ao meio de $BC$ é

```conta
Dois lados opostos da figura dos meios
\frac{B + C}{2} - \frac{A + B}{2} | chegada menos saída: do meio de $AB$ ao meio de $BC$
= \frac{B + C - A - B}{2} = \frac{C - A}{2} | o $B$ cancela com o $-B$
\frac{C + D}{2} - \frac{D + A}{2} | o lado oposto: do meio de $DA$ ao meio de $CD$
= \frac{C + D - D - A}{2} = \frac{C - A}{2} | o $D$ cancela com o $-D$: deu igual
```

São **o mesmo vetor**: paralelos e do mesmo tamanho. Pronto, é um paralelogramo. Com régua e ângulos, essa prova ocupa uma página.

## Indo mais fundo: as regras viram a definição

Matemáticos notaram que essas oito regras também valem para polinômios, para funções e para listas de mil números. Então inverteram a conversa: **vetor é tudo aquilo que obedece às oito regras**. Essa é a ideia de [espaço vetorial](/conceitos/regras-de-um-espaco-vetorial).

## Treine

**1.** Simplifique $4\vec{u} - (\vec{u} - 2\vec{v})$.

> [!resposta] Ver a resposta
>
> O menos entra no parêntese e troca os dois sinais: $4\vec{u} - \vec{u} + 2\vec{v}$.
>
> $4\vec{u} - \vec{u} = 3\vec{u}$.
>
> **$3\vec{u} + 2\vec{v}$**.

**2.** Ache $\vec{x}$: $3\vec{x} - (2, 1) = (4, 8)$.

> [!resposta] Ver a resposta
>
> Passe $(2, 1)$ somando: $3\vec{x} = (4 + 2,\; 8 + 1) = (6, 9)$.
>
> Divida por 3: **$\vec{x} = (2, 3)$**.
>
> Confira: $(6, 9) - (2, 1) = (4, 8)$.

**3.** Se $\vec{u} + \vec{v} + \vec{w} = \vec{0}$, com $\vec{u} = (1, 5)$ e $\vec{v} = (3, -2)$, quem é $\vec{w}$?

> [!resposta] Ver a resposta
>
> Isole: $\vec{w} = -(\vec{u} + \vec{v})$.
>
> $\vec{u} + \vec{v} = (1 + 3,\; 5 - 2) = (4, 3)$.
>
> Troque os sinais: **$\vec{w} = (-4, -3)$**.
