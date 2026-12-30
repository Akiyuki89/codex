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

**Para chegar bem em frente**, aponte rio acima o bastante para anular o 3: $\operatorname{sen}\alpha = \frac{3}{4}$, uns 49°. Para a frente sobra $\sqrt{16 - 9} \approx 2,65$ m/s. Demora mais.

## Partir uma força em duas

Uma corda puxa com 100 N, a 30° do chão. Quanto **arrasta** e quanto **levanta**?

- para a frente: $100\cos 30° \approx 87$ N;
- para cima: $100\operatorname{sen}30° = 50$ N.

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

Quanto mais esticado o fio, pior. A 5°, $T = \frac{20}{2\operatorname{sen}5°} \approx 115$ N. Um varal nunca fica reto: precisaria de força infinita.

## Velocidade é relativa

O que A vê de B é $\vec{v}_B - \vec{v}_A$. Dois carros a 100 e a 90, na mesma pista: um vê o outro a 10. De frente: 190. Correndo na chuva que cai reta, ela vem **de frente** para você: por isso se inclina o guarda-chuva.

## Treine

**1.** Forças de 6 N e 8 N perpendiculares. Resultante?

> [!resposta] Ver a resposta
>
> $10$ N.

**2.** Avião a 200 para o norte, vento a 50 para o sul. Velocidade no chão?

> [!resposta] Ver a resposta
>
> $150$ para o norte.

**3.** Três forças em equilíbrio: $(3, 1)$, $(-5, 2)$ e qual?

> [!resposta] Ver a resposta
>
> $(2, -3)$.
