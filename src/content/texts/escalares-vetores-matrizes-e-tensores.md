> [!definicao]
>
> São quatro jeitos de guardar números, do mais simples ao mais cheio:

- **escalar:** um número, $7$;
- **vetor:** uma lista, $(7, 2, 5)$;
- **matriz:** uma tabela, com linhas e colunas;
- **tensor:** o nome geral, que inclui pilhas de tabelas e o que vier depois.

> [!analogia] O armário de meias
>
> Uma **meia** é um escalar. Uma **fileira** de meias é um vetor: para achar uma, diga “a terceira”. Uma **gaveta** com divisórias é uma matriz: “segunda fila, terceira coluna”. O **armário** com várias gavetas é um tensor: “gaveta 4, segunda fila, terceira coluna”. Cada nível pede **um número a mais** no endereço.

```figura
titulo: Um endereço a mais em cada passo
plano: -0.4 9.4 -0.6 4.6
altura: igual
eixos: nenhum
passo: Escalar: um quadradinho. Nenhum endereço.
retangulo ambar: 4 1.5 1 1 | 7
passo: Vetor: uma fila. Um endereço: a posição.
retangulo verde: 2.5 1.5 1 1 | 7
retangulo verde: 3.5 1.5 1 1 | 2
retangulo ambar: 4.5 1.5 1 1 | 5
retangulo verde: 5.5 1.5 1 1 | 9
passo: Matriz: uma tabela. Dois endereços: linha e coluna.
retangulo lilas: 2.5 2.5 1 1 | 7
retangulo lilas: 3.5 2.5 1 1 | 2
retangulo lilas: 4.5 2.5 1 1 | 5
retangulo lilas: 5.5 2.5 1 1 | 9
retangulo lilas: 2.5 1.5 1 1 | 1
retangulo lilas: 3.5 1.5 1 1 | 8
retangulo ambar: 4.5 1.5 1 1 | 3
retangulo lilas: 5.5 1.5 1 1 | 0
retangulo lilas: 2.5 0.5 1 1 | 4
retangulo lilas: 3.5 0.5 1 1 | 6
retangulo lilas: 4.5 0.5 1 1 | 1
retangulo lilas: 5.5 0.5 1 1 | 2
passo: Tensor: várias tabelas. Três endereços, ou mais.
retangulo neutro: 4.2 1.7 3.4 2.4
retangulo neutro: 3.4 1.1 3.4 2.4
retangulo lilas: 2.6 0.5 3.4 2.4
texto neutro: 4.3 1.7 | tabela 1
```

## Os endereços

| Nome | Endereço | Exemplo |
| --- | --- | --- |
| escalar | nenhum | a temperatura agora |
| vetor | $v_i$ | a temperatura de cada hora |
| matriz | $a_{ij}$ | cada hora de cada dia |
| tensor | $t_{ijk}$ | cada hora, dia e cidade |

Em $a_{ij}$, o primeiro índice é sempre a **linha** e o segundo, a **coluna**. $a_{23}$ está na linha 2, coluna 3.

> [!nao] Linha primeiro, sempre
>
> Trocar os dois acha outro número, e nenhum aviso aparece. Como lembrar: a gente **lê** linha por linha.

## O formato

O **formato** é o tamanho em cada direção. Uma tabela de 3 linhas e 4 colunas tem formato $3 \times 4$, e guarda $12$ números. Um vetor de 5 números tem formato 5.

Uma foto colorida de $1000$ por $800$ pontos tem três números por ponto: vermelho, verde e azul. O formato é $800 \times 1000 \times 3$: um **tensor** com $2,4$ milhões de números. Um vídeo põe o tempo na frente e fica com quatro endereços.

## A mesma lista, dois significados

$(3, 5)$ pode ser uma **seta** no plano ou uma lista de compras: 3 pães, 5 ovos. A álgebra não se importa. Somar setas e somar listas é a mesma conta, e é por isso que desenho e dados andam juntos nesta matéria.

> [!atencao] “Dimensão” tem dois sentidos
>
> Um vetor de 100 números vive em um espaço de **100 dimensões**. Mas quem programa diz que ele é um tensor de **1 dimensão**, porque tem um endereço só. São duas perguntas diferentes: *quantos números?* e *quantos índices?*

## Um vetor é uma matriz magrinha

Todo vetor pode ser visto como uma tabela de uma coluna, $n \times 1$, ou de uma linha, $1 \times n$. A escolha usual é a **coluna**:

$$
\vec{v} = \begin{pmatrix} 3 \\ 5 \end{pmatrix}
$$

Isso parece detalhe, até a hora de [multiplicar matrizes](/conceitos/multiplicacao-de-matrizes), em que o formato decide se a conta existe.

## Indo mais fundo: tensor para os físicos

Em inteligência artificial, tensor é só “bloco de números com vários índices”. Em física, exige-se mais: que os números mudem de um jeito certo quando se trocam os eixos. A tensão dentro de uma viga é um tensor nesse sentido mais rigoroso. As duas palavras são parentes, e não gêmeas.

## Treine

**1.** Que tipo é a lista de preços de 20 produtos?

> [!resposta] Ver a resposta
>
> Um **vetor** de 20 números.

**2.** E os preços desses produtos em 6 lojas?

> [!resposta] Ver a resposta
>
> Uma **matriz** $20 \times 6$, com 120 números.

**3.** E em 6 lojas durante 30 dias?

> [!resposta] Ver a resposta
>
> Um **tensor** $20 \times 6 \times 30$, com 3.600 números.
