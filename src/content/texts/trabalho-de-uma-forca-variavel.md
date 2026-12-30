> [!definicao]
>
> O **trabalho** é a energia gasta para mover algo. Com força constante, é força vezes distância. Com força que **varia**, é a integral:

$$
W = \int_a^b \verde{F(x)}\, dx
$$

> [!analogia] O elástico
>
> Esticar um elástico o primeiro centímetro é fácil. O décimo exige muito mais. Você não pode dizer “fiz força de tanto”, porque a força **mudou** o tempo todo. O esforço total é a soma de cada centimetrinho, com a força que ele pediu.

```figura
titulo: Mola: dobrar a distância quadruplica o trabalho
plano: -0.4 6 -2 26
altura: 270
marcas: 1 5
controle: x 0.5 5.5 2 0.25
leitura: força: {4*x} N   trabalho: {2*x^2} J
curva neutro: 4*x 0 6
area verde: 4*x 0 x
ponto ambar: x 4*x
```

## Molas: a lei de Hooke

A força para esticar uma mola é proporcional ao **quanto ela já está esticada**: $F(x) = kx$. Então:

$$
W = \int_0^d kx\, dx = \frac{kd^2}{2}
$$

**Uma mola precisa de 40 N para ficar esticada 0,1 m. Qual o trabalho para esticá-la de 0 a 0,2 m?**

### 1. Ache k

$40 = k \cdot 0,1$: $k = 400$

### 2. Monte

$\int_0^{0,2} 400x\, dx$

### 3. Integre

$200 \cdot 0,04 = 8$

### 4. Unidade

**8 joules**

E de $0,2$ a $0,4$? $200(0,16 - 0,04) = 24$ J. O **mesmo** tamanho de puxão, com o triplo do trabalho.

> [!nao] Medir a partir do lugar errado
>
> $x$ é a distância até a posição **natural** da mola, e não o comprimento dela.

## Puxar uma corda

**Uma corda de 20 m, de 3 N por metro, está pendurada de um prédio. Qual o trabalho para puxá-la toda?** Quando faltam $x$ metros, o peso é $3x$:

$$
\int_0^{20} 3x\, dx = 600 \text{ J}
$$

Se fosse um peso fixo de 60 N, seriam 1200 J. A corda dá **metade**, porque vai ficando mais leve.

## Esvaziar um tanque

Aqui, cada **camada** de água sobe uma distância diferente. Fatie a água, e não o caminho.

```figura
titulo: Cada camada sobe uma altura diferente
plano: -4 5.4 -0.8 6.4
altura: igual
eixos: nenhum
retangulo neutro: -2.5 0 5 5
passo: A água vai até 4 m. O tanque tem 5.
retangulo verde: -2.5 0 5 4 | água
passo: A camada na altura y sobe 5 − y.
retangulo verde: -2.5 0 5 4
retangulo ambar: -2.5 1.5 5 0.3
seta ambar: 3.3 1.65 3.3 5
texto ambar: 4.4 3.3 | 5 − y
```

**Tanque cilíndrico de raio 2 m e altura 5 m, com água até 4 m. Trabalho para bombear tudo por cima?**

- Volume da camada: $\pi \cdot 2^2\, dy = 4\pi\, dy$
- Peso, com 9800 N por m³: $39200\pi\, dy$
- Distância: $5 - y$

$$
W = 39200\pi\int_0^4 (5 - y)\, dy = 39200\pi \cdot 12 \approx 1,48 \text{ milhão de J}
$$

É a energia de um chuveiro de 5500 W ligado por 4 minutos e meio.

> [!atencao] Em cada problema, pergunte o que varia
>
> Na mola, a **força**. Na corda, o **peso** que resta. No tanque, a **distância**. A integral se monta em torno disso.

## Indo mais fundo: sair da Terra

A gravidade enfraquece com a distância: $F(r) = \frac{GMm}{r^2}$. Quanto trabalho é preciso para levar algo **infinitamente** longe, a partir da superfície, de raio $R$?

$$
W = \int_R^{\infty} \frac{GMm}{r^2}\, dr = \frac{GMm}{R}
$$

A viagem é infinita, e o trabalho, **finito**. É uma [integral imprópria](/conceitos/integrais-improprias) que converge. Dê ao foguete essa energia na partida, $\frac{1}{2}mv^2 = \frac{GMm}{R}$, e ele nunca mais volta:

$$
v = \sqrt{\frac{2GM}{R}} \approx 11,2 \text{ km/s}
$$

É a **velocidade de escape**. Se a gravidade caísse como $\frac{1}{r}$, em vez de $\frac{1}{r^2}$, a integral **divergiria**, e nada jamais escaparia de lugar nenhum. O Voyager está saindo do Sistema Solar graças ao fato de $p = 2$ ser maior que 1.

## Treine

**1.** $F(x) = 3x^2$ newtons, de 0 a 2 m. Qual o trabalho?

> [!resposta] Ver a resposta
>
> $[x^3]_0^2 = 8$ J.

**2.** Mola com $k = 100$ N/m. Trabalho para esticar de 0 a 0,5 m?

> [!resposta] Ver a resposta
>
> $\frac{100 \cdot 0,25}{2} = 12,5$ J.

**3.** Uma corrente de 10 m pesa 50 N ao todo. Trabalho para puxá-la inteira para cima?

> [!resposta] Ver a resposta
>
> $5$ N por metro: $\int_0^{10} 5x\, dx = 250$ J.
