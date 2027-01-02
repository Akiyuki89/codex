> [!definicao]
>
> Um **ângulo** é a **medida de um giro**. Ele aparece sempre que duas linhas saem do mesmo ponto: o ângulo diz quanto é preciso girar uma para ela cair em cima da outra.

> [!analogia] A porta
>
> Uma porta fechada está em cima da parede: ângulo zero. Abra um pouco: ângulo pequeno. Abra até ela ficar “em pé” em relação à parede: **90 graus**. Escancare até encostar do outro lado: **180**. A porta não cresceu nem encolheu. O que mudou foi o **giro**.

```figura
titulo: Abra a porta
plano: -4 4 -0.8 3.6
altura: igual
eixos: nenhum
controle: graus 0 180 40 5
leitura: ângulo de {graus}°
segmento neutro: 0 0 3 0
segmento verde: 0 0 3*cos(graus*pi/180) 3*sen(graus*pi/180)
arco ambar: 0 0 0.8 0 graus
ponto neutro: 0 0
```

## As partes

- **Vértice:** o ponto de onde as duas linhas saem. A dobradiça.
- **Lados:** as duas linhas. A parede e a porta.
- **Abertura:** o ângulo em si.

> [!nao] Lado comprido não faz ângulo grande
>
> Desenhe um ângulo de $30°$ com lados de 1 cm e outro com lados de 1 metro. São o **mesmo** ângulo. Só se desenhou mais linha.

## A régua do giro: o grau

Divida uma volta inteira em **360 fatias iguais**. Cada fatia é **1 grau**, escrito $1°$.

| Giro | Graus | Onde você vê |
| --- | --- | --- |
| volta inteira | $360°$ | ponteiro que volta ao 12 |
| meia volta | $180°$ | linha reta |
| um quarto de volta | $90°$ | canto de uma folha |
| um oitavo | $45°$ | folha dobrada na diagonal |

Por que 360? É uma herança de povos antigos, que contavam em grupos de 60. O número pegou porque se divide sem sobra por 2, 3, 4, 5, 6, 8, 9, 10 e 12.

## Os nomes de cada tamanho

```figura
titulo: Quatro nomes para quatro aberturas
plano: -3.6 3.6 -0.9 3.2
altura: igual
eixos: nenhum
segmento neutro: 0 0 2.6 0
passo: Agudo: menos de 90°. Fechadinho.
segmento verde: 0 0 2.6*cos(pi/4.5) 2.6*sen(pi/4.5)
arco ambar: 0 0 0.7 0 40 | agudo @ 1.5 0.4
passo: Reto: exatamente 90°. O desenho dele é um quadradinho no canto.
segmento verde: 0 0 0 2.6
segmento ambar: 0.4 0 0.4 0.4
segmento ambar: 0 0.4 0.4 0.4
texto ambar: 1 0.8 | reto
passo: Obtuso: entre 90° e 180°. Bem aberto.
segmento verde: 0 0 2.6*cos(2.3) 2.6*sen(2.3)
arco ambar: 0 0 0.7 0 131.8 | obtuso @ 0.8 1.1
passo: Raso: 180°. Virou uma linha reta.
segmento verde: 0 0 -2.6 0
arco ambar: 0 0 0.7 0 180 | raso @ 0 1.1
```

O **ângulo reto** é o mais importante da trigonometria. Quando ele aparece, as ferramentas ficam muito mais simples.

## Pares que se completam

**Complementares** somam $90°$: juntos, formam um canto. **Suplementares** somam $180°$: juntos, formam uma linha reta.

$$
\verde{\alpha} + \lilas{\beta} = 90° \qquad\qquad \verde{\alpha} + \lilas{\beta} = 180°
$$

As letras gregas $\alpha$ (alfa), $\beta$ (beta) e $\theta$ (teta) são só os nomes de costume para ângulos, como o $x$ é para números.

- O complementar de $35°$ é $90° - 35° = 55°$.
- O suplementar de $35°$ é $180° - 35° = 145°$.

