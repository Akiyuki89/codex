> [!definicao]
>
> Um triângulo tem seis divisões possíveis entre os lados. Três se chamam seno, cosseno e tangente. As outras três são as mesmas, **de cabeça para baixo**: **cossecante**, **secante** e **cotangente**.

> [!analogia] Quilômetros por litro ou litros por quilômetro
>
> Um carro faz 10 km com 1 litro. É a mesma coisa que gastar $\frac{1}{10}$ de litro por km. Dois números diferentes, **uma informação só**. A secante diz o mesmo que o cosseno, virado. Usa-se a que deixa a conta mais simples.

```figura
titulo: As mesmas duas medidas, divididas ao contrário
plano: -1.6 9 -1.4 4.8
altura: igual
eixos: nenhum
arco ambar: 0 0 1 0 36.87
passo: Seno 3/5. Virado: cossecante 5/3.
poligono neutro: 0 0 4 0 4 3
segmento verde: 4 0 4 3 | 3 @ 4.5 1.5
segmento verde: 0 0 4 3 | 5 @ 1.7 2
texto verde: 7 2.4 | sen = 3/5
texto verde: 7 1.2 | cossec = 5/3
passo: Cosseno 4/5. Virado: secante 5/4.
poligono neutro: 0 0 4 0 4 3
segmento lilas: 0 0 4 0 | 4 @ 2 -0.6
segmento lilas: 0 0 4 3 | 5 @ 1.7 2
texto lilas: 7 2.4 | cos = 4/5
texto lilas: 7 1.2 | sec = 5/4
passo: Tangente 3/4. Virada: cotangente 4/3.
poligono neutro: 0 0 4 0 4 3
segmento ambar: 4 0 4 3 | 3 @ 4.5 1.5
segmento ambar: 0 0 4 0 | 4 @ 2 -0.6
texto ambar: 7 2.4 | tg = 3/4
texto ambar: 7 1.2 | cotg = 4/3
```

## As definições

$$
\sec \theta = \frac{1}{\cos \theta} \qquad \operatorname{cossec} \theta = \frac{1}{\operatorname{sen} \theta} \qquad \operatorname{cotg} \theta = \frac{1}{\tg \theta} = \frac{\cos \theta}{\operatorname{sen} \theta}
$$

> [!atencao] Os nomes parecem trocados
>
> **Se**cante **não** é do seno. A regra é: cada par tem **um só** “co”. Secante com **co**sseno. **Co**ssecante com seno. **Co**tangente com tangente.

## Calcular

Ache a função conhecida e vire a fração.

```conta
Três viradas
\sec 60° = 1 \div \frac{1}{2} = 1 \cdot \frac{2}{1} = 2 | dividir por uma fração é multiplicar pela invertida
\operatorname{cossec} 45° = 1 \div \frac{\sqrt{2}}{2} = \frac{2}{\sqrt{2}} | o mesmo, com o seno de $45°$
\frac{2}{\sqrt{2}} \cdot \frac{\sqrt{2}}{\sqrt{2}} = \frac{2\sqrt{2}}{2} = \sqrt{2} | tire a raiz de baixo
\operatorname{cotg} 30° = 1 \div \frac{\sqrt{3}}{3} = \frac{3}{\sqrt{3}} = \sqrt{3} | a mesma limpeza: $\frac{3\sqrt{3}}{3}$
```

O **sinal** é o mesmo da função de origem. Virar uma fração não muda o sinal dela.

## Onde elas não existem

Não se divide por zero:

| Função | Não existe em | Porque |
| --- | --- | --- |
| secante | $90°$, $270°$, … | o cosseno é zero |
| cossecante | $0°$, $180°$, … | o seno é zero |
| cotangente | $0°$, $180°$, … | o seno é zero |

E os valores: como o cosseno fica entre $-1$ e $1$, a secante fica **fora** desse intervalo. Se $\cos\theta = 0,5$, a secante é 2; se $\cos\theta = 0,1$, é 10; se $\cos\theta = 1$, é 1. Ela é sempre maior ou igual a 1, ou menor ou igual a $-1$. O mesmo vale para a cossecante.

## O gráfico conta a história

```figura
titulo: O cosseno em cinza, a secante em verde
plano: -pi/2-0.2 3*pi/2+0.2 -4 4
altura: 250
marcas: pi/2 1
curva neutro: cos(x)
curva verde: 1/cos(x)
tracejado lilas: -pi/2 -4 -pi/2 4
tracejado lilas: pi/2 -4 pi/2 4
tracejado lilas: 3*pi/2 -4 3*pi/2 4
```

Onde o cosseno vale 1 ou $-1$, as duas se **tocam**. Onde ele passa pelo zero, a secante **dispara**: dividir por um número minúsculo dá um número enorme.

> [!nao] Secante não é arco cosseno
>
> $\sec \theta = \frac{1}{\cos \theta}$ recebe um ângulo e devolve um **número**. O arco cosseno recebe um número e devolve um **ângulo**. A tecla $\cos^{-1}$ da calculadora é a segunda, apesar da cara de fração.

## Para que servem

Quase tudo se faz só com seno e cosseno. Elas existem porque encurtam fórmulas. Compare:

$$
\frac{\text{distância}}{\cos \theta} \qquad\text{e}\qquad \text{distância} \cdot \sec \theta
$$

E aparecem nas versões da [relação fundamental](/conceitos/relacao-fundamental-da-trigonometria), como $\tg^2 \theta + 1 = \sec^2 \theta$.

> [!sim] Quando uma delas atrapalhar
>
> Troque tudo por seno e cosseno. É sempre permitido e quase sempre clareia a conta.

## Indo mais fundo: elas também estão no círculo

No desenho da tangente, o raio é prolongado até a reta encostada no círculo. A **altura** em que ele bate é a tangente. O **comprimento** do centro até ali é a **secante**.

O triângulo formado tem catetos $1$ e $\tg \theta$, e hipotenusa $\sec \theta$. Pitágoras entrega a fórmula de cima, sem conta:

$$
1^2 + \tg^2 \theta = \sec^2 \theta
$$

Com $60°$: $1 + (\sqrt{3})^2 = 1 + 3 = 4$, e $\sec^2 60° = 2^2 = 4$.

O nome vem daí: *secante* é a reta que **corta** o círculo, e *tangente*, a que **toca**.

## Treine

**1.** Em um triângulo de lados 5, 12 e 13, quanto vale a secante do menor ângulo?

> [!resposta] Ver a resposta
>
> O menor ângulo está de frente para o 5, então o adjacente é o 12.
>
> $\cos\theta = \frac{12}{13}$.
>
> Vire: $\sec\theta$ = **$\frac{13}{12}$** $\approx 1,08$.

**2.** Calcule $\sec 180°$ e $\operatorname{cossec} 270°$.

> [!resposta] Ver a resposta
>
> $\cos 180° = -1$ (esquerda do círculo): $\sec 180° = \frac{1}{-1} = -1$.
>
> $\operatorname{sen} 270° = -1$ (fundo): $\operatorname{cossec} 270° = \frac{1}{-1} = -1$.
>
> **$-1$** nos dois casos.

**3.** Simplifique $\tg \theta \cdot \cos \theta \cdot \operatorname{cossec} \theta$.

> [!resposta] Ver a resposta
>
> Troque tudo por seno e cosseno: $\frac{\operatorname{sen} \theta}{\cos \theta} \cdot \cos \theta \cdot \frac{1}{\operatorname{sen} \theta}$.
>
> O cosseno corta com o cosseno, e o seno com o seno.
>
> **1**, onde as três existem.
