> [!definicao]
>
> O **seno** de um ângulo é o cateto **oposto** dividido pela **hipotenusa**. Em palavras do dia a dia: **que fração do comprimento inclinado virou altura**.

$$
\operatorname{sen} \theta = \frac{\verde{\text{oposto}}}{\ambar{\text{hipotenusa}}}
$$

> [!analogia] Quanto da escada virou altura
>
> Encoste uma escada de 10 m na parede. Se ela alcança 5 m, **metade** da escada virou altura: o seno do ângulo é $0,5$. Se ela alcança 9 m, noventa por cento virou altura: seno $0,9$. Em pé, ela toda vira altura: seno **1**. Deitada, nada vira altura: seno **0**.

```figura
titulo: Incline a escada de tamanho 1 e leia o seno
plano: -0.4 1.7 -0.2 1.15
altura: igual
eixos: nenhum
controle: graus 0 90 30 5
leitura: sen {graus}° = {sen(graus*pi/180)}
segmento neutro: 0 0 1.5 0
segmento ambar: 0 0 cos(graus*pi/180) sen(graus*pi/180)
segmento verde: cos(graus*pi/180) 0 cos(graus*pi/180) sen(graus*pi/180)
arco lilas: 0 0 0.2 0 graus
ponto verde: cos(graus*pi/180) sen(graus*pi/180)
```

A linha verde é a altura. Como a escada mede 1, a altura **é** o seno.

## Ler um valor de seno

$$
\operatorname{sen} 30° = 0,5
$$

Leia assim: “em **qualquer** triângulo retângulo com um ângulo de $30°$, o lado oposto é **metade** da hipotenusa”. Hipotenusa de 8? Oposto de 4. De 100? De 50.

Não importa o tamanho, porque triângulos com os mesmos ângulos são [semelhantes](/conceitos/triangulos-e-semelhanca), e as divisões não mudam.

| Ângulo | Seno | Quanto virou altura |
| --- | --- | --- |
| $0°$ | $0$ | nada |
| $30°$ | $0,5$ | metade |
| $45°$ | cerca de $0,71$ | 71% |
| $60°$ | cerca de $0,87$ | 87% |
| $90°$ | $1$ | tudo |

## Três coisas que o seno sempre faz

- **Cresce** quando o ângulo vai de $0°$ a $90°$. Mais em pé, mais alto.
- **Fica entre 0 e 1.** O cateto nunca passa da hipotenusa.
- **Não tem unidade.** É metro dividido por metro: um número puro.

> [!nao] O dobro do ângulo não dá o dobro do seno
>
> $\operatorname{sen} 30° = 0,5$, mas $\operatorname{sen} 60°$ é $0,87$, e não $1$. No começo a escada sobe depressa. Perto de ficar em pé, mais alguns graus quase não mudam a altura.

> [!atencao] O seno não é um número que multiplica
>
> “$\operatorname{sen}$” sozinho não vale nada, como “raiz de” sozinho. Ele precisa de um ângulo. Por isso não dá para cortar o “sen” de cima e de baixo de uma fração.

## Usar o seno

**Achar a altura.** Uma rampa de 12 m tem $30°$ de inclinação. Quanto ela sobe?

$$
\text{altura} = \ambar{\text{hipotenusa}} \cdot \operatorname{sen} \theta = 12 \cdot 0,5 = 6 \text{ m}
$$

**Achar a hipotenusa.** Uma pipa está a 40 m de altura, e a linha esticada faz $60°$ com o chão. Quanta linha foi solta?

$$
\text{linha} = \frac{\text{altura}}{\operatorname{sen} 60°} \approx \frac{40}{0,866} \approx 46,2 \text{ m}
$$

> [!sim] Multiplica ou divide?
>
> Pense no tamanho da resposta. A altura é **menor** que a hipotenusa: multiplique pelo seno, que é menor que 1. A hipotenusa é **maior** que a altura: divida.

## Achar o seno a partir dos lados

No triângulo de lados 3, 4 e 5, com o ângulo de frente para o 3:

$$
\operatorname{sen} \theta = \frac{3}{5} = 0,6
$$

E de frente para o 4: $\frac{4}{5} = 0,8$. Mesmo triângulo, ângulos diferentes, senos diferentes.

## Indo mais fundo: de onde veio o nome

O nome não tem nada a ver com triângulo: nasceu de um **erro de tradução**. Matemáticos da Índia usavam a palavra *jya*, “corda de arco”. Os árabes a escreveram pelo som, *jiba*, sem as vogais. Séculos depois, quem traduziu para o latim leu *jaib*, “dobra, baía”, e escreveu *sinus*. Daí veio “seno”.

A corda de arco faz sentido: em um círculo, o seno é **metade da corda** que liga um ponto ao seu espelho. É o que o [ciclo trigonométrico](/conceitos/ciclo-trigonometrico) vai mostrar.

## Treine

**1.** Em um triângulo retângulo, a hipotenusa mede 20 e um ângulo mede $30°$. Quanto mede o lado de frente para ele?

> [!resposta] Ver a resposta
>
> $20 \cdot 0,5 = 10$.

**2.** Em um triângulo de lados 5, 12 e 13, qual é o seno do menor ângulo?

> [!resposta] Ver a resposta
>
> O menor ângulo olha para o 5: $\frac{5}{13} \approx 0,38$.

**3.** Alguém calculou um seno e achou $1,2$. O que aconteceu?

> [!resposta] Ver a resposta
>
> A divisão foi feita ao contrário, ou o lado de baixo não era a hipotenusa. O seno nunca passa de 1.
