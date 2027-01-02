> [!definicao]
>
> **Força** e **velocidade** têm tamanho e direção: são vetores. O efeito de várias juntas é a **soma** delas, a **resultante**.

> [!analogia] Duas pessoas puxando o sofá
>
> Se puxam para o mesmo lado, as forças somam. Se puxam uma contra a outra, brigam. Se uma puxa para a frente e a outra para o lado, o sofá sai na **diagonal**. O sofá não sente duas forças: sente uma, a soma.

```figura
titulo: O barco e a correnteza
plano: -1 7 -0.8 5
altura: igual
eixos: nenhum
controle: r 0 5 3 0.5
leitura: barco a 4, rio a {r}: velocidade real {raiz(16+r^2)}, desvio de {atan(r/4)*180/pi}°
segmento neutro: -1 0 7 0
segmento neutro: -1 4.4 7 4.4
seta verde: 0 0 0 4 | barco @ 0.65 2.9
seta lilas: 0 4 r 4
tracejado neutro: r 0 r 4
seta ambar: 0 0 r 4
```

## Atravessar o rio

**O barco faz 4 m/s para a frente, o rio arrasta 3 m/s para o lado. A margem está a 80 m.**

### 1. Some

$(0, 4) + (3, 0) = (3, 4)$

### 2. Velocidade real

$\sqrt{9 + 16} = 5$ m/s

### 3. Tempo de travessia

$\frac{80}{4} = 20$ s

### 4. Desvio

$3 \cdot 20 = 60$ m rio abaixo

> [!nao] Correnteza não ajuda nem atrapalha a travessia
>
> O tempo depende só da parte que aponta para a outra margem. O rio pode dobrar de força: continua 20 s, e você só chega mais longe.

**Para chegar bem em frente**, aponte rio acima. O barco continua com 4 m/s, e uma parte disso tem de anular os 3 m/s do rio:

```conta
O ângulo e a velocidade que sobra
4\operatorname{sen}\alpha = 3 | a parte do barco contra a correnteza anula o rio
\operatorname{sen}\alpha = \frac{3}{4} = 0,75 | divida por 4
\alpha = \arcsen(0,75) \approx 49° | quanto virar o bico para rio acima
4^2 = 3^2 + v^2 | os 4 m/s são a hipotenusa; $v$ é a parte que atravessa
v = \sqrt{16 - 9} = \sqrt{7} \approx 2,65 | em metros por segundo
\frac{80}{2,65} \approx 30 | o tempo, em segundos: antes eram 20
```

Chega no lugar certo, e demora mais.

## Partir uma força em duas

Uma corda puxa com 100 N, a 30° do chão. Quanto **arrasta** e quanto **levanta**?

```conta
As duas partes da força
\cos 30° = \frac{F_x}{100} | a força é a hipotenusa; a parte deitada encosta no ângulo
F_x = 100\cos 30° \approx 87 | para a frente, em newtons
\operatorname{sen} 30° = \frac{F_y}{100} | a parte em pé está de frente para o ângulo
F_y = 100\operatorname{sen} 30° = 50 | para cima, em newtons
\sqrt{87^2 + 50^2} \approx 100 | confira: juntas, refazem a força inteira
```

## A rampa: gire os eixos

Uma caixa de peso $P$ em uma rampa de ângulo $\theta$. O peso aponta para baixo, e a caixa só pode andar **ao longo** da rampa. Ponha um eixo na rampa:

$$
P_{\text{desce}} = P\operatorname{sen}\theta \qquad P_{\text{aperta}} = P\cos\theta
$$

