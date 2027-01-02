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

---

```conta
A com B, aberto
3 \cdot 6 + 0 \cdot 1 + 2 \cdot 5 = 28 | produto escalar, palavra por palavra
9 + 0 + 4 = 13 \quad 36 + 1 + 25 = 62 | os tamanhos ao quadrado
\frac{28}{\sqrt{13 \cdot 62}} = \frac{28}{\sqrt{806}} | as duas raízes viram uma
\approx \frac{28}{28,39} \approx 0,99 | quase 1: quase a mesma direção, um ângulo de 9°
```

```conta
A com C, aberto
3 \cdot 0 + 0 \cdot 4 + 2 \cdot 1 = 2 | só a palavra *time* aparece nos dois
0 + 16 + 1 = 17 | o tamanho de C ao quadrado
\frac{2}{\sqrt{13 \cdot 17}} = \frac{2}{\sqrt{221}} \approx \frac{2}{14,87} | divida pelos tamanhos
\approx 0,13 | um ângulo de 82°: assuntos diferentes
```

O computador não sabe o que é futebol. Ele viu duas setas quase alinhadas.

## Ler o número

| Valor | Leitura |
| --- | --- |
| perto de $1$ | mesma direção |
| $0$ | sem relação |
| perto de $-1$ | opostos |

Com contagens, que nunca são negativas, o resultado fica entre 0 e 1.

**Por que o tamanho não interfere:** multiplique $\vec{u}$ por 10 e veja o 10 sumir.

```conta
O fator se cancela
\frac{(10\vec{u}) \cdot \vec{v}}{\lVert 10\vec{u} \rVert\,\lVert \vec{v} \rVert} | dez vezes mais frutas no carrinho
= \frac{10\,(\vec{u} \cdot \vec{v})}{10\,\lVert \vec{u} \rVert\,\lVert \vec{v} \rVert} | o 10 sai em cima e sai embaixo
= \frac{\vec{u} \cdot \vec{v}}{\lVert \vec{u} \rVert\,\lVert \vec{v} \rVert} | cancelou: a mesma similaridade
(2, 1) \cdot (20, 10) = 50 | os dois carrinhos da feira
\frac{50}{\sqrt{5} \cdot \sqrt{500}} = \frac{50}{\sqrt{2500}} = \frac{50}{50} = 1 | gosto **idêntico**
```

> [!nao] 0,5 não é “metade parecido”
>
> O cosseno não é porcentagem. $0,5$ é um ângulo de 60°, bem afastado. E em espaços de muitas dimensões, dois vetores ao acaso dão quase sempre perto de **0**: um $0,3$ já pode ser um sinal forte. Compare valores entre si, e não com uma régua fixa.

## Cosseno ou distância?

**A e B do exemplo:** a distância é $\sqrt{9 + 1 + 9} \approx 4,4$. **A e C:** $\sqrt{9 + 16 + 1} \approx 5,1$. Pela distância, B e C estão quase tão longe um quanto o outro. O cosseno separou os casos muito melhor, porque B só é um texto **maior**.

As diferenças que entram nessas raízes: A menos B é $(3 - 6, \; 0 - 1, \; 2 - 5) = (-3, -1, -3)$, e A menos C é $(3 - 0, \; 0 - 4, \; 2 - 1) = (3, -4, 1)$.

Use a distância quando o **tamanho** significa algo: altura, preço, temperatura. Use o cosseno quando só interessa a **proporção**.

## Normalizados, os dois concordam

Se todos os vetores têm tamanho 1:

$$
\lVert \vec{u} - \vec{v} \rVert^2 = 2 - 2\,\vec{u} \cdot \vec{v}
$$

```conta
De onde vem
\lVert \vec{u} - \vec{v} \rVert^2 = \lVert \vec{u} \rVert^2 - 2\,\vec{u} \cdot \vec{v} + \lVert \vec{v} \rVert^2 | abra como um quadrado de diferença
= 1 - 2\,\vec{u} \cdot \vec{v} + 1 | os dois tamanhos são 1
= 2 - 2\,\vec{u} \cdot \vec{v} | quanto maior o cosseno, menor a distância
```

```conta
Com $\vec{u} = (0,6; \; 0,8)$ e $\vec{v} = (1, 0)$
\vec{u} \cdot \vec{v} = 0,6 | o cosseno, direto: os tamanhos já são 1
(0,6 - 1)^2 + 0,8^2 = 0,16 + 0,64 = 0,8 | a distância ao quadrado
2 - 2 \cdot 0,6 = 0,8 | pela fórmula: **igual**
```

Menor distância é o mesmo que maior cosseno. Por isso os sistemas de busca normalizam uma vez, ao guardar, e depois só fazem produtos internos, que são baratíssimos.

> [!sim] Contagem é só o começo
>
> “Furei o pneu” e “a roda esvaziou” não têm palavra em comum: cosseno 0 pela contagem. Por isso hoje os vetores vêm de um modelo que aprendeu **significados**, os [embeddings](/conceitos/embeddings). A conta do final é a mesma.

## Tirar a média antes

Uma pessoa dá notas entre 4 e 5, outra entre 1 e 5. Subtraia de cada uma a **própria média** e só então calcule o cosseno. O nome disso, em estatística, é **correlação**. Ela mede se os dois sobem e descem juntos, sem ligar para quem é mais generoso.

```conta
Duas pessoas, três filmes
(5; \; 4; \; 4,5) \quad (1, 5, 3) | as notas de cada uma
4,5 \quad 3 | as médias
(0,5; \; -0,5; \; 0) \quad (-2, 2, 0) | notas menos a média: acima ou abaixo do costume
-1 - 1 + 0 = -2 | o produto escalar
\sqrt{0,5} \cdot \sqrt{8} = \sqrt{4} = 2 | os dois tamanhos
\frac{-2}{2} = -1 | gostos **opostos**
```

Sem tirar a média, o cosseno daria cerca de 0,84, e as duas pareceriam concordar.

## Treine

**1.** Similaridade de $(1, 2)$ e $(3, 6)$.

> [!resposta] Ver a resposta
>
> Produto: $1 \cdot 3 + 2 \cdot 6 = 15$. Tamanhos: $\sqrt{5}$ e $\sqrt{45}$.
>
> $\frac{15}{\sqrt{5 \cdot 45}} = \frac{15}{\sqrt{225}} = \frac{15}{15} = 1$: mesma direção.

**2.** De $(1, 0, 1)$ e $(0, 5, 0)$.

> [!resposta] Ver a resposta
>
> $1 \cdot 0 + 0 \cdot 5 + 1 \cdot 0 = 0$.
>
> O numerador é zero, e a similaridade também: $0$. Nenhuma palavra em comum.

**3.** De $(3, 4)$ e $(4, 3)$.

> [!resposta] Ver a resposta
>
> Produto: $3 \cdot 4 + 4 \cdot 3 = 24$. Tamanhos: $5$ e $5$.
>
> $\frac{24}{25} = 0,96$.
