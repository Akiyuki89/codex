> [!definicao]
>
> A **hélice** de raio $r$ é

$$
x = r\cos t \qquad y = r\operatorname{sen}t \qquad z = ct
$$

O **passo**, quanto se sobe em uma volta, é $2\pi c$.

> [!analogia] Enrole uma folha
>
> Risque uma diagonal em uma folha de papel e enrole a folha em um tubo. A linha reta virou uma mola. A hélice é isso: uma **rampa** enrolada em um poste. Por isso subir uma escada caracol é igual a subir uma rampa, só que sem sair do lugar.

```figura
titulo: Suba a escada caracol
plano: -3.4 3.4 -1.6 4.4
altura: igual
eixos: nenhum
vista: 30 20
controle: g 0 18.8 11 0.2
leitura: {g/6.2832} voltas, altura {0.2*g}
curva3 neutro: 1.6*cos(t) 1.6*sen(t) 0 0 6.2832
curva3 verde: 1.6*cos(t) 1.6*sen(t) 0.2*t 0 18.85
segmento3 lilas: 0 0 0 0 0 3.77
segmento3 lilas: 0 0 0.2*g 1.6*cos(g) 1.6*sen(g) 0.2*g
ponto3 ambar: 1.6*cos(g) 1.6*sen(g) 0.2*g
```

## Comprimento: abra o tubo

### 1. Uma volta, no chão

$2\pi r$

### 2. A subida

o passo $h$

### 3. Pitágoras

$\sqrt{(2\pi r)^2 + h^2}$

```conta
Pela velocidade, dá o mesmo
x' = -r\operatorname{sen}t \quad y' = r\cos t \quad z' = c | derive as três
\sqrt{r^2\operatorname{sen}^2 t + r^2\cos^2 t + c^2} = \sqrt{r^2 + c^2} | o $t$ some: a velocidade é constante
L = 2\pi\sqrt{r^2 + c^2} | uma volta é $2\pi$ de tempo
L = \sqrt{(2\pi r)^2 + (2\pi c)^2} | ponha o $2\pi$ para dentro da raiz
L = \sqrt{(2\pi r)^2 + h^2} | o passo é $h = 2\pi c$
```

**Escada de raio 1 m que sobe 3 m por volta:**

```conta
O corrimão
2\pi \cdot 1 \approx 6,28 \text{ m} | uma volta, vista de cima
6,28^2 + 3^2 \approx 39,5 + 9 = 48,5 | Pitágoras
\sqrt{48,5} \approx 6,96 \text{ m} | o corrimão de uma volta
```

```figura
titulo: O tubo aberto
plano: -0.8 7.4 -0.9 3.8
altura: igual
eixos: nenhum
poligono neutro: 0 0 6.2832 0 6.2832 3 0 3
segmento verde: 0 0 6.2832 3
texto neutro: 3.1 -0.5 | uma volta: 6,28
texto lilas: 5.7 1.5 | 3
texto verde: 2.7 2 | 6,96
```

Um problema clássico: um tronco de 3 m, com 1 m de volta, tem um cipó que dá 4 voltas da base ao topo. Tamanho? Desenrolado, o tronco vira um retângulo: 4 voltas de 1 m são 4 m de lado, com 3 m de altura. A diagonal é $\sqrt{4^2 + 3^2} = \sqrt{25} = 5$ m.

## Sempre a mesma inclinação

O ângulo de subida é constante: $\tan\alpha = \frac{h}{2\pi r}$. E a curvatura (o quanto ela se dobra) também, igual em todo ponto: $\frac{r}{r^2 + c^2}$. Reta, círculo e hélice são as **únicas** curvas em que se pode deslizar sobre si mesmas: por isso parafusos funcionam.

```conta
As duas constantes, com números
\tan\alpha = \frac{h}{2\pi r} = \frac{3}{6,28} \approx 0,48 | a escada do exemplo: subida sobre chão
\alpha \approx 25,5° | o mesmo em qualquer degrau
\text{aceleração} = (-r\cos t, -r\operatorname{sen}t, 0) | derive a velocidade: tamanho $r$, aponta para o eixo
\text{curvatura} = \frac{\text{aceleração}}{\text{velocidade}^2} = \frac{r}{r^2 + c^2} | vale quando a velocidade é constante
c = 0: \quad \frac{r}{r^2} = \frac{1}{r} | sem subir, é a curvatura do círculo
c = \frac{3}{2\pi} \approx 0,48: \quad \frac{1}{1 + 0,23} \approx 0,81 | subindo, dobra menos
```

> [!sim] Parafuso é plano inclinado
>
> A cada volta da chave, a rosca avança um passo. Com um raio de chave 100 vezes maior que o passo dividido por $2\pi$, a força se multiplica por 100 (tirando o atrito). É a rampa de Arquimedes no bolso.

> [!nao] Hélice não é espiral
>
> “Escada em espiral” é o nome popular. A [espiral](/conceitos/espirais) se **afasta** do centro, no plano. A hélice mantém a distância e **sobe**.

## Direita ou esquerda

Aponte o polegar direito para cima e feche os dedos: se a hélice sobe no sentido deles, é **destra**. Vire-a de cabeça para baixo e continua destra. No espelho, vira canhota. Quase todo parafuso é destro. O pedal esquerdo da bicicleta tem rosca canhota, para não soltar pedalando.

O DNA comum são duas hélices destras: raio de 1 nm, passo de 3,4 nm, uns 10 degraus por volta.

## O caminho mais curto

Uma formiga no cilindro, indo de um ponto a outro: abra o tubo, ligue com reta, feche. É um pedaço de hélice. O esquilo que persegue outro em volta do tronco faz isso sem saber.

> [!nao] Dá para ir pelos dois lados
>
> Aberto, o tubo pode ser cortado em qualquer lugar. Há uma hélice pela direita, outra pela esquerda, e outras que dão mais voltas. Compare e fique com a menor.

```conta
Tubo de raio 1: andar um quarto de volta e subir 2
\frac{1}{4} \cdot 2\pi \approx 1,57 | pela direita, de lado
\sqrt{1,57^2 + 2^2} \approx 2,54 | o caminho da direita
\frac{3}{4} \cdot 2\pi \approx 4,71 | pela esquerda são três quartos
\sqrt{4,71^2 + 2^2} \approx 5,12 | bem mais longo: fique com **2,54**
```

## Treine

**1.** Passo de $(2\cos t, 2\operatorname{sen}t, 3t)$.

> [!resposta] Ver a resposta
>
> $z = 3t$, então $c = 3$.
>
> Passo: $2\pi c = 2\pi \cdot 3 = 6\pi \approx 18,8$.

**2.** Mola de raio 1 com 10 voltas quase encostadas. Fio?

> [!resposta] Ver a resposta
>
> Quase encostadas: a subida é desprezível, e cada volta é quase um círculo.
>
> $10 \cdot 2\pi \cdot 1 = 20\pi \approx 63$.

**3.** Rampa de garagem de raio 5 m que sobe 3 m por volta. Inclinação?

> [!resposta] Ver a resposta
>
> Uma volta no chão: $2\pi \cdot 5 \approx 31,4$ m.
>
> Inclinação: $\frac{3}{31,4} \approx 0,095$.
>
> Cerca de **9,5%**.
