> [!definicao]
>
> O **centro de massa** é o ponto em que uma peça se **equilibra**. Para uma chapa uniforme embaixo de $y = f(x)$, com área $A$:

$$
\bar{x} = \frac{1}{A}\int_a^b x\, f(x)\, dx \qquad\qquad \bar{y} = \frac{1}{A}\int_a^b \frac{f(x)^2}{2}\, dx
$$

> [!analogia] A gangorra
>
> Uma criança de 20 kg e um adulto de 60 kg querem equilibrar a gangorra. O apoio precisa ficar **mais perto do adulto**: três vezes mais perto. O centro de massa é o lugar do apoio. Cada pedacinho da peça puxa para o seu lado, com força proporcional ao **peso** e à **distância**.

```figura
titulo: Ache o ponto de equilíbrio
plano: -0.8 11.6 -1.5 3.1
altura: igual
eixos: nenhum
controle: massa 10 90 60 5
leitura: {massa} kg à direita, 20 kg à esquerda: apoio em {10*massa/(massa+20)}
segmento neutro: 0 0 10 0
disco lilas: 0 0.75 0.7 | 20
disco verde: 10-0.1 0.4+0.012*massa 0.35+0.012*massa
poligono ambar: 10*massa/(massa+20) 0 10*massa/(massa+20)-0.5 -1.1 10*massa/(massa+20)+0.5 -1.1
```

## Pontos soltos

Média das posições, com pesos:

```conta
De onde vem: a gangorra parada
m_1(\bar{x} - x_1) = m_2(x_2 - \bar{x}) | no equilíbrio, massa vezes distância é igual dos dois lados
m_1\bar{x} - m_1x_1 = m_2x_2 - m_2\bar{x} | distribua
m_1\bar{x} + m_2\bar{x} = m_1x_1 + m_2x_2 | junte os $\bar{x}$ de um lado
\bar{x} = \frac{m_1x_1 + m_2x_2}{m_1 + m_2} | ponha $\bar{x}$ em evidência e divida pela massa total
```

```conta
Com números: 20 kg em $x = 0$ e 60 kg em $x = 10$
\bar{x} = \frac{20 \cdot 0 + 60 \cdot 10}{20 + 60} | cada posição vezes a sua massa
= \frac{600}{80} = 7,5 | o lugar do apoio
20 \cdot 7,5 = 150 \qquad 60 \cdot 2,5 = 150 | confira: os dois lados puxam igual
```

O adulto fica a $2,5$ do apoio, e a criança, a $7,5$. Três vezes mais longe. Com mais massas, continue somando em cima e embaixo.

É a conta da sua **média escolar** com pesos. A nota é a posição, o peso é a massa.

## Uma barra que engrossa

**Barra de 0 a 3 m, com densidade $\rho(x) = 2 + x$ kg por metro.**

Um pedacinho de largura $dx$ tem massa $\rho(x)\, dx$. Troque as somas por integrais:

```conta
A massa total
\int_0^3 (2 + x)\, dx = \left[2x + \frac{x^2}{2}\right]_0^3 | some a massa dos pedacinhos
= 6 + 4,5 = 10,5\ \text{kg} | ponha 3; em zero, nada
```

```conta
Posição vezes massa, e a divisão
\int_0^3 x(2 + x)\, dx = \int_0^3 (2x + x^2)\, dx | cada pedacinho puxa com a sua distância
= \left[x^2 + \frac{x^3}{3}\right]_0^3 = 9 + 9 = 18 | o momento total
\bar{x} = \frac{18}{10,5} \approx 1,71\ \text{m} | divida pela massa
```

Passa do meio, $1,5$, para o lado mais pesado. Faz sentido.

## Uma chapa

```conta
De onde vêm as duas fórmulas
\text{tirinha em } x:\; \text{massa } f(x)\, dx | chapa uniforme: a massa é a área da tirinha
\text{centro dela: } \left(x, \frac{f(x)}{2}\right) | um retângulo se equilibra no meio da altura
\bar{x} = \frac{1}{A}\int_a^b x \cdot f(x)\, dx | média das posições em $x$, com a área como peso
\bar{y} = \frac{1}{A}\int_a^b \frac{f(x)}{2} \cdot f(x)\, dx | a mesma média, com as alturas: daí o $\frac{f^2}{2}$
```

**Chapa embaixo de $y = x^2$, de 0 a 2.**

```conta
Área e posição deitada
A = \int_0^2 x^2\, dx = \frac{8}{3} | dividir por $\frac{8}{3}$ é multiplicar por $\frac{3}{8}$
\int_0^2 x \cdot x^2\, dx = \left[\frac{x^4}{4}\right]_0^2 = 4 | o momento em $x$
\bar{x} = \frac{3}{8} \cdot 4 = 1,5 | divida pela área
```

```conta
Posição em pé
\int_0^2 \frac{(x^2)^2}{2}\, dx = \left[\frac{x^5}{10}\right]_0^2 = \frac{32}{10} = 3,2 | metade da altura, vezes a altura
\bar{y} = \frac{3}{8} \cdot 3,2 = 1,2 | divida pela área
```

