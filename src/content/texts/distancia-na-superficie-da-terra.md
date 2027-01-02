> [!definicao]
>
> Em uma esfera, o caminho mais curto entre dois pontos é um arco de **grande círculo**: o corte da esfera por um plano que passa pelo **centro**. O comprimento é

$$
d = R\,\theta
$$

com $\theta$ o ângulo entre eles, visto do centro, em radianos, e $R \approx 6.371$ km.

> [!analogia] O barbante no globo
>
> Estique um barbante no globo entre São Paulo e Tóquio. Ele não segue o traço reto do mapa: passa por lugares que você não esperava. O avião faz como o barbante. É o mapa de parede que está torto, não o avião.

```figura
titulo: Mova a segunda cidade
plano: -3 3 -2.6 2.6
altura: igual
eixos: nenhum
vista: 35 50
controle: a -60 70 45 5
controle: b 10 90 70 5
leitura: de (0°, 0°) a ({a}°, {b}°): {6371*acos(cos(a*pi/180)*cos(b*pi/180))} km
superficie3 neutro: 2*cos(u)*sen(v) 2*sen(u)*sen(v) 2*cos(v) 0 6.2832 0 3.1416
curva3 lilas: 2*cos(t) 2*sen(t) 0 0 6.2832
ponto3 verde: 2 0 0
curva3 ambar: 2*(sen((1-t)*acos(cos(a*pi/180)*cos(b*pi/180)))+sen(t*acos(cos(a*pi/180)*cos(b*pi/180)))*cos(a*pi/180)*cos(b*pi/180))/sen(acos(cos(a*pi/180)*cos(b*pi/180))) 2*sen(t*acos(cos(a*pi/180)*cos(b*pi/180)))*cos(a*pi/180)*sen(b*pi/180)/sen(acos(cos(a*pi/180)*cos(b*pi/180))) 2*sen(t*acos(cos(a*pi/180)*cos(b*pi/180)))*sen(a*pi/180)/sen(acos(cos(a*pi/180)*cos(b*pi/180))) 0 1
ponto3 verde: 2*cos(a*pi/180)*cos(b*pi/180) 2*cos(a*pi/180)*sen(b*pi/180) 2*sen(a*pi/180)
```

## Latitude e longitude

**Latitude** $\varphi$: quanto ao norte (positivo) ou ao sul do equador, de $-90°$ a $90°$. **Longitude** $\lambda$: quanto a leste (positivo) ou a oeste de Greenwich.

O ponto, como vetor unitário:

$$
(\cos\varphi\cos\lambda,\; \cos\varphi\operatorname{sen}\lambda,\; \operatorname{sen}\varphi)
$$

## Pelo produto escalar

$$
\cos\theta = \operatorname{sen}\varphi_1\operatorname{sen}\varphi_2 + \cos\varphi_1\cos\varphi_2\cos(\lambda_2 - \lambda_1)
$$

```conta
De onde vem
\cos\theta = \vec{p}_1 \cdot \vec{p}_2 | os dois vetores medem 1: o escalar já é o cosseno
\cos\varphi_1\cos\varphi_2\cos\lambda_1\cos\lambda_2 | a parte do $x$
\cos\varphi_1\cos\varphi_2\operatorname{sen}\lambda_1\operatorname{sen}\lambda_2 | a parte do $y$
\operatorname{sen}\varphi_1\operatorname{sen}\varphi_2 | a parte do $z$
\cos\lambda_1\cos\lambda_2 + \operatorname{sen}\lambda_1\operatorname{sen}\lambda_2 = \cos(\lambda_2 - \lambda_1) | as duas primeiras, com o fator comum para fora
```

E $d = R\,\theta$ vem da definição de [radiano](/conceitos/radianos): o ângulo é o arco dividido pelo raio.

**São Paulo $(-23,55°,\; -46,63°)$ a Lisboa $(38,72°,\; -9,14°)$.**

### 1. Senos

$(-0,3995)(0,6255) = -0,2499$

### 2. Cossenos

$0,9167 \cdot 0,7802 \cdot \cos 37,49° = 0,5675$

### 3. O ângulo

$\cos\theta = 0,3176$: $\theta \approx 71,5°$, ou $1,248$ rad

### 4. Distância

$6371 \cdot 1,248 \approx 7.950$ km

```conta
As contas, uma por uma
\operatorname{sen}(-23,55°) \approx -0,3995 \quad \operatorname{sen}38,72° \approx 0,6255 | sul é negativo
-0,3995 \cdot 0,6255 \approx -0,2499 | o primeiro termo
-9,14° - (-46,63°) = 37,49° | a diferença de longitude
0,9167 \cdot 0,7802 \cdot 0,7935 \approx 0,5675 | os três cossenos
\cos\theta = -0,2499 + 0,5675 = 0,3176 | some
\theta \approx 71,48° = 71,48 \cdot \frac{\pi}{180} \approx 1,248 | passe para radianos
```

> [!nao] Radianos
>
> Multiplicar 6.371 por 71,5 dá 455 mil km, mais que a distância à Lua. O ângulo tem de estar em [radianos](/conceitos/radianos).

## Haversine

Para dois pontos na mesma rua, $\cos\theta \approx 0,99999999999$, e o computador perde os algarismos que importam. A versão que não sofre:

$$
h = \operatorname{sen}^2\frac{\Delta\varphi}{2} + \cos\varphi_1\cos\varphi_2\operatorname{sen}^2\frac{\Delta\lambda}{2}
$$

