> [!definicao]
>
> Um ponto do **espaço** é um trio $(x, y, z)$. Os dois primeiros dizem o lugar no **chão**; o terceiro, $z$, diz a **altura**.

> [!analogia] O drone no estacionamento
>
> “Vaga 3, fileira 2” acha um carro. Para achar um **drone**, falta uma informação: a que altura? O drone está em cima da vaga, a 4 metros. As duas primeiras coordenadas são a sombra dele no chão. A terceira é o fio que liga a sombra ao drone.

```figura
titulo: Ande no chão, depois suba
plano: -4.4 5 -3.4 5
altura: igual
eixos: nenhum
controle: a 0 4 3 0.5
controle: b 0 4 3 0.5
controle: c 0 4 3 0.5
leitura: ponto ({a}, {b}, {c})
eixos3 neutro: 4.4 4.6 4.6
segmento3 verde: 0 0 0 a 0 0
segmento3 verde: a 0 0 a b 0
tracejado3 neutro: 0 b 0 a b 0
segmento3 lilas: a b 0 a b c
ponto3 neutro: a b 0
ponto3 ambar: a b c
```

O eixo $x$ vem na sua direção, o $y$ vai para a direita e o $z$ sobe. O ponto cinza é a **sombra** no chão.

## Os três planos

Cada par de eixos forma uma “parede”:

| Plano | É como | Regra |
| --- | --- | --- |
| $xy$ | o chão | $z = 0$ |
| $xz$ | uma parede | $y = 0$ |
| $yz$ | a outra parede | $x = 0$ |

O nome diz quais letras estão **livres**. A que falta é zero.

Os três cortam o espaço em **oito** pedaços, os **octantes**: metade para cima do chão, metade para baixo, cada uma com quatro quadrantes.

## Uma equação já não é uma linha

Esta é a grande mudança. No plano, $x = 2$ era uma **reta**. No espaço, $y$ e $z$ ficam livres, e $x = 2$ é uma **parede inteira**.

```figura
titulo: x = 2 é uma parede
plano: -4.4 5 -3.4 5
altura: igual
eixos: nenhum
passo: x = 2: o y e o z podem ser qualquer coisa.
eixos3 neutro: 4.4 4.6 4.6
poligono3 verde: 2 0 0 2 4 0 2 4 4 2 0 4
passo: y = 3: outra parede.
eixos3 neutro: 4.4 4.6 4.6
poligono3 lilas: 0 3 0 4 3 0 4 3 4 0 3 4
passo: As duas regras juntas: a quina, que é uma reta.
eixos3 neutro: 4.4 4.6 4.6
poligono3 verde: 2 0 0 2 4 0 2 4 4 2 0 4
poligono3 lilas: 0 3 0 4 3 0 4 3 4 0 3 4
segmento3 ambar: 2 3 0 2 3 4
```

No espaço, **uma** equação dá uma superfície, **duas** dão uma linha e **três** dão um ponto. Cada regra tira uma liberdade.

> [!nao] $x^2 + y^2 = 9$ não é um círculo aqui
>
> O $z$ não aparece, então é livre: há um círculo em **cada altura**. A figura é um [cilindro](/conceitos/cilindros-e-cones), um cano em pé. Letra que falta não vale zero: vale **qualquer** coisa.

## Projetar e refletir

**Sombra** no chão: apague o $z$. $(3, 5, 7) \to (3, 5, 0)$. A distância do ponto ao chão é $|z| = 7$.

**Reflexo** no chão: troque o sinal do $z$. $(3, 5, 7) \to (3, 5, -7)$.

Em um eixo é diferente: a sombra no eixo $x$ guarda só o $x$, e dá $(3, 0, 0)$.

> [!sim] A coordenada ausente é a que muda
>
> Reflexo no plano $xy$? Falta o $z$: ele troca de sinal. No plano $xz$? Muda o $y$.

## Ponto médio, divisão e baricentro

Tudo do plano continua, com uma linha a mais. O meio de $(1, 2, 3)$ e $(5, 0, 7)$ é $(3, 1, 5)$. Nenhuma coordenada atrapalha a outra.

## A mão direita

Estique o indicador da mão direita na direção de $x$ e o dedo médio na de $y$. O polegar aponta para $z$. Com a esquerda, sairia o contrário.

> [!atencao] Cada programa escolhe o seu
>
> Em matemática, $z$ sobe. Em vários programas de 3D, quem sobe é o $y$, e $z$ é a profundidade. Alguns usam a mão esquerda. Se um modelo importado aparece deitado ou espelhado, é isso.

## Treine

**1.** Qual é a sombra de $(4, -1, 6)$ no plano $yz$?

> [!resposta] Ver a resposta
>
> Zera o $x$: $(0, -1, 6)$.

**2.** O que é $z = 5$ no espaço?

> [!resposta] Ver a resposta
>
> Um plano deitado, a 5 de altura: um teto.

**3.** Meio de $(2, 4, -6)$ e $(0, 8, 2)$.

> [!resposta] Ver a resposta
>
> $(1, 6, -2)$.