```figura
titulo: A chapa se equilibra em (1,5; 1,2)
plano: -0.3 2.6 -0.4 4.4
altura: 270
curva verde: x^2 0 2
area verde: x^2 0 2
passo: Cada tirinha em pé tem o seu centro na metade da altura.
retangulo ambar: 1.5 0 0.08 2.25
ponto ambar: 1.54 1.125 | metade @ 1.02 1.4
passo: A média de todos esses centros é o centro da chapa.
ponto lilas: 1.5 1.2 | centro @ 1.15 0.75
```

Repare que o centro, $(1,5;\; 1,2)$, fica perto do lado alto da chapa, à direita, onde há mais material.

## Atalhos

- **Simetria:** se a peça tem um eixo de simetria, o centro está nele. No círculo e no retângulo, é o meio.
- **Triângulo:** a média dos três vértices, a **um terço** da altura a partir da base.
- **Peças compostas:** junte os centros das partes, cada um com a sua área como peso. Buraco tem peso **negativo**.

```conta
Uma peça em L: um quadrado de lado 2 e, colado à direita, um de lado 1
\text{grande: área } 4, \text{ centro } (1, 1) | o canto de baixo está em $(0, 0)$
\text{pequeno: área } 1, \allowbreak \text{ centro } (2,5;\; 0,5) | ele vai de $x = 2$ a 3 e de $y = 0$ a 1
\bar{x} = \frac{4 \cdot 1 + 1 \cdot 2,5}{5} = 1,3 | média com pesos 4 e 1
\bar{y} = \frac{4 \cdot 1 + 1 \cdot 0,5}{5} = 0,9 | o mesmo, com as alturas
```

> [!nao] Achar que divide a área ao meio
>
> O centro de massa não é onde a área fica metade para cada lado. Um pedaço pequeno e **longe** pesa tanto quanto um grande e perto.

> [!atencao] Pode ficar fora da peça
>
> O centro de uma rosquinha está no **buraco**.

## Indo mais fundo: Pappus e o atleta

**O salto em altura.** Desde 1968, atletas passam a vara de **costas**, com o corpo arqueado. Nessa curva, o centro de massa pode ficar **fora** do corpo, um pouco **abaixo** da vara. O corpo passa por cima enquanto o centro passa por baixo. Como a energia do salto só decide a altura do centro, os atletas ganharam centímetros sem pular mais forte.

**O teorema de Pappus**, do século IV, liga este tópico ao volume. Ao girar uma região em torno de um eixo:

$$
V = \text{área} \times \text{caminho do centro} = A \cdot 2\pi\bar{r}
$$

Uma rosquinha é um disco de raio $a$ girando a uma distância $R$ do eixo. Volume: $\pi a^2 \cdot 2\pi R = 2\pi^2 a^2 R$. Com anéis e trocas trigonométricas, daria uma página. Usando ao contrário, ele acha centros: o do meio disco, por exemplo, a partir do volume da esfera, fica em $\frac{4r}{3\pi}$.

```conta
O centro do meio disco, por Pappus
\frac{4}{3}\pi r^3 = \frac{\pi r^2}{2} \cdot 2\pi\bar{y} | girar o meio disco em volta do diâmetro dá a esfera
\frac{4}{3}\pi r^3 = \pi^2 r^2\,\bar{y} | o 2 cancela
\bar{y} = \frac{4\pi r^3}{3\pi^2 r^2} = \frac{4r}{3\pi} | isole; um $\pi$ e $r^2$ cancelam. Dá $0,42r$
```

## Treine

**1.** 5 kg em $x = 2$ e 15 kg em $x = 6$. Onde está o centro?

> [!resposta] Ver a resposta
>
> $$
> \bar{x} = \frac{5 \cdot 2 + 15 \cdot 6}{5 + 15} = \frac{10 + 90}{20} = 5
> $$
>
> Confira: $5 \cdot 3 = 15$ de um lado e $15 \cdot 1 = 15$ do outro.

**2.** Centro da chapa embaixo de $y = x$, de 0 a 3.

> [!resposta] Ver a resposta
>
> Área: $\int_0^3 x\, dx = 4,5$.
>
> $$
> \bar{x} = \frac{1}{4,5}\int_0^3 x^2\, dx = \frac{9}{4,5} = 2 \qquad \bar{y} = \frac{1}{4,5}\int_0^3 \frac{x^2}{2}\, dx = \frac{4,5}{4,5} = 1
> $$
>
> O centro é **$(2, 1)$**. Confere com a média dos vértices $(0, 0)$, $(3, 0)$ e $(3, 3)$: $\frac{6}{3}$ e $\frac{3}{3}$.

**3.** Volume de um anel feito ao girar um quadrado de lado 2 com o centro a 5 do eixo.

> [!resposta] Ver a resposta
>
> Pappus: área vezes o caminho do centro. A área é $2 \cdot 2 = 4$, e o centro dá uma volta de raio 5.
>
> $$
> V = 4 \cdot 2\pi \cdot 5 = 40\pi \approx 126
> $$
