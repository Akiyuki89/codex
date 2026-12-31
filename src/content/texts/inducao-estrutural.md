> [!definicao]
>
> Quando objetos são feitos de **peças básicas** e **regras de montagem**, a **indução estrutural** prova algo para todos: mostre que vale nas peças e que **cada regra conserva** a propriedade.

> [!analogia] Castelo de blocos
>
> Todo bloco da caixa é azul. Encaixar dois objetos azuis dá um objeto azul. Então **qualquer** castelo que alguém montar com essa caixa será azul, do banquinho à catedral. Você não precisa ver o castelo. Basta conhecer os blocos e o encaixe.

```figura
titulo: Duas árvores viram uma maior
plano: 0 10 0 6
altura: 260
eixos: nenhum
segmento ambar: 4.82 5.08 2.78 3.72
segmento ambar: 5.18 5.08 7.22 3.72
segmento verde: 2.49 3.41 1.51 1.79
segmento verde: 2.71 3.41 3.69 1.79
segmento lilas: 7.3 3.4 6.5 1.8
segmento lilas: 7.5 3.4 8.3 1.8
disco ambar: 5 5.2 0.22
disco verde: 2.6 3.6 0.22
disco lilas: 7.4 3.6 0.22
disco verde: 1.4 1.6 0.22
disco verde: 3.8 1.6 0.22
disco lilas: 6.4 1.6 0.22
disco lilas: 8.4 1.6 0.22
texto verde: 2.6 0.6 | pronta
texto lilas: 7.4 0.6 | pronta
texto ambar: 7.4 5.2 | raiz nova
```

## Exemplo: parênteses equilibrados

As regras:

- **Peça:** o vazio é equilibrado.
- **Regra 1:** se $s$ é equilibrado, $(s)$ é.
- **Regra 2:** se $s$ e $t$ são, $st$ é.

**Prove: em todo equilibrado, há tantos “(” quanto “)”.**

### Peça

vazio: zero e zero.

### Regra 1

$(s)$ acrescenta um de cada. O empate continua.

### Regra 2

$st$ soma dois empates. Continua empate. $\blacksquare$

## Exemplo: árvores binárias cheias

Regras: um ponto sozinho é uma árvore cheia; uma raiz nova ligada a **duas** árvores cheias também é.

**Prove: há sempre uma folha a mais do que pontos internos.**

### Peça

um ponto: 1 folha, 0 internos. Um a mais.

### Regra

as duas árvores têm $f_1 = i_1 + 1$ e $f_2 = i_2 + 1$. A nova tem $f_1 + f_2$ folhas e $i_1 + i_2 + 1$ internos:

$$
f_1 + f_2 = (i_1 + 1) + (i_2 + 1) = (i_1 + i_2 + 1) + 1
$$

Um a mais, de novo. $\blacksquare$ No desenho: 4 folhas e 3 internos.

## A receita

1. Liste as peças e as regras.
2. Prove a propriedade em cada peça.
3. Para **cada** regra, suponha que as partes têm a propriedade e mostre que o todo tem.

> [!sim] É assim que se confia em programas
>
> Um navegador recebe páginas feitas de caixas dentro de caixas. Um leitor de fórmulas recebe expressões dentro de expressões. Provar que o programa trata bem as peças e as montagens é provar que trata bem **qualquer** página.

> [!nao] É a mesma indução
>
> No fundo, é indução no **tamanho** do objeto. Os números naturais também são uma estrutura: a peça é o 0, e a regra é “somar 1”.

## Treine

**1.** Quantos casos tem uma indução estrutural com 2 peças e 3 regras?

> [!resposta] Ver a resposta
>
> **Cinco**.

**2.** Um torneio é: um jogador (campeão dele mesmo), ou dois torneios cujos campeões se enfrentam. Prove que $n$ jogadores fazem $n - 1$ jogos.

> [!resposta] Ver a resposta
>
> Um jogador: 0 jogos. Juntando $a$ e $b$: $(a - 1) + (b - 1) + 1 = a + b - 1$.

**3.** Uma árvore binária cheia tem 10 pontos internos. Quantas folhas?

> [!resposta] Ver a resposta
>
> **11**
