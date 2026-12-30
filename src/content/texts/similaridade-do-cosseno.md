> [!definicao]
>
> A **similaridade do cosseno** compara a **direção** de dois vetores:

$$
\text{sim}(\vec{u}, \vec{v}) = \frac{\vec{u} \cdot \vec{v}}{\lVert \vec{u} \rVert\,\lVert \vec{v} \rVert}
$$

> [!analogia] Dois carrinhos de feira
>
> O seu tem 2 bananas e 1 maçã. O do vizinho, que tem família grande, tem 20 bananas e 10 maçãs. Quantidades muito diferentes, **gosto** idêntico. Medindo a distância entre os carrinhos, vocês parecem opostos. Medindo o ângulo, são iguais. A similaridade do cosseno olha o gosto.

```figura
titulo: Só o ângulo importa
plano: -0.6 7.4 -0.6 5.4
altura: igual
controle: g 0 90 30 5
controle: r 1 5 4 0.5
leitura: similaridade = {cos(g*pi/180)}   (mude o tamanho: não altera)
seta verde: 0 0 6.5 0 | u @ 5.8 0.5
seta lilas: 0 0 r*cos(g*pi/180) r*sen(g*pi/180) | v
parametrica ambar: 1.1*cos(t) 1.1*sen(t) 0 g*pi/180
```

## Comparar textos contando palavras

Três avisos, e a contagem das palavras *gol*, *juro*, *time*:

| Aviso | gol, juro, time |
| --- | --- |
| A | $(3, 0, 2)$ |
| B | $(6, 1, 5)$ |
| C | $(0, 4, 1)$ |

### 1. A com B

$\frac{18 + 0 + 10}{\sqrt{13}\sqrt{62}} \approx 0,99$

### 2. A com C

$\frac{0 + 0 + 2}{\sqrt{13}\sqrt{17}} \approx 0,13$

### 3. Conclua

A e B falam do mesmo assunto

O computador não sabe o que é futebol. Ele viu duas setas quase alinhadas.

## Ler o número

| Valor | Leitura |
| --- | --- |
| perto de $1$ | mesma direção |
| $0$ | sem relação |
| perto de $-1$ | opostos |

Com contagens, que nunca são negativas, o resultado fica entre 0 e 1.

> [!nao] 0,5 não é “metade parecido”
>
> O cosseno não é porcentagem. $0,5$ é um ângulo de 60°, bem afastado. E em espaços de muitas dimensões, dois vetores ao acaso dão quase sempre perto de **0**: um $0,3$ já pode ser um sinal forte. Compare valores entre si, e não com uma régua fixa.

## Cosseno ou distância?

**A e B do exemplo:** a distância é $\sqrt{9 + 1 + 9} \approx 4,4$. **A e C:** $\sqrt{9 + 16 + 1} \approx 5,1$. Pela distância, B e C estão quase tão longe um quanto o outro. O cosseno separou os casos muito melhor, porque B só é um texto **maior**.

Use a distância quando o **tamanho** significa algo: altura, preço, temperatura. Use o cosseno quando só interessa a **proporção**.

## Normalizados, os dois concordam

Se todos os vetores têm tamanho 1:

$$
\lVert \vec{u} - \vec{v} \rVert^2 = 2 - 2\,\vec{u} \cdot \vec{v}
$$

Menor distância é o mesmo que maior cosseno. Por isso os sistemas de busca normalizam uma vez, ao guardar, e depois só fazem produtos internos, que são baratíssimos.

> [!sim] Contagem é só o começo
>
> “Furei o pneu” e “a roda esvaziou” não têm palavra em comum: cosseno 0 pela contagem. Por isso hoje os vetores vêm de um modelo que aprendeu **significados**, os [embeddings](/conceitos/embeddings). A conta do final é a mesma.

## Tirar a média antes

Uma pessoa dá notas entre 4 e 5, outra entre 1 e 5. Subtraia de cada uma a **própria média** e só então calcule o cosseno. O nome disso, em estatística, é **correlação**. Ela mede se os dois sobem e descem juntos, sem ligar para quem é mais generoso.

## Treine

**1.** Similaridade de $(1, 2)$ e $(3, 6)$.

> [!resposta] Ver a resposta
>
> $1$: mesma direção.

**2.** De $(1, 0, 1)$ e $(0, 5, 0)$.

> [!resposta] Ver a resposta
>
> $0$.

**3.** De $(3, 4)$ e $(4, 3)$.

> [!resposta] Ver a resposta
>
> $\frac{24}{25} = 0,96$.
