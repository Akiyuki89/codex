> [!definicao]
>
> Um **triângulo retângulo** tem um ângulo de $90°$. Os lados dele têm nomes, e os nomes dependem **de onde você olha**: a **hipotenusa**, o cateto **oposto** e o cateto **adjacente**.

> [!analogia] Você no canto da sala
>
> Imagine-se em pé em um dos cantos agudos de uma sala triangular. A parede **de frente** para você é a **oposta**. Você toca duas paredes ao mesmo tempo: a mais comprida é a **hipotenusa**, e a outra é a **adjacente**, que quer dizer “vizinha”. Se você for para o outro canto, a parede da frente passa a ser outra.

```figura
titulo: Os nomes mudam com o ângulo escolhido
plano: -2 9 -1.4 5.2
altura: igual
eixos: nenhum
passo: Primeiro, a hipotenusa: de frente para o ângulo reto. Ela não muda nunca.
poligono neutro: 0 0 6 0 6 4
segmento ambar: 0 0 6 4 | hipotenusa @ 1.6 2.7
segmento neutro: 5.5 0 5.5 0.5
segmento neutro: 5.5 0.5 6 0.5
passo: Escolha o ângulo da esquerda. O lado da frente é o oposto.
poligono neutro: 0 0 6 0 6 4
arco lilas: 0 0 1 0 33.7
segmento verde: 6 0 6 4 | oposto @ 7.3 2
segmento lilas: 0 0 6 0 | adjacente @ 3 -0.7
passo: Troque para o ângulo de cima. Os dois catetos trocam de nome.
poligono neutro: 0 0 6 0 6 4
arco lilas: 6 4 0.9 213.7 270
segmento verde: 0 0 6 0 | oposto @ 3 -0.7
segmento lilas: 6 0 6 4 | adjacente @ 7.5 2
```

## O roteiro de três segundos

Faça **sempre nesta ordem**, com o dedo no desenho:

1. **Ache o ângulo reto.** O lado de frente para ele é a **hipotenusa**. Marque.
2. **Ponha o dedo no ângulo do problema.** É o que foi dado ou o que você procura.
3. **Olhe para a frente.** O lado que o seu dedo não toca é o **oposto**.
4. **O que sobrou** é o **adjacente**.

> [!sim] O teste do dedo
>
> O ângulo escolhido toca **dois** lados: a hipotenusa e o adjacente. O único que ele **não toca** é o oposto.

## Conferir se está certo

| Lado | Como reconhecer | Muda com o ângulo? |
| --- | --- | --- |
| hipotenusa | de frente para o reto, a maior | não |
| oposto | não encosta no ângulo | **sim** |
| adjacente | encosta e não é a hipotenusa | **sim** |

> [!nao] Oposto não é “o lado em pé”
>
> Nos livros, o ângulo costuma ficar embaixo, e aí o oposto parece ser sempre o vertical. Gire a folha, e a regra cai. Os nomes dependem do **ângulo**, nunca da posição do desenho.

## Os dois ângulos agudos

O ângulo reto já gasta $90°$ dos $180°$. Os outros dois dividem o que sobrou:

$$
\verde{\alpha} + \lilas{\beta} = 90°
$$

```conta
De onde vem
\verde{\alpha} + \lilas{\beta} + 90° = 180° | os três ângulos de qualquer triângulo
\verde{\alpha} + \lilas{\beta} = 90° | tire $90°$ dos dois lados
\verde{\alpha} = 35° \Rightarrow \lilas{\beta} = 55° | conhecendo um, o outro sai de graça
```

São **complementares**. Um aluno no canto $\alpha$ chama de “oposto” o mesmo lado que o do canto $\beta$ chama de “adjacente”. Guarde essa troca. É ela que liga o seno ao **cos**seno.

## Triângulos retângulos disfarçados

Muita figura esconde um ângulo reto. Aprenda a enxergar:

- A **altura** de qualquer triângulo o divide em dois triângulos retângulos.
- A **diagonal** de um retângulo faz o mesmo.
- Parede e chão, poste e chão, prédio e rua: ângulo reto.
- Do centro de um círculo até o meio de uma corda: ângulo reto.

```figura
titulo: A altura cria dois triângulos retângulos
plano: -1 9 -1 5
altura: igual
eixos: nenhum
passo: Um triângulo sem ângulo reto.
poligono neutro: 0 0 8 0 3 4
passo: Desça a altura até a base.
poligono verde: 0 0 3 0 3 4
poligono lilas: 3 0 8 0 3 4
segmento ambar: 3 0 3 4 | altura @ 4.2 1.4
```

## Indo mais fundo: por que a hipotenusa é a maior

Em qualquer triângulo, o maior lado fica de frente para o maior ângulo. Em um triângulo retângulo, o de $90°$ é o maior possível, porque os outros dois precisam caber nos $90°$ que sobram. Logo, a hipotenusa ganha de cada cateto.

Pitágoras diz o mesmo com números: $c^2 = a^2 + b^2$ é maior que $a^2$ sozinho. No 3, 4, 5: $25 > 16$ e $25 > 9$.

Isso tem uma consequência que vai aparecer já: dividir um **cateto** pela **hipotenusa** dá sempre um número **menor que 1**. No mesmo triângulo, $\frac{3}{5} = 0,6$ e $\frac{4}{5} = 0,8$.

## Treine

**1.** Em um triângulo retângulo de lados 6, 8 e 10, quem é o cateto oposto ao **menor** ângulo?

> [!resposta] Ver a resposta
>
> O menor ângulo olha para o menor lado: o oposto é o **6**, e o adjacente, o 8.

**2.** Uma rampa vai do chão até uma porta. O ângulo é o do chão com a rampa. Quem é a rampa, a altura da porta e o chão?

> [!resposta] Ver a resposta
>
> A rampa é a **hipotenusa**, a altura é o **oposto**, e o chão, o **adjacente**.

**3.** Um dos ângulos agudos mede $28°$. E o outro?

> [!resposta] Ver a resposta
>
> $90° - 28° = 62°$.
