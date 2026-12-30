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

$$
\bar{x} = \frac{m_1 x_1 + m_2 x_2 + \ldots}{m_1 + m_2 + \ldots}
$$

Com 20 kg em $x = 0$ e 60 kg em $x = 10$: $\frac{600}{80} = 7,5$. O adulto fica a $2,5$ do apoio, e a criança, a $7,5$. Três vezes mais, como na gangorra.

É a conta da sua **média escolar** com pesos. A nota é a posição, o peso é a massa.

## Uma barra que engrossa

**Barra de 0 a 3 m, com densidade $\rho(x) = 2 + x$ kg por metro.**

### 1. Massa

$\int_0^3 (2 + x)\, dx = 10,5$

### 2. Momento

$\int_0^3 x(2 + x)\, dx = 9 + 9 = 18$

### 3. Divida

$\bar{x} = \frac{18}{10,5} \approx 1,71$

### 4. Confira

Passa do meio, $1,5$, para o lado mais pesado

## Uma chapa

**Chapa embaixo de $y = x^2$, de 0 a 2.** Área: $\frac{8}{3}$.

$$
\bar{x} = \frac{3}{8}\int_0^2 x^3\, dx = \frac{3}{8} \cdot 4 = 1,5 \qquad \bar{y} = \frac{3}{8}\int_0^2 \frac{x^4}{2}\, dx = \frac{3}{8} \cdot 3,2 = 1,2
$$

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

O $\frac{f(x)}{2}$ do $\bar{y}$ é isto: o centro de uma tirinha está na **metade** da altura dela.

## Atalhos

- **Simetria:** se a peça tem um eixo de simetria, o centro está nele. No círculo e no retângulo, é o meio.
- **Triângulo:** a média dos três vértices, a **um terço** da altura a partir da base.
- **Peças compostas:** junte os centros das partes, cada um com a sua área como peso. Buraco tem peso **negativo**.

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

## Treine

**1.** 5 kg em $x = 2$ e 15 kg em $x = 6$. Onde está o centro?

> [!resposta] Ver a resposta
>
> $\frac{10 + 90}{20} = 5$.

**2.** Centro da chapa embaixo de $y = x$, de 0 a 3.

> [!resposta] Ver a resposta
>
> Triângulo com vértices $(0, 0)$, $(3, 0)$ e $(3, 3)$: média $(2, 1)$.

**3.** Volume de um anel feito ao girar um quadrado de lado 2 com o centro a 5 do eixo.

> [!resposta] Ver a resposta
>
> Pappus: $4 \cdot 2\pi \cdot 5 = 40\pi$.
