> [!definicao]
>
> Uma superfície é **não orientável** quando não dá para distinguir um lado do outro. A mais simples é a **fita de Möbius**: uma tira com **meia torção** e as pontas coladas.

> [!analogia] A formiga
>
> Ela anda pelo meio da fita, sempre em frente, sem passar por cima de borda nenhuma. Depois de uma volta, está no mesmo lugar, do **outro** lado do papel. Mais uma volta, e está de volta ao começo. Para ela, nunca houve outro lado.

```figura
titulo: Siga a formiga
plano: -3.4 3.4 -2.2 2.6
altura: igual
eixos: nenhum
vista: 30 35
controle: g 0 12.5 5 0.1
leitura: {g/6.2832} voltas. A seta é a cabeça da formiga: em uma volta, virou
superficie3 neutro: (2+v*cos(u/2))*cos(u) (2+v*cos(u/2))*sen(u) v*sen(u/2) 0 6.2832 -0.7 0.7
curva3 lilas: 2*cos(t) 2*sen(t) 0 0 6.2832
seta3 ambar: 2*cos(g) 2*sen(g) 0 (2-0.9*sen(g/2))*cos(g) (2-0.9*sen(g/2))*sen(g) 0.9*cos(g/2)
```

## Faça agora

### 1. Recorte uma tira

3 cm por 30

### 2. Vire uma ponta

meia-volta

### 3. Cole

e risque uma linha pelo meio, sem tirar o lápis

### 4. Veja

a linha volta ao começo e está nos “dois” lados

Passe o dedo na borda: ela também é **uma só**, com o dobro do comprimento.

## Corte

| Corte | Resultado |
| --- | --- |
| no meio | **uma** fita, duas vezes mais longa, com 2 torções inteiras |
| a um terço da borda | **duas** fitas entrelaçadas |

> [!nao] Não é mágica, é a borda
>
> A fita tem uma borda só. Cortar no meio cria **outra** borda, e a fita passa a ter duas, como uma comum, sem se separar.

## A equação

$$
x = \left(2 + v\cos\tfrac{u}{2}\right)\cos u \quad y = \left(2 + v\cos\tfrac{u}{2}\right)\operatorname{sen}u
$$

$$
z = v\operatorname{sen}\tfrac{u}{2}
$$

$u$ dá a volta e $v$ atravessa a tira. O segredo é o $\frac{u}{2}$: em uma volta inteira, a tira só virou **meia**. Em $u = 360°$, $v$ virou $-v$. É uma superfície [regrada](/conceitos/superficies-regradas): $v$ anda em reta.

```conta
Dar uma volta na fita
u = 0: \quad \cos 0 = 1,\; \operatorname{sen}0 = 0 | no começo
(2 + v,\; 0,\; 0) | o ponto de largura $v$
u = 360°: \quad \cos 180° = -1,\; \operatorname{sen}180° = 0 | depois da volta, a **metade** é 180°
(2 - v,\; 0,\; 0) | é o lugar da largura $-v$: a borda de cima encontrou a de baixo
u = 720°: \quad \cos 360° = 1 | mais uma volta
(2 + v,\; 0,\; 0) | agora sim, o começo
```

## O problema do normal

Em uma esfera, você escolhe “para fora” e todo ponto concorda. Na fita, escolha um normal e carregue-o por uma volta: ele chega **ao contrário**. Não há escolha que funcione na fita inteira.

```conta
O normal no meio da fita
\vec{a} = (-\operatorname{sen}u,\; \cos u,\; 0) | a direção de andar, no meio ($v = 0$)
\vec{b} = \left(\cos\tfrac{u}{2}\cos u,\; \cos\tfrac{u}{2}\operatorname{sen}u,\; \operatorname{sen}\tfrac{u}{2}\right) | a direção que atravessa a tira
u = 0: \quad (0, 1, 0) \times (1, 0, 0) = (0, 0, -1) | o normal no começo
u = 360°: \quad (0, 1, 0) \times (-1, 0, 0) = (0, 0, 1) | no **mesmo ponto**, depois da volta: o contrário
```

Consequência séria: o [fluxo](/conceitos/integrais-de-superficie) através dela não faz sentido, e o [teorema de Stokes](/conceitos/teorema-de-stokes) não se aplica. Todo livro que diz “superfície orientável” está excluindo esta.

E uma luva direita que dá a volta por **dentro** da fita volta como luva esquerda.

## A garrafa de Klein

Cole a borda da fita de Möbius na borda de outra igual. Ou pegue um cano e cole uma boca na outra **por dentro**. Sai uma superfície sem borda, sem dentro e sem fora. No nosso espaço, ela é obrigada a se atravessar. Em **quatro** dimensões, não precisaria.

| | Lados | Bordas |
| --- | --- | --- |
| cilindro aberto | 2 | 2 |
| fita de Möbius | **1** | **1** |
| esfera, [toro](/conceitos/toro) | 2 | 0 |
| garrafa de Klein | **1** | 0 |

> [!sim] Serve para algo
>
> Correias de máquina com meia torção gastam por igual nos “dois” lados e duram o dobro. Fitas de impressora e de gravação já usaram o truque. O símbolo da reciclagem é uma fita de Möbius. E o conjunto das [retas](/conceitos/feixe-de-retas) do plano, se você der um lugar a cada uma, tem a forma de uma.

## Treine

**1.** Tira com torção **inteira** (360°). Quantos lados?

> [!resposta] Ver a resposta
>
> Duas meias torções: a ponta de cima volta para cima.
>
> $v$ vira $-v$ e depois $v$ de novo.
>
> **Dois** lados: só número ímpar de meias torções dá um.

**2.** Tira de 30 cm. Tamanho da borda da Möbius?

> [!resposta] Ver a resposta
>
> A borda percorre o lado de cima e depois o de baixo, sem parar.
>
> $30 + 30 = 60$ cm, em um fio só.

**3.** Quantas voltas a formiga dá até voltar ao mesmo ponto do mesmo lado?

> [!resposta] Ver a resposta
>
> Uma volta: mesmo ponto, outro lado.
>
> Duas voltas: mesmo ponto, mesmo lado.
>
> São **duas**.
