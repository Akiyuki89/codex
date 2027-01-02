> [!definicao]
>
> Um **vetor de palavra** (ou *embedding*) é uma lista de números que representa uma palavra, de modo que palavras de uso parecido tenham vetores **próximos**.

> [!analogia] O mapa da cidade
>
> Ninguém precisa explicar que a padaria e o mercado são “parecidos”: no mapa, estão na mesma rua. O computador monta um mapa das palavras. Não sabe o que é “gato”, mas sabe que ele mora ao lado de “cachorro” e longe de “parafuso”.

```figura
titulo: Relações viram setas paralelas
plano: -0.6 7.4 -0.6 5.4
altura: igual
eixos: xy
passo: Quatro palavras no mapa.
ponto verde: 1.5 1 | homem @ 1.5 0.5
ponto verde: 2.5 3.5 | mulher @ 2.2 4
ponto lilas: 5 1.5 | rei @ 5.2 1
ponto lilas: 6 4 | rainha @ 6 4.5
passo: A seta de homem para mulher é a mesma de rei para rainha.
ponto verde: 1.5 1 | homem @ 1.5 0.5
ponto verde: 2.5 3.5 | mulher @ 2.2 4
ponto lilas: 5 1.5 | rei @ 5.2 1
ponto lilas: 6 4 | rainha @ 6 4.5
seta ambar: 1.5 1 2.5 3.5
seta ambar: 5 1.5 6 4
passo: E a seta de homem para rei é a de mulher para rainha: a realeza.
ponto verde: 1.5 1 | homem @ 1.5 0.5
ponto verde: 2.5 3.5 | mulher @ 2.2 4
ponto lilas: 5 1.5 | rei @ 5.2 1
ponto lilas: 6 4 | rainha @ 6 4.5
seta erro: 1.5 1 5 1.5
seta erro: 2.5 3.5 6 4
```

## A conta famosa

$$
\text{rei} - \text{homem} + \text{mulher} \approx \text{rainha}
$$

**Com os números da figura:**

### 1. Rei menos homem

$(5;\; 1,5) - (1,5;\; 1) = (3,5;\; 0,5)$

### 2. Mais mulher

$(3,5;\; 0,5) + (2,5;\; 3,5) = (6, 4)$

### 3. Quem está ali?

**rainha** ✓

No mundo real, o resultado cai **perto**, e não em cima. E os programas costumam excluir da busca as três palavras usadas, porque a mais próxima costuma ser a própria “rei”. A ideia funciona, com menos magia do que se conta.

## De onde saem os números

“Você conhece uma palavra pelas companhias dela.” Faça uma tabela gigante: palavras nas linhas, palavras nas colunas, e em cada casa quantas vezes aparecem **perto** uma da outra em bilhões de frases.

- “Café” e “chá” têm linhas parecidas: andam com xícara, quente, açúcar.
- A tabela tem 100 mil colunas, quase todas zero. Uma [aproximação de posto baixo](/conceitos/aproximacao-de-posto-baixo) a resume em 300 números por palavra.

Os métodos mais novos aprendem os 300 direto, tentando adivinhar a palavra que falta em cada frase. O resultado é quase o mesmo objeto.

Veja a tabela funcionando, com três companhias só: quantas vezes cada palavra aparece perto de **xícara**, **quente** e **ferro**.

$$
\begin{array}{l|ccc} \text{café} & 10 & 8 & 1 \\ \text{chá} & 9 & 9 & 0 \\ \text{parafuso} & 0 & 1 & 12 \end{array}
$$

```conta
Café e chá são parecidos?
\cos\theta = \frac{\vec{u} \cdot \vec{v}}{\lVert\vec{u}\rVert\,\lVert\vec{v}\rVert} | o cosseno do ângulo mede a semelhança: 1 é a mesma direção
10 \cdot 9 + 8 \cdot 9 + 1 \cdot 0 = 162 | produto escalar de café com chá
\sqrt{100 + 64 + 1} \approx 12,85 | tamanho de café
\sqrt{81 + 81 + 0} \approx 12,73 | tamanho de chá
\frac{162}{12,85 \cdot 12,73} \approx 0,99 | quase a mesma direção: **muito** parecidos
```

