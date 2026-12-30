> [!definicao]
>
> Para valores positivos $x_1, \dots, x_n$:

$$
\text{geométrica} = \sqrt[n]{x_1x_2\cdots x_n} \qquad \text{harmônica} = \frac{n}{\frac{1}{x_1} + \cdots + \frac{1}{x_n}}
$$

> [!analogia] Ir e voltar
>
> Você vai à praia a 60 km/h e volta, no trânsito, a 30. A velocidade média é 45? Não. Se a praia fica a 60 km, a ida leva 1 hora e a volta, **2**. São 120 km em 3 horas: 40 km/h. Você passou mais **tempo** devagar, e o devagar pesa mais.

```figura
titulo: As três médias em um semicírculo
plano: -0.6 10.6 -1.2 5.9
altura: igual
eixos: nenhum
controle: a 1 9 2 0.5
leitura: de {a} e {10-a}: aritmética 5, geométrica {raiz(a*(10-a))}, harmônica {a*(10-a)/5}
parametrica neutro: 5+5*cos(t) 5*sen(t) 0 pi
segmento neutro: 0 0 a 0 | a @ a/2 -0.6
segmento neutro: a 0 10 0 | b @ (a+10)/2 -0.6
segmento verde: 5 0 5 5
segmento lilas: a 0 a raiz(a*(10-a))
tracejado neutro: 5 0 a raiz(a*(10-a))
segmento ambar: a raiz(a*(10-a)) a+(5-a)*a*(10-a)/25 raiz(a*(10-a))*(1-a*(10-a)/25)
```

Junte os segmentos $a$ e $b$ em um diâmetro. O raio (verde) é a média **aritmética**. A altura no ponto de encontro (lilás) é a **geométrica**. O pedaço âmbar do raio é a **harmônica**. O verde ganha sempre.

## Geométrica: o que multiplica

**Um investimento rende 50% em um ano e perde 50% no outro. Ficou igual?**

### 1. Escreva os fatores

$1{,}5$ e $0{,}5$

### 2. Multiplique

$0{,}75$: perdeu 25%

### 3. Tire a raiz

$\sqrt{0{,}75} \approx 0{,}866$

### 4. Leia

é como perder 13,4% em **cada** ano

A aritmética diria “0% ao ano” e esconderia o prejuízo. Para juros, inflação e crescimento, use a geométrica **dos fatores**.

Ela também é a média aritmética vista pelo logaritmo:

$$
\ln G = \frac{\ln x_1 + \cdots + \ln x_n}{n}
$$

## Harmônica: o que é “por”

Use quando os valores são **taxas** (km por hora, reais por litro) e o que está fixo é o de **cima** (os quilômetros).

$$
\frac{2}{\frac{1}{60} + \frac{1}{30}} = \frac{2}{\frac{3}{60}} = 40
$$

> [!atencao] Depende do que está fixo
>
> Se você andar **1 hora** a 60 e **1 hora** a 30, aí a média é 45: o tempo é igual, e vale a aritmética. Mesma distância, harmônica. Mesmo tempo, aritmética.

## A desigualdade das médias

$$
\text{harmônica} \le \text{geométrica} \le \text{aritmética}
$$

Para 2 e 8: $3{,}2 \le 4 \le 5$. Só há igualdade se todos os números forem iguais.

**Prova para dois:** $(\sqrt{a} - \sqrt{b})^2 \ge 0$. Abra: $a + b \ge 2\sqrt{ab}$. Divida por 2.

> [!sim] Por que a harmônica é desconfiada
>
> Ela gruda no **menor**. Um classificador com precisão 100% e cobertura 2% teria média aritmética 51%, que parece razoável. A harmônica (o F1) dá 3,9%. É por isso que se usa ela.

## Treine

**1.** Geométrica de 4 e 9?

> [!resposta] Ver a resposta
>
> 6.

**2.** Preços subiram 10%, 20% e 30%. Aumento médio por ano?

> [!resposta] Ver a resposta
>
> $\sqrt[3]{1{,}716} \approx 1{,}197$: 19,7%.

**3.** Subi o morro a 4 km/h e desci a 12. Velocidade média?

> [!resposta] Ver a resposta
>
> $\frac{2}{\frac14 + \frac{1}{12}} = 6$ km/h.
