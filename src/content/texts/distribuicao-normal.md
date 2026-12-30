> [!definicao]
>
> $X$ tem distribuição **normal** com média $\mu$ e desvio padrão $\sigma$, escrita $N(\mu, \sigma^2)$, se a densidade é

$$
f(x) = \frac{1}{\sigma\sqrt{2\pi}}\;e^{-\frac{1}{2}\left(\frac{x-\mu}{\sigma}\right)^2}
$$

> [!analogia] A parede de pregos
>
> Uma bolinha desce batendo em muitos pregos. Em cada um, vai um pouquinho para a esquerda ou para a direita. Para chegar na ponta, teria de ir **sempre** para o mesmo lado. Quase todas se compensam e caem perto do meio. A altura de uma pessoa é igual: centenas de genes, comida, sono, cada um empurrando um pouquinho.

```figura
titulo: A média desloca, o desvio alarga
plano: -6.4 6.4 -0.05 0.86
altura: 270
marcas: 2 0
controle: m -3 3 0 0.5
controle: s 0.5 2 1 0.25
leitura: centro {m}, desvio {s}, altura no topo {0.3989/s}
curva neutro: 0.3989*exp(-x^2/2)
area verde: 0.3989/s*exp(-((x-m)/s)^2/2) -6.4 6.4
segmento ambar: m 0 m 0.3989/s
```

## Ler a fórmula sem medo

- $\frac{x - \mu}{\sigma}$: a quantos desvios $x$ está da média.
- O quadrado: tanto faz o lado.
- $e^{-\cdots}$: quanto mais longe, mais baixo, e **muito** depressa.
- $\frac{1}{\sigma\sqrt{2\pi}}$: só ajusta a altura para a área ser 1.

Ninguém calcula chance com essa fórmula na mão: a integral dela **não tem** fórmula fechada. Usa-se o [escore z](/conceitos/escore-z) e uma [tabela](/conceitos/tabela-da-normal).

## Propriedades

1. **Simétrica** em torno de $\mu$: metade da área de cada lado.
2. O topo está em $\mu$, e a curva muda de curvatura em $\mu \pm \sigma$.
3. Nunca encosta no eixo, mas depois de $4\sigma$ quase não há área.
4. $aX + b$ é normal, com média $a\mu + b$ e desvio $|a|\sigma$.
5. Soma de normais independentes é normal.

## Passo a passo

**Pacotes de café têm média 500 g e desvio 5 g. Que fração tem menos de 490 g?**

### 1. Distância em desvios

$\frac{490 - 500}{5} = -2$

### 2. Área à esquerda de −2

$\approx 2{,}3\%$ (pela tabela)

### 3. Leia

uns 23 pacotes em cada mil

## O que costuma ser normal, e o que não é

| Parece normal | Não é |
| --- | --- |
| altura de adultos do mesmo sexo | renda |
| erro de medição | tempo de espera |
| médias de muitas coisas | preço de casas |
| peso de peças iguais | seguidores em rede social |

> [!atencao] “Normal” não é “o certo”
>
> O nome não quer dizer que os outros dados estejam errados. Muita coisa importante tem cauda comprida de um lado só. Supor normal onde não é faz subestimar os extremos, e foi parte da história de várias crises financeiras.

> [!sim] A pista do bom senso
>
> Se a média é 20 minutos e o desvio é 25, a normal daria uma boa fatia de tempos **negativos**. Impossível: não é normal. Quando o desvio é grande perto da média e o valor não pode ser negativo, desconfie.

## Treine

**1.** Notas normais de média 6 e desvio 1,5. Que fração tira mais de 6?

> [!resposta] Ver a resposta
>
> Metade, por simetria.

**2.** $X \sim N(10, 9)$. Qual é o desvio?

> [!resposta] Ver a resposta
>
> 3: o segundo número é a **variância**.

**3.** $X \sim N(10, 9)$ e $Y = 2X + 1$. Distribuição de $Y$?

> [!resposta] Ver a resposta
>
> Normal com média 21 e desvio 6.
