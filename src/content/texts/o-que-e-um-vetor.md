> [!definicao]
>
> Um **vetor** é uma seta: tem **tamanho**, **direção** e **sentido**. No plano, ele se escreve com dois números, $\vec{v} = (4, 3)$: quanto anda de lado e quanto anda para cima.

> [!analogia] A instrução do tesouro
>
> “Ande 4 passos para o leste e 3 para o norte.” Isso não é um lugar: é um **movimento**. Se você começar na porta de casa, para em um canto. Se começar na escola, para em outro. A instrução é a mesma. O vetor é a instrução, e não o buraco onde está o tesouro.

```figura
titulo: A mesma seta, em três lugares
plano: -5 6 -3.4 5
altura: igual
passo: O vetor (4, 3) saindo da origem.
seta verde: 0 0 4 3
passo: O mesmo vetor saindo de (−4, 1).
seta verde: 0 0 4 3
seta lilas: -4 1 0 4
passo: E de (0, −3). São três desenhos de um vetor só.
seta verde: 0 0 4 3
seta lilas: -4 1 0 4
seta ambar: 0 -3 4 0
```

## As três informações

| Informação | Pergunta | Exemplo |
| --- | --- | --- |
| **tamanho** | quanto? | 5 metros |
| **direção** | em que linha? | na horizontal |
| **sentido** | para que ponta? | para a direita |

O tamanho também se chama **módulo**. Direção e sentido se confundem na fala do dia a dia, e aqui são coisas diferentes: uma rua tem uma **direção** e pode ter dois **sentidos**, a ida e a volta.

## Ponto ou vetor?

Os dois se escrevem com dois números, e isso confunde muita gente.

| | Ponto $(4, 3)$ | Vetor $(4, 3)$ |
| --- | --- | --- |
| É | um **lugar** | um **movimento** |
| Pergunta | onde está? | quanto andou? |
| Pode mudar de lugar? | não | sim, continua o mesmo |

> [!sim] O truque da frase
>
> Se cabe “**estou em**”, é ponto. Se cabe “**ande**”, é vetor.

E os dois conversam. Ponto mais vetor dá um **ponto**: estou em $(1, 2)$, ando $(4, 3)$, chego a $(5, 5)$.

## O que é vetor e o que não é

- **Vetor:** força, velocidade, vento, deslocamento. Sem o “para onde”, falta metade da informação.
- **Escalar:** temperatura, massa, preço, idade. Um número basta.

“O carro está a 80 por hora” é escalar. “O carro está a 80 por hora **para o norte**” é vetor. Para saber se dois carros vão bater, só a segunda frase serve.

## Vetores iguais e opostos

Dois vetores são **iguais** quando têm os mesmos números, na mesma ordem. Não importa onde foram desenhados.

O **oposto** de $\vec{v} = (4, 3)$ é $-\vec{v} = (-4, -3)$: mesmo tamanho, mesma linha, sentido contrário. É a instrução de volta para casa.

O **vetor nulo** é $\vec{0} = (0, 0)$: fique parado. É o único sem direção.

> [!nao] Não some tamanhos como se fossem números
>
> Andar 4 para o leste e depois 3 para o norte **não** deixa você a 7 da partida. Deixa a [5](/conceitos/distancia-entre-dois-pontos). Os tamanhos só se somam quando as setas apontam para o mesmo lado.

## Como se escreve

$\vec{v}$, com a setinha, é o jeito mais comum no papel. Livros também usam **v** em negrito. O vetor que vai do ponto $A$ ao ponto $B$ se escreve $\overrightarrow{AB}$. E alguns livros põem os números em coluna:

$$
\vec{v} = (4, 3) = \begin{pmatrix} 4 \\ 3 \end{pmatrix}
$$

É a mesma coisa. A forma em coluna ajuda quando chegam as matrizes.

## Indo mais fundo: seta ou lista?

Para a física, o vetor é a **seta**. Para a computação, é uma **lista de números**, e a lista pode ter 3, 100 ou 1.500 deles: as notas de um aluno, as cores de um pixel, o significado de uma palavra. A geometria analítica é a ponte: mostra que a seta e a lista são a mesma coisa, no plano, onde dá para ver. Depois, a mesma conta segue valendo onde ninguém consegue desenhar.

## Treine

**1.** Vetor ou escalar: a altura de um prédio?

> [!resposta] Ver a resposta
>
> **Escalar.** Um número basta.

**2.** Estou em $(2, 5)$ e ando $(3, -4)$. Onde paro?

> [!resposta] Ver a resposta
>
> Em $(5, 1)$.

**3.** Qual é o oposto de $(-2, 7)$?

> [!resposta] Ver a resposta
>
> $(2, -7)$.