```conta
Café e parafuso?
10 \cdot 0 + 8 \cdot 1 + 1 \cdot 12 = 20 | quase nenhuma companhia em comum
\sqrt{0 + 1 + 144} \approx 12,04 | tamanho de parafuso
\frac{20}{12,85 \cdot 12,04} \approx 0,13 | quase perpendiculares: nada a ver
```

## Cada coordenada quer dizer o quê?

Nada em particular. A 17ª coordenada não é “tamanho”. O significado está nas **direções**, que misturam muitas coordenadas. Gire todos os vetores juntos com uma [matriz ortogonal](/conceitos/matrizes-ortogonais) e nada muda: as distâncias e os ângulos são os mesmos.

```conta
Por que girar não muda nada
(Q\vec{u}) \cdot (Q\vec{v}) = \vec{u}^{\,T}Q^TQ\,\vec{v} | o produto escalar depois do giro
= \vec{u}^{\,T}\vec{v} | $Q$ é ortogonal: $Q^TQ = I$
\text{mesmos tamanhos, }\allowbreak \text{mesmos ângulos} | os dois são feitos de produtos escalares
```

> [!nao] Contrários ficam perto
>
> “Quente” e “frio” aparecem nas mesmas frases. Logo, têm vetores **próximos**. O mapa junta palavras do mesmo assunto, e não de mesmo sentido.

> [!nao] O mapa copia os textos
>
> Se nos livros “enfermeira” aparece no feminino e “engenheiro” no masculino, essa inclinação entra nos vetores, e um filtro de currículos feito com eles a repete. Uma das correções é álgebra pura: ache a direção “gênero” e [projete](/conceitos/projecao-ortogonal) fora dela as palavras que deveriam ser neutras. Ajuda, e não resolve tudo.

```conta
Tirar uma direção de uma palavra
\vec{g} = (0,6;\; 0,8), \quad \vec{v} = (3, 2) | a direção a apagar, de tamanho 1, e a palavra
\vec{v} \cdot \vec{g} = 1,8 + 1,6 = 3,4 | quanto da palavra está nessa direção
\vec{v}' = \vec{v} - 3,4\,\vec{g} | tire exatamente esse pedaço
= (3 - 2,04;\; 2 - 2,72) = (0,96;\; -0,72) | com os números
\vec{v}' \cdot \vec{g} = 0,576 - 0,576 = 0 | não sobrou nada nessa direção
```

## Uma palavra, dois sentidos

“Banco” é de sentar ou de dinheiro? Com um vetor fixo, ele fica no meio do caminho, perto dos dois e de nenhum. A solução dos modelos atuais: o vetor **muda conforme a frase**. Quem faz isso é a [atenção](/conceitos/atencao-em-matrizes).

> [!sim] Não só palavras
>
> O mesmo truque serve para músicas (as que tocam na mesma lista), produtos (os do mesmo carrinho) e bairros (os da mesma corrida de táxi). “Companhia parecida” é uma ideia que não depende de letras.

## Treine

**1.** Paris $= (4, 7)$, França $= (4, 2)$, Itália $= (9, 2)$. Onde deve estar Roma?

> [!resposta] Ver a resposta
>
> Siga o mesmo caminho: capital menos país, mais o outro país.
>
> $(4, 7) - (4, 2) = (0, 5)$: a seta “capital de”.
>
> $(9, 2) + (0, 5) =$ **$(9, 7)$**.

**2.** “Médico” e “hospital” têm cosseno $0,7$; “médico” e “tijolo”, $0,1$. O que se conclui?

> [!resposta] Ver a resposta
>
> Os dois primeiros andam em **contextos** parecidos.

**3.** Por que não usar um vetor com um 1 na posição da palavra e zeros no resto?

> [!resposta] Ver a resposta
>
> O produto escalar de $(1, 0, 0)$ com $(0, 1, 0)$ é $0$, e o mesmo vale para qualquer par.
>
> Seriam todos **ortogonais**: nenhuma palavra se pareceria com outra.