```figura
titulo: O peso, partido em dois
plano: -0.6 7.2 -1.6 4.6
altura: igual
eixos: nenhum
controle: g 5 45 30 5
leitura: rampa de {g}°: {100*sen(g*pi/180)}% do peso puxa para baixo, {100*cos(g*pi/180)}% aperta a rampa
poligono neutro: 0 0 6 0 6 6*tan(g*pi/180)*1
ponto ambar: 3 3*tan(g*pi/180)
seta ambar: 3 3*tan(g*pi/180) 3 3*tan(g*pi/180)-2.4
seta verde: 3 3*tan(g*pi/180) 3-2.4*sen(g*pi/180)*cos(g*pi/180) 3*tan(g*pi/180)-2.4*sen(g*pi/180)*sen(g*pi/180)
seta lilas: 3 3*tan(g*pi/180) 3+2.4*cos(g*pi/180)*sen(g*pi/180) 3*tan(g*pi/180)-2.4*cos(g*pi/180)*cos(g*pi/180)
```

```conta
Por que o ângulo da rampa aparece no peso
90° - \theta | o ângulo entre o peso, que é vertical, e a rampa, que sobe $\theta$
P_{\text{desce}} = P\cos(90° - \theta) | a parte ao longo da rampa encosta nesse ângulo
P_{\text{desce}} = P\operatorname{sen}\theta | o cosseno do que falta para 90° é o seno
P_{\text{aperta}} = P\operatorname{sen}(90° - \theta) = P\cos\theta | a outra parte, de frente para a rampa
```

Com um peso de 100 N: a 30°, $100 \cdot 0,5 = 50$ N. A 5°, $100 \cdot 0,087 = 8,7$ N.

Em 30°, metade do peso puxa rampa abaixo. Em 5°, só 9%: é por isso que rampa de cadeira de rodas é tão deitada.

## Equilíbrio

Se nada acelera, a soma das forças é **zero**: enfileiradas, as setas fecham um polígono.

**Quadro de 20 N pendurado em um prego por dois fios, cada um a 30° da horizontal.**

### 1. Horizontal

os dois se cancelam

### 2. Vertical

$2T\operatorname{sen}30° = 20$

### 3. A tensão

$T = 20$ N em **cada** fio

```conta
De onde sai a tensão
T\operatorname{sen}30° + T\operatorname{sen}30° = 20 | cada fio puxa para cima com essa parte; juntos, seguram o quadro
2T \cdot 0,5 = 20 | $\operatorname{sen}30° = 0,5$
T = 20 | $2 \cdot 0,5 = 1$
2T\operatorname{sen}5° = 20 | o mesmo quadro, com o fio quase reto
T = \frac{20}{2 \cdot 0,0872} \approx 115 | o seno ficou pequeno, e a tensão cresceu
```

Quanto mais esticado o fio, pior: a 5°, são 115 N em cada lado. Um varal nunca fica reto: precisaria de força infinita.

## Velocidade é relativa

O que A vê de B é $\vec{v}_B - \vec{v}_A$.

```conta
Dois carros na estrada
100 - 90 = 10 | mesmo sentido: quem vai a 90 vê o outro se afastar a 10
-100 - 90 = -190 | sentidos opostos: um deles tem sinal negativo
|-190| = 190 | de frente, eles se aproximam a 190
```

Correndo na chuva que cai reta, ela vem **de frente** para você: por isso se inclina o guarda-chuva.

## Treine

**1.** Forças de 6 N e 8 N perpendiculares. Resultante?

> [!resposta] Ver a resposta
>
> Em ângulo reto, a resultante é a hipotenusa:
>
> $$
> \sqrt{6^2 + 8^2} = \sqrt{36 + 64} = \sqrt{100}
> $$
>
> **10 N**.

**2.** Avião a 200 para o norte, vento a 50 para o sul. Velocidade no chão?

> [!resposta] Ver a resposta
>
> Ponha o norte como positivo: o avião é $(0, 200)$ e o vento, $(0, -50)$.
>
> $$
> (0, 200) + (0, -50) = (0, 150)
> $$
>
> **150** para o norte.

**3.** Três forças em equilíbrio: $(3, 1)$, $(-5, 2)$ e qual?

> [!resposta] Ver a resposta
>
> A soma das três é zero. As duas dadas somam $(3 - 5,\; 1 + 2) = (-2, 3)$.
>
> A terceira é o oposto disso: **$(2, -3)$**.
