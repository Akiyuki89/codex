> [!definicao]
>
> **Permutação circular** é a arrumação de $n$ objetos em volta de um círculo, em que só importa quem está ao lado de quem. Girar a roda inteira não muda nada.

$$
PC_n = (n-1)!
$$

> [!analogia] A mesa redonda do jantar
>
> Quatro amigos estão sentados à mesa. Todos levantam e andam uma cadeira para a direita. Mudou alguma coisa? Cada um continua com os **mesmos vizinhos**. Para quem está sentado, é o mesmo jantar.

```figura
titulo: Quatro giros da mesma mesa
plano: -3 3 -2.6 2.6
altura: igual
eixos: nenhum
controle: g 0 3 0 1
leitura: girou {g} cadeira(s), e os vizinhos são os mesmos
circulo neutro: 0 0 1.4
ponto verde: 2*cos(g*pi/2) 2*sen(g*pi/2) | A @ 2.45*cos(g*pi/2) 2.35*sen(g*pi/2)
ponto lilas: 2*cos((g+1)*pi/2) 2*sen((g+1)*pi/2) | B @ 2.45*cos((g+1)*pi/2) 2.35*sen((g+1)*pi/2)
ponto ambar: 2*cos((g+2)*pi/2) 2*sen((g+2)*pi/2) | C @ 2.45*cos((g+2)*pi/2) 2.35*sen((g+2)*pi/2)
ponto erro: 2*cos((g+3)*pi/2) 2*sen((g+3)*pi/2) | D @ 2.45*cos((g+3)*pi/2) 2.35*sen((g+3)*pi/2)
```

## Dois jeitos de ver a fórmula

**Dividindo.** Em fila são $n!$. Cada roda foi contada $n$ vezes, uma para cada giro:

$$
\frac{n!}{n} = (n-1)!
$$

```conta
Por que $n$ giros viram uma roda
ABCD,\ BCDA,\ \allowbreak CDAB,\ DABC | quatro filas; na roda, todas têm os mesmos vizinhos
\frac{4!}{4} = \frac{24}{4} = 6 | 24 filas, agrupadas de 4 em 4
\frac{n!}{n} = \frac{\cancel{n} \cdot (n-1)!}{\cancel{n}} | com $n$ pessoas: $n!$ filas, $n$ giros; abra o $n!$
= (n-1)! | o $n$ cancela; com $n = 4$, dá $3! = 6$
```

**Prendendo alguém.** Sente a Ana em qualquer cadeira. Ela vira a referência. Os outros $n - 1$ agora têm “à direita da Ana”, “dois à direita da Ana”: é uma fila comum, $(n-1)!$.

O segundo jeito é o melhor para problemas com exigências.

## Exemplo: casal junto

**Um casal e mais 4 amigos em uma mesa redonda. O casal fica lado a lado. Quantos jeitos?**

### 1. Grude o casal

viram 5 blocos

### 2. Roda de 5

$4! = 24$

### 3. O casal troca entre si

$\times\, 2$

### 4. Total

$48$

```conta
As contas da mesa
6 - 1 = 5 | o casal vira um bloco só: 4 amigos mais 1 bloco
(5 - 1)! = 4! = 24 | roda de 5 blocos: prenda um e arrume os outros 4
24 \cdot 2 = 48 | em cada roda, o casal pode trocar de lado
```

## Colar e pulseira

Um colar pode ser **virado** na mão, como um espelho. A roda no sentido horário e a mesma no anti-horário viram o mesmo colar. Divida por 2:

$$
\frac{(n-1)!}{2} \quad (n \ge 3)
$$

```conta
Cinco contas diferentes em um colar
(5 - 1)! = 4! = 24 | as rodas, como em uma mesa
ABCDE \text{ e } AEDCB | virar o colar na mão troca o sentido: as duas são o mesmo colar
24 \div 2 = 12 | as rodas formam pares: divida por 2
```

> [!atencao] Mesa com lugar marcado
>
> Se as cadeiras são diferentes (uma fica na cabeceira, outra de frente para a TV), girar **muda** a situação. Aí não é circular: volta a ser $n!$.

## Treine

**1.** De quantos jeitos 7 pessoas fazem uma roda?

> [!resposta] Ver a resposta
>
> Prenda uma pessoa como referência. As outras $7 - 1 = 6$ formam uma fila a partir dela.
>
> $$
> (7-1)! = 6! = 720
> $$

**2.** Seis contas de cores diferentes: quantas pulseiras?

> [!resposta] Ver a resposta
>
> Em roda: $(6-1)! = 5! = 120$.
>
> A pulseira pode ser virada, então cada uma foi contada duas vezes.
>
> $$
> 120 \div 2 = 60
> $$

**3.** Cinco pessoas na mesa redonda, com Ana e Bia **separadas**.

> [!resposta] Ver a resposta
>
> Total: $(5-1)! = 4! = 24$.
>
> Juntas: grude as duas, ficam 4 blocos. A roda tem $(4-1)! = 6$ jeitos, e elas trocam entre si: $6 \cdot 2 = 12$.
>
> $$
> 24 - 12 = 12
> $$
>
> **12** jeitos com as duas separadas.