$$
d = 2R\,\operatorname{arcsen}\sqrt{h}
$$

```conta
De onde vem
\cos\varphi_1\cos\varphi_2 + \operatorname{sen}\varphi_1\operatorname{sen}\varphi_2 = \cos\Delta\varphi | o cosseno da diferença das latitudes
\cos\theta = \cos\Delta\varphi - \cos\varphi_1\cos\varphi_2(1 - \cos\Delta\lambda) | troque na fórmula de antes
1 - \cos\theta = (1 - \cos\Delta\varphi) + \cos\varphi_1\cos\varphi_2(1 - \cos\Delta\lambda) | passe para $1 -$ cosseno
1 - \cos u = 2\operatorname{sen}^2\frac{u}{2} | vale para qualquer ângulo: use nos três e divida por 2
\operatorname{sen}^2\frac{\theta}{2} = h | o lado direito é o $h$ da fórmula
\theta = 2\operatorname{arcsen}\sqrt{h} | tire a raiz, desfaça o seno e dobre
```

```conta
São Paulo e Lisboa outra vez
\Delta\varphi = 62,27° \qquad \Delta\lambda = 37,49° | as diferenças
\operatorname{sen}^2 31,14° \approx 0,2674 | metade da primeira
\operatorname{sen}^2 18,75° \approx 0,1033 | metade da segunda
h = 0,2674 + 0,7152 \cdot 0,1033 \approx 0,3412 | o $0,7152$ é o produto dos cossenos
\theta = 2\operatorname{arcsen}0,5842 \approx 71,5° | o mesmo ângulo
```

Dá o mesmo resultado. É a que está dentro dos aplicativos.

## Um grau vale quanto?

De latitude, sempre cerca de **111 km**. De longitude, $111\cos\varphi$: 111 no equador, **96** a 30° (Porto Alegre), **56** a 60°, zero no polo.

```conta
De onde vêm os dois números
1° = \frac{\pi}{180} \approx 0,01745 \text{ rad} | um grau em radianos
6371 \cdot 0,01745 \approx 111,2 \text{ km} | raio vezes ângulo
r = R\cos\varphi | o círculo de latitude $\varphi$ tem raio menor: é a sombra do raio no chão do equador
111,2 \cdot \cos 30° \approx 96,3 \text{ km} | um grau de longitude a 30°
```

> [!nao] Pitágoras com graus
>
> Tratar latitude e longitude como $x$ e $y$ erra cada vez mais longe do equador. Para distâncias curtas funciona, **se** você multiplicar a diferença de longitude por $\cos\varphi$.

```conta
Dois pontos perto de Porto Alegre
\Delta\varphi = 0,02° \qquad \Delta\lambda = 0,03° | as diferenças entre eles
0,02 \cdot 111,2 \approx 2,22 \text{ km} | norte e sul
0,03 \cdot 96,3 \approx 2,89 \text{ km} | leste e oeste, já com o $\cos\varphi$
\sqrt{2,22^2 + 2,89^2} \approx 3,64 \text{ km} | Pitágoras
```

## Triângulos estranhos

Um canto no polo norte, dois no equador a 90° um do outro: um triângulo com **três ângulos retos**, soma 270°. Na esfera, a soma passa de 180°, e o que passa mede a **área**: $A = R^2(\alpha + \beta + \gamma - \pi)$. Aqui, $\frac{\pi}{2}R^2$: um oitavo da Terra ✓.

```conta
O triângulo de três ângulos retos
\frac{\pi}{2} + \frac{\pi}{2} + \frac{\pi}{2} - \pi = \frac{\pi}{2} | o que passa de 180°, em radianos
A = \frac{\pi}{2}R^2 | pela fórmula
\frac{4\pi R^2}{8} = \frac{\pi}{2}R^2 | a esfera toda dividida por 8: **igual**
A \approx 1,571 \cdot 6371^2 \approx 63,8 \text{ milhões de km}^2 | um oitavo do planeta
```

> [!sim] A Terra não é bem esfera
>
> É achatada: 21 km a menos no raio dos polos. A conta da esfera erra até uns 0,5%. Mapas oficiais usam um [elipsoide](/conceitos/elipsoide), com fórmulas bem mais longas, e chegam ao milímetro.

> [!atencao] Rumo que muda
>
> No grande círculo, a bússola vai girando pelo caminho. Navegadores antigos preferiam o rumo **constante**, mais longo e mais fácil. No mapa de Mercator, ele é uma linha reta, e por isso o mapa foi inventado assim.

## Treine

**1.** Do equador ao polo norte.

> [!resposta] Ver a resposta
>
> O ângulo é $90° = \frac{\pi}{2}$ rad.
>
> $d = 6371 \cdot 1,5708 \approx 10.007$ km.

**2.** Entre $(0°, 10°)$ e $(0°, 40°)$.

> [!resposta] Ver a resposta
>
> No equador, o ângulo é a diferença de longitude: $40° - 10° = 30°$.
>
> $30° = \frac{\pi}{6} \approx 0,5236$ rad.
>
> $6371 \cdot 0,5236 \approx 3.336$ km.

**3.** Distância máxima entre dois lugares da Terra.

> [!resposta] Ver a resposta
>
> O maior ângulo possível é meia volta: $180° = \pi$ rad.
>
> $6371 \cdot \pi \approx 20.015$ km.
