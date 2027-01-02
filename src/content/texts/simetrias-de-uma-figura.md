> [!definicao]
>
> Uma **simetria** de uma figura é uma [isometria](/conceitos/isometrias) que a leva **nela mesma**. O conjunto de todas é o **grupo de simetria** da figura.

> [!analogia] Feche os olhos
>
> Ponho um quadrado de papel na mesa. Você fecha os olhos, eu mexo ou não mexo nele, e você abre. Se não dá para saber se mexi, o que eu fiz foi uma simetria. Com um quadrado tenho **8** maneiras de enganar você. Com um triângulo torto, só uma: não fazer nada.

```figura
titulo: Os eixos do polígono
plano: -3.6 3.6 -3.2 3.2
altura: igual
eixos: nenhum
passo: Triângulo: 3 eixos e 3 giros. São 6.
poligono verde: 0 2.6 -2.252 -1.3 2.252 -1.3
segmento ambar: 0 3 0 -2
segmento ambar: -2.6 -1.5 1.73 1
segmento ambar: 2.6 -1.5 -1.73 1
passo: Quadrado: 4 e 4. São 8.
poligono verde: 1.9 1.9 -1.9 1.9 -1.9 -1.9 1.9 -1.9
segmento ambar: 0 2.8 0 -2.8
segmento ambar: 2.8 0 -2.8 0
segmento ambar: 2.4 2.4 -2.4 -2.4
segmento ambar: 2.4 -2.4 -2.4 2.4
passo: Hexágono: 6 e 6. São 12.
poligono verde: 2.5 0 1.25 2.165 -1.25 2.165 -2.5 0 -1.25 -2.165 1.25 -2.165
segmento ambar: 3.1 0 -3.1 0
segmento ambar: 1.55 2.685 -1.55 -2.685
segmento ambar: -1.55 2.685 1.55 -2.685
segmento ambar: 0 2.8 0 -2.8
segmento ambar: 2.425 1.4 -2.425 -1.4
segmento ambar: 2.425 -1.4 -2.425 1.4
```

## Contar

| Figura | Giros | Espelhos | Total |
| --- | --- | --- | --- |
| triângulo escaleno | 1 | 0 | 1 |
| isósceles | 1 | 1 | 2 |
| retângulo | 2 | 2 | 4 |
| paralelogramo | 2 | **0** | 2 |
| quadrado | 4 | 4 | 8 |
| círculo | ∞ | ∞ | ∞ |

(O giro de 0°, “não fazer nada”, conta.)

> [!nao] Paralelogramo não tem eixo
>
> Dobre um no papel, pela diagonal: não encaixa. Ele só tem a **meia-volta**. É o erro mais comum do assunto, junto com dobrar o retângulo pela diagonal.

## Por que n giros e n espelhos

O polígono regular de $n$ lados tem um canto “marcado”. Ele pode ir para $n$ lugares. Depois disso, o vizinho fica de um lado ou do outro: **2** opções. $n \cdot 2 = 2n$. Se $n$ é ímpar, cada eixo passa por um canto e pelo meio do lado oposto. Se é par, há dois tipos.

```conta
O quadrado, contado
4 \text{ lugares para o canto marcado} | um giro de 0°, 90°, 180° ou 270° o leva a cada um
\times\, 2 \text{ lados para o vizinho} | o vizinho fica à direita ou à esquerda
= 8 | os outros dois cantos já não têm escolha
\frac{360°}{4} = 90° | o menor giro
```

## As simetrias se combinam

Gire o quadrado 90° e depois espelhe: o resultado é **outra** das 8. Sempre. E:

- “não fazer nada” está na lista;
- cada uma tem uma que a **desfaz**.

Isso é um **grupo**. E a ordem importa: girar e espelhar não é o mesmo que espelhar e girar.

### 1. Gire 90° o ponto (2, 1)

$(-1, 2)$, e o espelho no eixo $x$ dá $(-1, -2)$

### 2. Ao contrário

$(2, -1)$, e o giro dá $(1, 2)$

```conta
Com letras, as duas ordens
(x, y) \to (-y, x) \to (-y, -x) | gire e depois espelhe no eixo $x$
(x, y) \to (x, -y) \to (y, x) | espelhe e depois gire
(-y, -x): \text{ espelho em } y = -x | o primeiro é uma das 8
(y, x): \text{ espelho em } y = x | o segundo é **outra** das 8
```

### 3. Compare

diferentes

## Letras e bichos

- **A, M, T:** eixo em pé.
- **B, C, D, E:** eixo deitado.
- **S, N, Z:** só meia-volta.
- **H, I, O, X:** os dois eixos e a meia-volta.
- **F, G, J:** nenhuma.

Escrita na frente da ambulância, a palavra vai espelhada para ser lida no retrovisor. Se fosse feita só de A, M, T, O, H, bastaria inverter a ordem.

> [!sim] Simetria economiza conta
>
> Uma função simétrica no eixo $y$ tem a [integral](/conceitos/integral-definida) de $-a$ a $a$ igual ao dobro da de $0$ a $a$. Se é ímpar, dá zero. Químicos descobrem quais vibrações de uma molécula aparecem no laboratório só pelo grupo de simetria dela.

```conta
Com números
\int_{-3}^{3}x^2\,dx = 2\int_0^3x^2\,dx | $x^2$ é simétrica no eixo $y$
= 2 \cdot \frac{27}{3} = 18 | a antiderivada é $\frac{x^3}{3}$
\int_{-3}^{3}x^3\,dx = \frac{81}{4} - \frac{81}{4} = 0 | $x^3$ é ímpar: um lado cancela o outro
```

> [!atencao] A ideia mais funda
>
> Em 1918, Emmy Noether provou que cada simetria contínua das leis da física corresponde a algo que se **conserva**. As leis são as mesmas hoje e amanhã: energia. Aqui e ali: quantidade de movimento. Em qualquer direção: giro.

## Treine

**1.** Simetrias do pentágono regular.

> [!resposta] Ver a resposta
>
> Polígono regular de $n = 5$ lados: $2n = 10$.
>
> Cinco giros (de 72° em 72°) e cinco espelhos.

**2.** Do losango que não é quadrado.

> [!resposta] Ver a resposta
>
> Espelhos: as duas diagonais.
>
> Giros: 0° e 180°.
>
> Total **4**.

**3.** Uma figura tem dois eixos que se cruzam a 30°. Que giro ela tem?

> [!resposta] Ver a resposta
>
> Dois espelhos seguidos giram o dobro do ângulo entre eles.
>
> $2 \cdot 30° = 60°$.
