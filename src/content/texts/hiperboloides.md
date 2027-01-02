> [!definicao]
>
> Os **hiperboloides** têm três quadrados com sinais misturados, igual a 1:

$$
\text{uma folha: } \frac{x^2}{a^2} + \frac{y^2}{b^2} - \frac{z^2}{c^2} = 1 \qquad \text{duas folhas: } \frac{z^2}{c^2} - \frac{x^2}{a^2} - \frac{y^2}{b^2} = 1
$$

> [!analogia] O feixe de espaguete torcido
>
> Segure um maço de espaguete em pé com as duas mãos e **torça**. No meio ele aperta, em cima e embaixo ele abre: uma cintura. Cada fio continua **reto**, e o conjunto é curvo. É a torre de resfriamento das usinas, e também o banquinho de vime.

```figura
titulo: O número da direita muda a figura
plano: -3.6 3.6 -3 3
altura: igual
eixos: nenhum
passo: Um sinal de menos: uma folha só, com cintura.
superficie3 verde: raiz(0.6+v^2)*cos(u) raiz(0.6+v^2)*sen(u) v 0 2*pi -1.9 1.9
curva3 ambar: 0.775*cos(t) 0.775*sen(t) 0 0 2*pi
passo: Com zero à direita, a cintura fecha: é o cone.
superficie3 neutro: v*cos(u) v*sen(u) v 0 2*pi -2 2
passo: Dois sinais de menos: rompeu em duas folhas.
superficie3 lilas: v*cos(u) v*sen(u) raiz(0.5+v^2) 0 2*pi 0 1.8
superficie3 lilas: v*cos(u) v*sen(u) -raiz(0.5+v^2) 0 2*pi 0 1.8
```

## Uma ou duas?

Com tudo arrumado e **1 à direita**, conte os sinais de menos:

| Menos | Figura |
| --- | --- |
| nenhum | elipsoide |
| **um** | hiperboloide de **uma** folha |
| **dois** | hiperboloide de **duas** folhas |
| três | nada |

Decore assim: o número de menos é o número de folhas.

## Ler um

**$x^2 + y^2 - 4z^2 = 4$.**

### 1. Divida por 4

$\frac{x^2}{4} + \frac{y^2}{4} - z^2 = 1$

### 2. Conte os menos

Um: **uma folha**

### 3. O diferente

é o $z$: eixo em pé

### 4. A cintura

$z = 0$: círculo de raio 2

Subindo, o círculo cresce: em $z = 3$, $x^2 + y^2 = 40$, raio $\approx 6,3$.

```conta
As contas do exemplo
\frac{x^2}{4} + \frac{y^2}{4} - \frac{4z^2}{4} = \frac{4}{4} | divida cada termo por 4
\frac{x^2}{4} + \frac{y^2}{4} - z^2 = 1 | um menos: **uma folha**
z = 0: \quad x^2 + y^2 = 4 | a cintura: raio 2
z = 3: \quad x^2 + y^2 = 4 + 4 \cdot 9 = 40 | três acima
\sqrt{40} \approx 6,3 | o raio cresceu
```

## Os cortes

- **Uma folha:** corte deitado dá círculo ou elipse, **em qualquer altura**. Corte em pé pelo eixo dá uma hipérbole.
- **Duas folhas:** em $\frac{z^2}{4} - x^2 - y^2 = 1$, um corte em $z = 1$ dá $x^2 + y^2 = -\frac{3}{4}$. Nada. Só há figura para $|z| \geq 2$: é o **vão** entre as folhas.

```conta
Por que há um vão
\frac{z^2}{4} - 1 = x^2 + y^2 | passe o que tem $x$ e $y$ para um lado
\frac{z^2}{4} - 1 \geq 0 | soma de quadrados não é negativa
z^2 \geq 4 | passe o 1 e multiplique por 4
z \geq 2 \quad\text{ou}\quad z \leq -2 | entre $-2$ e $2$ não há figura
z = 4: \quad x^2 + y^2 = 3 | mais acima há círculo: raio $\approx 1,7$
```

> [!nao] Olhe o lado direito antes de contar
>
> $x^2 + y^2 - z^2 = -1$ tem um menos só, mas à direita há $-1$. Troque todos os sinais: $z^2 - x^2 - y^2 = 1$. São **dois** menos: duas folhas.

## O cone no meio

Pense em $x^2 + y^2 - z^2 = k$ e vá baixando o $k$. Positivo: torre com cintura. A cintura aperta… em $k = 0$ vira um ponto, e a figura é um [cone](/conceitos/cilindros-e-cones). Passando para negativo, **arrebenta**: duas tigelas, uma para cada lado. O cone também é o “molde” dos dois: longe do centro, ambos se aproximam dele, como a hipérbole das [assíntotas](/conceitos/assintotas-da-hiperbole).

```conta
A mesma família, olhada em $z = 1$
k = 3: \quad x^2 + y^2 = 1 + 3 = 4 | raio 2: torre larga
k = 0: \quad x^2 + y^2 = 1 | raio 1: o cone
k = -0,75: \quad x^2 + y^2 = 0,25 | raio 0,5: o fundo da tigela já está perto
k = -3: \quad x^2 + y^2 = -2 | nada: a tigela só começa em $z = \sqrt{3}$
```

## Feito de retas

Por **cada ponto** do hiperboloide de uma folha passam **duas** retas inteiras, contidas nele. Uma família inclina para um lado, a outra, para o outro. Em $x^2 + y^2 - z^2 = 1$, veja as duas que passam por $(1, 0, 0)$:

```conta
Retas dentro da superfície
(1, t, t): \quad 1^2 + t^2 - t^2 = 1 | vale para **todo** $t$: a reta inteira está nela
(1, t, -t): \quad 1^2 + t^2 - (-t)^2 = 1 | a da outra família
```

De onde elas saem? De uma diferença de quadrados:

```conta
Fatorar para achar as retas
x^2 - 1 = z^2 - y^2 | junte $x$ de um lado, $y$ e $z$ do outro
(x - 1)(x + 1) = (z - y)(z + y) | fatore os dois lados
x = 1 \;\text{ e }\; z = y | os dois lados dão zero: a primeira reta
x = 1 \;\text{ e }\; z = -y | a segunda
```

Por isso se constrói uma torre curva com barras retas de aço: ela é leve, resistente e barata. E engrenagens com essa forma transmitem giro entre eixos [reversos](/conceitos/duas-retas-no-espaco).

> [!atencao] Superfície regrada
>
> É o nome de toda superfície varrida por uma reta que se move. Plano, cilindro, cone, sela e hiperboloide de uma folha são regradas. Esfera, não: experimente encostar uma régua em uma laranja.

## Treine

**1.** $x^2 - y^2 + z^2 = 1$: que figura, em que eixo?

> [!resposta] Ver a resposta
>
> À direita já há 1, e há um sinal de menos só: **uma folha**.
>
> O diferente é o $y$: eixo **$y$**.
>
> A cintura, com $y = 0$, é $x^2 + z^2 = 1$.

**2.** $x^2 - y^2 - z^2 = 1$?

> [!resposta] Ver a resposta
>
> À direita há 1, e são dois sinais de menos: **duas folhas**.
>
> O diferente é o $x$: elas abrem no eixo **$x$**.
>
> Com $x = 0$ sobra $-y^2 - z^2 = 1$: nada, é o vão.

**3.** Raio da cintura de $x^2 + y^2 - 9z^2 = 25$.

> [!resposta] Ver a resposta
>
> A cintura está em $z = 0$: $x^2 + y^2 = 25$.
>
> O raio é $\sqrt{25} = 5$.
