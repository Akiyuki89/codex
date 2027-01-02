> [!definicao]
>
> Para uma **margem** $E$ e um valor crítico $z$ (1,96 para 95%), o tamanho necessário é

$$
n = \left(\frac{z\sigma}{E}\right)^2 \;\text{(média)} \qquad n = \frac{z^2\,p(1-p)}{E^2} \;\text{(proporção)}
$$

> [!analogia] Comprar foco
>
> Cada entrevistado é uma moeda na máquina de nitidez. As primeiras cem deixam a imagem reconhecível. Para dobrar a nitidez, a máquina pede **quatro vezes** o que você já pagou. Antes de começar, decida que nitidez você precisa. Para saber se é um gato ou um cachorro, não é preciso contar os pelos.

```figura
titulo: O custo de cada ponto a menos
plano: -0.5 10.5 -300 10300
altura: 260
marcas: 1 2000
controle: e 1 10 3 0.5
leitura: margem de {e} pontos: {9604/e^2} entrevistas
curva verde: 9604/x^2 0.97 10.5
ponto ambar: e 9604/e^2
```

## Isolar o n

```conta
Para a média
E = z \cdot \frac{\sigma}{\sqrt{n}} | a margem é o crítico vezes o erro padrão
\sqrt{n} = \frac{z\sigma}{E} | troque $\sqrt{n}$ e $E$ de lugar
n = \left(\frac{z\sigma}{E}\right)^2 | eleve ao quadrado
```

```conta
Para a proporção
\sigma = \sqrt{p(1 - p)} | o desvio de um “sim ou não”
n = \frac{z^2\,p(1-p)}{E^2} | ponha na fórmula da média: o quadrado tira a raiz
\frac{1,96^2 \cdot 0,25}{E^2} = \frac{0,96}{E^2} \approx \frac{1}{E^2} | com $p = 0,5$: o atalho
```

## Passo a passo: proporção

**Quantos entrevistar para uma margem de 3 pontos, com 95%?**

### 1. Sem palpite, p = 0,5

$p(1-p) = 0{,}25$, o maior valor possível

### 2. Aplique

$\frac{1{,}96^2 \cdot 0{,}25}{0{,}03^2} = \frac{0{,}9604}{0{,}0009} \approx 1067{,}1$

### 3. Arredonde para cima

$1068$

Atalho: $n \approx \frac{1}{E^2}$, que dá 1111.

## Passo a passo: média

**Tempo médio com margem de 2 minutos. Um teste rápido deu desvio 15.**

### 1. Aplique

$\left(\frac{1{,}96 \cdot 15}{2}\right)^2 = 14{,}7^2 \approx 216{,}1$

### 2. Arredonde para cima

$217$

**E de onde tirar o desvio antes de coletar?** De um estudo anterior, de um piloto com 20 ou 30 pessoas, ou da amplitude dividida por 4.

## A tabela da proporção

| Margem | $n$ (95%) |
| --- | --- |
| 10 pontos | 97 |
| 5 | 385 |
| 3 | 1 068 |
| 2 | 2 401 |
| 1 | 9 604 |

## População pequena

Em uma empresa de 500 pessoas, a fórmula pede 385 para 5 pontos. Mas ouvir 385 de 500 já é quase todo mundo. Corrija:

$$
n' = \frac{n}{1 + \frac{n-1}{N}} = \frac{385}{1 + \frac{384}{500}} \approx 218
$$

```conta
De onde vem a correção
E^2 = \frac{z^2p(1-p)}{n'} \cdot \frac{N - n'}{N - 1} | sem repor, a variância leva um fator a mais
\frac{n}{n'} \cdot \frac{N - n'}{N - 1} = 1 | divida por $E^2$: $\frac{z^2p(1-p)}{E^2}$ é o $n$ de antes
n'(N - 1) = n(N - n') | multiplique em cruz
n' = \frac{nN}{N + n - 1} = \frac{n}{1 + \frac{n-1}{N}} | junte os $n'$ e divida por $N$
\frac{385}{1 + 0,768} \approx 217,8 \to 218 | para cima
```

Só faz diferença quando a amostra passa de uns 5% da população.

> [!atencao] Conte quem não responde
>
> Se só 40% respondem, para ter 385 respostas é preciso convidar $\frac{385}{0{,}4} \approx 963$. E lembre que os 60% podem pensar diferente: mais convites não resolvem **isso**.

> [!nao] Cada subgrupo tem o seu n
>
> Quer falar de cada uma das 5 regiões com 5 pontos? São 385 **em cada**, e não no total.

> [!sim] Para comparar, a conta é outra
>
> Aqui, o alvo é a precisão de **um** número. Para ter boa chance de **perceber uma diferença** entre dois grupos, use o [poder do teste](/conceitos/poder-de-um-teste).

## Treine

**1.** $\sigma = 20$, margem 4, 95%. Quantos?

> [!resposta] Ver a resposta
>
> $$
> \left(\frac{1{,}96 \cdot 20}{4}\right)^2 = 9{,}8^2 = 96{,}04
> $$
>
> Para cima: **97**.

**2.** Você sabe que $p$ é perto de 10%. Margem de 3 pontos?

> [!resposta] Ver a resposta
>
> $p(1-p) = 0{,}1 \cdot 0{,}9 = 0{,}09$.
>
> $$
> \frac{1{,}96^2 \cdot 0{,}09}{0{,}03^2} = \frac{0{,}3457}{0{,}0009} \approx 384{,}2
> $$
>
> **385**, contra 1068 sem o palpite.

**3.** Uma pesquisa de 600 pessoas tem margem 4. Para margem 2?

> [!resposta] Ver a resposta
>
> Metade da margem pede $2^2 = 4$ vezes mais gente.
>
> $$
> 4 \cdot 600 = 2\,400
> $$
