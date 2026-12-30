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

**São Paulo $(-23,55°,\; -46,63°)$ a Lisboa $(38,72°,\; -9,14°)$.**

### 1. Senos

$(-0,3995)(0,6255) = -0,2499$

### 2. Cossenos

$0,9167 \cdot 0,7802 \cdot \cos 37,49° = 0,5675$

### 3. O ângulo

$\cos\theta = 0,3176$: $\theta \approx 71,5°$, ou $1,248$ rad

### 4. Distância

$6371 \cdot 1,248 \approx 7.950$ km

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

Dá o mesmo resultado. É a que está dentro dos aplicativos.

## Um grau vale quanto?

De latitude, sempre cerca de **111 km**. De longitude, $111\cos\varphi$: 111 no equador, **96** a 30° (Porto Alegre), **56** a 60°, zero no polo.

> [!nao] Pitágoras com graus
>
> Tratar latitude e longitude como $x$ e $y$ erra cada vez mais longe do equador. Para distâncias curtas funciona, **se** você multiplicar a diferença de longitude por $\cos\varphi$.

## Triângulos estranhos

Um canto no polo norte, dois no equador a 90° um do outro: um triângulo com **três ângulos retos**, soma 270°. Na esfera, a soma passa de 180°, e o que passa mede a **área**: $A = R^2(\alpha + \beta + \gamma - \pi)$. Aqui, $\frac{\pi}{2}R^2$: um oitavo da Terra ✓.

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
> $6371 \cdot \frac{\pi}{2} \approx 10.007$ km.

**2.** Entre $(0°, 10°)$ e $(0°, 40°)$.

> [!resposta] Ver a resposta
>
> $30° \approx 0,524$ rad: $3.336$ km.

**3.** Distância máxima entre dois lugares da Terra.

> [!resposta] Ver a resposta
>
> Meia volta: $\pi R \approx 20.015$ km.
