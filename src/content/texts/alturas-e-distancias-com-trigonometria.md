> [!definicao]
>
> Aqui a trigonometria sai do papel. O trabalho é **traduzir** uma situação em um triângulo retângulo. Feito o desenho, a conta costuma ter **uma** linha.

> [!analogia] O detetive e o mapa
>
> A história vem cheia de detalhes: a cor do prédio, o nome da rua, o barco. O detetive risca tudo o que não é **ângulo** nem **comprimento** e fica com três traços no papel. É ali que o caso se resolve.

```figura
titulo: Da cena ao triângulo
plano: -1.4 10 -1.2 6.4
altura: igual
eixos: nenhum
segmento neutro: -0.6 0 9.4 0
passo: Uma pessoa olha o topo de um prédio.
retangulo neutro: 7 0 2 5.6 | prédio @ 8 2.8
segmento neutro: 1 0 1 1.2
disco neutro: 1 1.3 0.2
passo: Trace a linha dos olhos: uma deitada, outra até o topo.
retangulo neutro: 7 0 2 5.6 | prédio @ 8 2.8
segmento neutro: 1 0 1 1.2
tracejado lilas: 1 1.3 7 1.3
segmento ambar: 1 1.3 7 5.6
arco verde: 1 1.3 1.1 0 35.6 | elevação @ 3.5 1.8
passo: Sobrou um triângulo retângulo. O resto é distração.
poligono verde: 1 1.3 7 1.3 7 5.6
arco ambar: 1 1.3 1.1 0 35.6
texto lilas: 4 0.7 | distância
texto verde: 8.3 3.4 | altura
```

## Para cima e para baixo

- **Ângulo de elevação:** da horizontal **para cima**, até o que você olha.
- **Ângulo de depressão:** da horizontal **para baixo**.

> [!atencao] Sempre a partir da horizontal
>
> De cima de um farol, o ângulo de depressão **não** é o que a visão faz com a parede do farol. É o que ela faz com a linha do **horizonte**. Os dois somam $90°$.

E um atalho: se o farol vê o barco com depressão de $20°$, o barco vê o farol com **elevação** de $20°$. O horizonte de um é paralelo ao mar do outro, e as paralelas repetem o ângulo.

```figura
titulo: Quem olha de cima e quem olha de baixo veem o mesmo ângulo
plano: -1 10 -1 5
altura: igual
eixos: nenhum
segmento neutro: 0 0 9.4 0
segmento neutro: 1 0 1 3.4
tracejado neutro: 1 3.4 8.4 3.4
segmento ambar: 1 3.4 8 0
ponto verde: 1 3.4
ponto lilas: 8 0
arco verde: 1 3.4 1.6 334.1 360 | depressão @ 4.2 2.9
arco lilas: 8 0 1.6 154.1 180 | elevação @ 5 0.42
```

## Problema 1: a altura do prédio

**Você está a 20 m de um prédio e vê o topo a $60°$. Seus olhos estão a 1,70 m do chão.**

### 1. Desenhe

O adjacente é a distância, 20 m. O oposto é a altura **a partir dos olhos**.

### 2. Escolha

Oposto e adjacente: **tangente**.

### 3. Calcule

$h = 20 \cdot \tg 60° = 20\sqrt{3} \approx 34,6$ m

### 4. Complete

Some os olhos: $34,6 + 1,7 = 36,3$ m

```conta
As contas do passo 3
\tg 60° = \frac{h}{20} | oposto sobre adjacente
h = 20 \cdot \tg 60° = 20\sqrt{3} | multiplique por 20; $\tg 60° = \sqrt{3}$
h \approx 20 \cdot 1,732 = 34,64 | a partir dos **olhos**
34,64 + 1,70 = 36,34 | a partir do chão
```

> [!nao] Esquecer os olhos
>
> O triângulo começa na altura dos seus **olhos**, e não no chão. Esse 1,70 m é o erro número um desse tipo de problema.

## Problema 2: a largura do rio

**Há uma árvore bem na sua frente, na outra margem. Você anda 50 m pela sua margem e agora vê a árvore a $35°$ da margem.**

O caminho andado e a largura do rio formam um ângulo **reto**. A largura é o oposto, e os 50 m, o adjacente:

```conta
A largura
\tg 35° = \frac{\ell}{50} | a largura é o oposto, e o caminho andado, o adjacente
\ell = 50 \cdot \tg 35° \approx 50 \cdot 0,700 | multiplique por 50
\ell \approx 35 | em metros
```

Você mediu o rio sem molhar os pés.

