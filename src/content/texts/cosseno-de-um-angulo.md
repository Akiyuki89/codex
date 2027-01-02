> [!definicao]
>
> O **cosseno** de um ângulo é o cateto **adjacente** dividido pela **hipotenusa**. Em palavras do dia a dia: **que fração do comprimento inclinado ficou no chão**.

$$
\cos \theta = \frac{\lilas{\text{adjacente}}}{\ambar{\text{hipotenusa}}}
$$

> [!analogia] A sombra ao meio-dia
>
> Com o sol bem em cima, segure um cabo de vassoura inclinado e olhe a **sombra** no chão. Deitado, a sombra tem o tamanho do cabo: cosseno **1**. Vá levantando, e a sombra encolhe. Em pé, ela some: cosseno **0**. O cosseno é o tamanho da sombra dividido pelo tamanho do cabo.

```figura
titulo: Levante o cabo e veja a sombra encolher
plano: -0.4 1.7 -0.25 1.15
altura: igual
eixos: nenhum
controle: graus 0 90 30 5
leitura: cos {graus}° = {cos(graus*pi/180)}
segmento neutro: 0 0 1.5 0
segmento ambar: 0 0 cos(graus*pi/180) sen(graus*pi/180)
tracejado neutro: cos(graus*pi/180) 0 cos(graus*pi/180) sen(graus*pi/180)
segmento lilas: 0 0 cos(graus*pi/180) 0
arco verde: 0 0 0.2 0 graus
ponto lilas: cos(graus*pi/180) 0
```

A linha lilás é a sombra. O cabo mede 1, então a sombra **é** o cosseno.

## Ler um valor de cosseno

$$
\cos 60° = 0,5
$$

“Em qualquer triângulo retângulo com um ângulo de $60°$, o lado encostado nele é **metade** da hipotenusa.”

| Ângulo | Cosseno | Quanto ficou no chão |
| --- | --- | --- |
| $0°$ | $1$ | tudo |
| $30°$ | cerca de $0,87$ | 87% |
| $45°$ | cerca de $0,71$ | 71% |
| $60°$ | $0,5$ | metade |
| $90°$ | $0$ | nada |

Compare com a tabela do [seno](/conceitos/seno-de-um-angulo): são os **mesmos números, de trás para a frente**.

## Por que “co” seno

Os dois ângulos agudos de um triângulo retângulo somam $90°$. O lado que é **adjacente** para um é **oposto** para o outro. Então o cosseno de um é o seno do outro:

$$
\cos \theta = \operatorname{sen}(90° - \theta)
$$

```conta
No triângulo de lados 3, 4 e 5
\cos\lilas{\alpha} = \frac{4}{5} | do canto $\alpha$, o 4 é o **adjacente**
\operatorname{sen}\verde{\beta} = \frac{4}{5} | do outro canto, $\beta$, o mesmo 4 é o **oposto**
\verde{\beta} = 90° - \lilas{\alpha} | os dois agudos se completam
\cos\lilas{\alpha} = \operatorname{sen}(90° - \lilas{\alpha}) | é a mesma fração, vista dos dois cantos
```

É daí que vem o nome: **co**sseno é o seno do ângulo **co**mplementar.

```figura
titulo: O mesmo lado, visto dos dois cantos
plano: -1.4 8.2 -1.3 4.6
altura: igual
eixos: nenhum
passo: Do canto de 30°, o lado de baixo é o adjacente: ele entra no cosseno.
poligono neutro: 0 0 3*raiz(3) 0 3*raiz(3) 3
arco lilas: 0 0 1 0 30 | 30° @ 1.7 0.42
segmento lilas: 0 0 3*raiz(3) 0 | adjacente a 30° @ 2.6 -0.7
passo: Do canto de 60°, o mesmo lado é o oposto: ele entra no seno.
poligono neutro: 0 0 3*raiz(3) 0 3*raiz(3) 3
arco verde: 3*raiz(3) 3 0.7 210 270 | 60° @ 4.5 1.7
segmento verde: 0 0 3*raiz(3) 0 | oposto a 60° @ 2.6 -0.7
```

$$
\cos 30° = \operatorname{sen} 60° \qquad\qquad \cos 20° = \operatorname{sen} 70°
$$

## Usar o cosseno

**Achar o chão.** Uma escada de 6 m faz $60°$ com o chão. A que distância da parede está o pé?

```conta
Da definição ao chão
\cos 60° = \frac{\lilas{d}}{\ambar{6}} | adjacente sobre hipotenusa
0,5 = \frac{\lilas{d}}{\ambar{6}} | troque o cosseno pelo valor
\lilas{d} = 6 \cdot 0,5 = 3 | multiplique por 6: o pé está a 3 m da parede
```

**Quanto da força aproveita.** Você puxa uma mala com 50 de força, e a alça faz $40°$ com o chão. Só a parte **deitada** leva a mala para a frente:

$$
50 \cdot \cos 40° \approx 50 \cdot 0,766 = 38,3
$$

O resto puxa a mala para cima. Baixar a alça diminui o ângulo, aumenta o cosseno e aproveita mais a força.

## Seno ou cosseno

| Pergunta | Quem responde |
| --- | --- |
| quanto **subiu**? | seno |
| quanto **andou para o lado**? | cosseno |
| lado **de frente** para o ângulo | seno |
| lado **encostado** no ângulo | cosseno |

> [!nao] Seno não é “o vertical”
>
> Isso só vale quando o ângulo é medido **a partir do chão**. Se o ângulo for medido a partir da **parede**, o lado vertical fica encostado nele, e quem dá a altura é o **cosseno**. Olhe onde está o ângulo antes de decidir.

## Indo mais fundo: projetar

Tirar a “sombra” de um comprimento em uma direção se chama **projetar**. O cosseno é a ferramenta de projeção: comprimento vezes cosseno do ângulo.

Um painel solar usa isso. De frente para o sol, recebe 100% da luz. Se fica torto $25°$, recebe $\cos 25° \approx 91\%$. Com $60°$, só metade. Por isso alguns giram durante o dia.

Repare que os primeiros graus quase não custam nada: $\cos 5° \approx 0,996$. Errar um pouco a direção perde muito pouco, e errar muito perde quase tudo.

## Treine

**1.** Em um triângulo de lados 3, 4 e 5, qual é o cosseno do ângulo de frente para o 3?

> [!resposta] Ver a resposta
>
> De frente para o 3, o ângulo toca o 4 e o 5.
>
> O 5 é a hipotenusa; o 4 é o adjacente.
>
> $\frac{4}{5}$ = **0,8**.

**2.** Se $\operatorname{sen} 25° \approx 0,42$, qual é o cosseno de $65°$?

> [!resposta] Ver a resposta
>
> $25° + 65° = 90°$: são complementares.
>
> $\cos 65° = \operatorname{sen}(90° - 65°) = \operatorname{sen} 25°$.
>
> **0,42**.

**3.** Um avião voa 200 km em um rumo a $30°$ da direção leste, para o norte. Quanto ele avançou para o leste?

> [!resposta] Ver a resposta
>
> Os 200 km são a hipotenusa, e o leste é o lado encostado no ângulo.
>
> $d = 200 \cdot \cos 30° \approx 200 \cdot 0,866$.
>
> **173 km**.
