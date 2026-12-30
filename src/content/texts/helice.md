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

**Escada de raio 1 m que sobe 3 m por volta:** $\sqrt{39,5 + 9} \approx 6,96$ m de corrimão.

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

Um problema clássico: um tronco de 3 m, com 1 m de volta, tem um cipó que dá 4 voltas da base ao topo. Tamanho? Desenrolado: $\sqrt{4^2 + 3^2} = 5$ m.

## Sempre a mesma inclinação

O ângulo de subida é constante: $\tan\alpha = \frac{h}{2\pi r}$. E a curvatura (o quanto ela se dobra) também, igual em todo ponto: $\frac{r}{r^2 + c^2}$. Reta, círculo e hélice são as **únicas** curvas em que se pode deslizar sobre si mesmas: por isso parafusos funcionam.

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

## Treine

**1.** Passo de $(2\cos t, 2\operatorname{sen}t, 3t)$.

> [!resposta] Ver a resposta
>
> $6\pi$.

**2.** Mola de raio 1 com 10 voltas quase encostadas. Fio?

> [!resposta] Ver a resposta
>
> Cerca de $20\pi \approx 63$.

**3.** Rampa de garagem de raio 5 m que sobe 3 m por volta. Inclinação?

> [!resposta] Ver a resposta
>
> $\frac{3}{31,4} \approx 9,5\%$.