## Problema 3: não dá para chegar à base

**Um morro. De um ponto, o topo está a $30°$. Andando 100 m em direção a ele, a $45°$. Qual é a altura?**

Chame de $x$ a distância que ainda falta até embaixo do topo. Há **dois** triângulos com a mesma altura $h$:

```conta
Duas equações, duas letras
\tg 45° = \frac{h}{x} = 1 \Rightarrow x = h | do segundo ponto, mais perto
\tg 30° = \frac{h}{x + 100} | do primeiro ponto, 100 m mais longe
\frac{h}{h + 100} = \frac{\sqrt{3}}{3} \approx 0,577 | troque $x$ por $h$
h = 0,577(h + 100) = 0,577h + 57,7 | multiplique por $h + 100$ e abra
0,423h = 57,7 | tire $0,577h$ dos dois lados
h = \frac{57,7}{0,423} \approx 137 | divida: 137 m
\frac{137}{237} \approx 0,578 | prova: é mesmo a tangente de $30°$
```

```figura
titulo: Dois ângulos, uma altura
plano: -1 11 -1.3 5.4
altura: igual
eixos: nenhum
segmento neutro: 0 0 9 0
passo: Do primeiro ponto, 30°.
segmento lilas: 0 0 3+3*raiz(3) 3+1.732 | h @ 8.8 2.3
segmento ambar: 3+3*raiz(3) 0 3+3*raiz(3) 3+1.732
arco lilas: 0 0 1.2 0 30 | 30° @ 1.9 0.45
passo: Mais perto, 45°. A diferença entre os dois entrega a altura.
segmento lilas: 0 0 3+3*raiz(3) 3+1.732 | h @ 8.8 2.3
segmento ambar: 3+3*raiz(3) 0 3+3*raiz(3) 3+1.732
arco lilas: 0 0 1.2 0 30 | 30° @ 1.9 0.45
segmento verde: 3.464 0 3+3*raiz(3) 3+1.732
arco verde: 3.464 0 1 0 45 | 45° @ 5.3 0.45
texto neutro: 1.7 -0.7 | 100 m
```

## O roteiro geral

1. **Desenhe**, mesmo torto.
2. Marque o **ângulo reto**: chão com parede, margem com largura.
3. Escreva os números no desenho e uma letra no que falta.
4. Escolha a função [pelo par de lados](/conceitos/qual-usar-seno-cosseno-ou-tangente).
5. Responda **a pergunta**, com unidade. Às vezes falta somar algo.
6. Desconfie: um prédio de 3.000 m está errado.

## Indo mais fundo: o tamanho da Terra com uma vareta

Por volta de 240 a.C., Eratóstenes soube que, em certo dia, o sol ficava **a pino** na cidade de Siena, sem sombra nenhuma. Na mesma hora, em Alexandria, uma vareta fazia sombra, com um ângulo de cerca de $7,2°$.

Os raios do sol chegam quase paralelos. Então aqueles $7,2°$ são o ângulo **entre as duas cidades**, visto do centro da Terra. E $7,2°$ é $\frac{1}{50}$ de volta:

$$
\text{volta da Terra} = 50 \cdot \text{distância entre as cidades}
$$

Com cerca de 800 km entre elas, dá uns **40.000 km**, muito perto do valor atual. Uma vareta, uma sombra e um ângulo.

## Treine

**1.** De cima de um prédio de 45 m, um carro é visto com ângulo de depressão de $45°$. A que distância da base ele está?

> [!resposta] Ver a resposta
>
> A depressão de $45°$ é igual à elevação vista do carro.
>
> $\tg 45° = \frac{45}{d} = 1$, então $d = 45$.
>
> **45 m**.

**2.** Uma torre faz sombra de 18 m quando o sol está a $30°$ do horizonte. Qual é a altura dela?

> [!resposta] Ver a resposta
>
> A sombra é o adjacente, e a torre, o oposto: $\tg 30° = \frac{h}{18}$.
>
> $h = 18 \cdot \frac{\sqrt{3}}{3} = 6\sqrt{3}$.
>
> $6 \cdot 1,732 \approx$ **10,4 m**.

**3.** Um avião sobe a $12°$. Quantos metros ele ganha de altura depois de voar 5 km? Use $\operatorname{sen} 12° \approx 0,208$.

> [!resposta] Ver a resposta
>
> Os 5 km são o caminho inclinado, a hipotenusa. A altura é o oposto: seno.
>
> $h = 5000 \cdot \operatorname{sen} 12° \approx 5000 \cdot 0,208$.
>
> **1.040 m**.