> [!sim] Para não trocar os nomes
>
> **C** de complementar e de **canto** ($90°$). **S** de suplementar e de **semicírculo**, meia volta ($180°$).

```conta
Um problema com os dois: o suplementar de $x$ é o triplo do complementar
180° - x = 3(90° - x) | traduza a frase
180° - x = 270° - 3x | abra o parêntese
2x = 90° \Rightarrow x = 45° | some $3x$ e tire $180°$
180° - 45° = 135° \quad 3 \cdot 45° = 135° | prova
```

## Ângulos que aparecem de graça

Quando duas retas se cruzam, formam um “X” com quatro ângulos. Os que ficam **de frente** são iguais, e os **vizinhos** somam $180°$. Conheceu um, conheceu os quatro.

```conta
Por que os de frente são iguais
\verde{\alpha} + \lilas{\beta} = 180° | os dois vizinhos formam uma linha reta
\lilas{\beta} + \verde{\gamma} = 180° | o $\beta$ também é vizinho do ângulo de frente, $\gamma$
\verde{\alpha} = 180° - \lilas{\beta} = \verde{\gamma} | os dois completam o mesmo $\beta$: são iguais
\lilas{\beta} = 130° \Rightarrow \verde{\alpha} = \verde{\gamma} = 50° | com os números da figura
```

```figura
titulo: O X tem só duas medidas
plano: -3.6 3.6 -2 2
altura: igual
eixos: nenhum
segmento neutro: -3 -1.4 3 1.4
segmento neutro: -3 1.4 3 -1.4
passo: Meça um: 50°.
arco verde: 0 0 0.8 -25 25 | 50° @ 1.4 0
passo: O da frente é igual: 50°.
arco verde: 0 0 0.8 -25 25 | 50° @ 1.4 0
arco verde: 0 0 0.8 155 205 | 50° @ -1.4 0
passo: Cada vizinho completa uma linha reta: 180 − 50 = 130°.
arco verde: 0 0 0.8 -25 25 | 50° @ 1.4 0
arco verde: 0 0 0.8 155 205 | 50° @ -1.4 0
arco lilas: 0 0 0.6 25 155 | 130° @ 0 1
arco lilas: 0 0 0.6 205 335 | 130° @ 0 -1
```

## Pedaços de grau

Meio grau é $0,5°$. Em mapas e telescópios usa-se outra divisão, igual à das horas: 1 grau tem **60 minutos** ($60'$), e 1 minuto tem **60 segundos** ($60''$).

$$
30° \, 15' = 30° + \frac{15}{60}° = 30,25°
$$

Na volta, multiplique por 60: em $12,4°$, $0,4 \cdot 60 = 24$, e fica $12° \, 24'$.

> [!atencao] 30°15′ não é 30,15°
>
> É o mesmo cuidado de 2 h 30 min, que são 2,5 horas, e não 2,30.

## Indo mais fundo: retas paralelas e a transversal

Uma rua que corta duas avenidas **paralelas** faz com as duas o mesmo ângulo. Não teria como ser diferente: as avenidas têm a mesma direção, e o giro da rua até cada uma é igual.

Consequência: dos oito ângulos que se formam, só há **duas** medidas, e elas somam $180°$. Esse fato simples vai provar, no [próximo tópico](/conceitos/triangulos-e-semelhanca), que os ângulos de todo triângulo somam $180°$.

## Treine

**1.** Que ângulo os ponteiros do relógio formam às 4 h em ponto?

> [!resposta] Ver a resposta
>
> Entre dois números vizinhos há $360° \div 12 = 30°$. Do 12 ao 4 são quatro espaços: **120°**.

**2.** Um ângulo é o dobro do seu complementar. Quanto ele mede?

> [!resposta] Ver a resposta
>
> Chame o complementar de $x$. O ângulo é $2x$.
>
> Juntos, somam um canto: $2x + x = 90°$, então $3x = 90°$ e $x = 30°$.
>
> O ângulo mede $2 \cdot 30°$ = **60°**.

**3.** Classifique: $89°$, $91°$, $180°$.

> [!resposta] Ver a resposta
>
> Agudo, obtuso e raso.
