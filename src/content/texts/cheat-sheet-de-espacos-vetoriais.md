> [!definicao]
>
> Uma página de **consulta** para as perguntas sobre espaços, bases e dimensões.

> [!analogia] O canivete
>
> Há muitas perguntas neste assunto e **uma** ferramenta: escalone. É independente? Escalone. Gera? Escalone. Qual é a base? Escalone. O que muda é só **para onde olhar** na escada. Esta página diz para onde.

```figura
titulo: Uma escada, todas as respostas
plano: -0.4 8.4 -0.8 4.6
altura: igual
eixos: nenhum
passo: Colunas com pivô: independentes. São a base do espaço coluna.
retangulo ambar: 1 2.4 1.2 1.2 | 1
retangulo neutro: 2.2 2.4 1.2 1.2 | 2
retangulo neutro: 3.4 2.4 1.2 1.2 | 0
retangulo neutro: 4.6 2.4 1.2 1.2 | 3
retangulo neutro: 1 1.2 1.2 1.2 | 0
retangulo neutro: 2.2 1.2 1.2 1.2 | 0
retangulo ambar: 3.4 1.2 1.2 1.2 | 1
retangulo neutro: 4.6 1.2 1.2 1.2 | 1
retangulo neutro: 1 0 1.2 1.2 | 0
retangulo neutro: 2.2 0 1.2 1.2 | 0
retangulo neutro: 3.4 0 1.2 1.2 | 0
retangulo neutro: 4.6 0 1.2 1.2 | 0
texto ambar: 1.6 4 | pivô
texto ambar: 4 4 | pivô
passo: Colunas sem pivô: letras livres. Uma para cada vetor do núcleo.
retangulo ambar: 1 2.4 1.2 1.2 | 1
retangulo lilas: 2.2 2.4 1.2 1.2 | 2
retangulo neutro: 3.4 2.4 1.2 1.2 | 0
retangulo lilas: 4.6 2.4 1.2 1.2 | 3
retangulo neutro: 1 1.2 1.2 1.2 | 0
retangulo lilas: 2.2 1.2 1.2 1.2 | 0
retangulo ambar: 3.4 1.2 1.2 1.2 | 1
retangulo lilas: 4.6 1.2 1.2 1.2 | 1
retangulo neutro: 1 0 1.2 1.2 | 0
retangulo lilas: 2.2 0 1.2 1.2 | 0
retangulo neutro: 3.4 0 1.2 1.2 | 0
retangulo lilas: 4.6 0 1.2 1.2 | 0
texto lilas: 2.8 4 | livre
texto lilas: 5.2 4 | livre
passo: Linhas que sobraram: base do espaço linha.
retangulo verde: 1 2.4 1.2 1.2 | 1
retangulo verde: 2.2 2.4 1.2 1.2 | 2
retangulo verde: 3.4 2.4 1.2 1.2 | 0
retangulo verde: 4.6 2.4 1.2 1.2 | 3
retangulo verde: 1 1.2 1.2 1.2 | 0
retangulo verde: 2.2 1.2 1.2 1.2 | 0
retangulo verde: 3.4 1.2 1.2 1.2 | 1
retangulo verde: 4.6 1.2 1.2 1.2 | 1
retangulo neutro: 1 0 1.2 1.2 | 0
retangulo neutro: 2.2 0 1.2 1.2 | 0
retangulo neutro: 3.4 0 1.2 1.2 | 0
retangulo neutro: 4.6 0 1.2 1.2 | 0
```

## Que pergunta, que olhar

| Pergunta | Na escada |
| --- | --- |
| são [LI](/conceitos/como-testar-independencia-linear)? | pivô em toda **coluna** |
| [geram](/conceitos/conjunto-gerador)? | pivô em toda **linha** |
| quem sobra? | colunas sem pivô |
| $\vec{b}$ é alcançado? | $\vec{b}$ não ganha pivô |

## É subespaço?

[Três testes](/conceitos/subespacos-vetoriais): zero, soma, múltiplo.

- **Passa:** condição linear igual a **zero**.
- **Não passa:** igual a outro número, com quadrado, com $\geq$, fora da origem.
- Interseção: sempre. União: quase nunca. [Soma](/conceitos/soma-e-intersecao-de-subespacos): sempre.

## Dimensões

| Espaço | $\dim$ |
| --- | --- |
| $\mathbb{R}^n$ | $n$ |
| $P_n$ | $n + 1$ |
| matrizes $m \times n$ | $mn$ |
| $n$ letras, $k$ equações LI | $n - k$ |

$$
\dim(U + W) = \dim U + \dim W - \dim(U \cap W)
$$

Em [dimensão](/conceitos/dimensao-de-um-espaco-vetorial) $n$: mais que $n$ vetores são LD; menos que $n$ não geram; exatamente $n$, um teste vale pelos dois.

## Coordenadas

Com os vetores de $B$ nas colunas de $P$:

$$
\vec{v} = P[\vec{v}]_B \qquad [\vec{v}]_B = P^{-1}\vec{v}
$$

De $B$ para $C$: $Q^{-1}P$. Detalhes em [mudança de base](/conceitos/mudanca-de-base).

## Os espaços de uma matriz

| Espaço | Base |
| --- | --- |
| [coluna](/conceitos/espaco-coluna-e-espaco-linha) | colunas **originais** com pivô |
| linha | linhas não nulas da **escada** |
| [núcleo](/conceitos/nucleo-de-uma-matriz) | um vetor por letra livre |

$$
\text{posto} + \text{nulidade} = \text{número de colunas}
$$

- [Posto](/conceitos/posto-de-uma-matriz) de $A$ = posto de $A^T$ = número de pivôs.
- Solução geral de $A\vec{x} = \vec{b}$: uma particular **mais** o núcleo.

## Os erros mais caros

> [!nao] Os cinco de sempre
>
> Todos vêm de olhar para o lugar errado.

- Tomar as colunas da escada como base do espaço coluna.
- Testar independência só dois a dois.
- Dizer que grau até 2 tem dimensão 2.
- Somar linhas, e não colunas, no teorema do posto.
- Trocar $P$ por $P^{-1}$ na mudança de base.

## Treine

**1.** 5 vetores em $\mathbb{R}^4$, com 4 pivôs. Geram? São LI?

> [!resposta] Ver a resposta
>
> Geram **sim**, LI **não**.

**2.** $A$ é $6 \times 9$ com nulidade 5. Posto?

> [!resposta] Ver a resposta
>
> $4$.

**3.** Dimensão do subespaço $x = y = z = w$ de $\mathbb{R}^4$.

> [!resposta] Ver a resposta
>
> $1$: três equações independentes.
