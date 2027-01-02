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

```conta
Com R\$ 1000, para ver
1\,000 \cdot 1,5 = 1\,500 | depois do ano bom
1\,500 \cdot 0,5 = 750 | depois do ano ruim
G \cdot G = 1,5 \cdot 0,5 = 0,75 | procuro o fator que, repetido, dá o mesmo resultado
G = \sqrt{0,75} \approx 0,866 | a média geométrica
1\,000 \cdot 0,866 \cdot 0,866 \approx 750 | conferência
```

A aritmética diria “0% ao ano” e esconderia o prejuízo. Para juros, inflação e crescimento, use a geométrica **dos fatores**.

Ela também é a média aritmética vista pelo logaritmo:

$$
\ln G = \frac{\ln x_1 + \cdots + \ln x_n}{n}
$$

```conta
Da raiz ao logaritmo
\ln G = \ln\,(x_1x_2\cdots x_n)^{1/n} | raiz $n$-ésima é potência $\frac{1}{n}$
= \frac{1}{n}\ln\,(x_1x_2\cdots x_n) | o expoente desce na frente
= \frac{\ln x_1 + \cdots + \ln x_n}{n} | logaritmo de produto é soma
\frac{\ln 2 + \ln 8}{2} = \frac{0,693 + 2,079}{2} = 1,386 | com 2 e 8
e^{1,386} \approx 4 = \sqrt{16} | voltando: a média geométrica
```

## Harmônica: o que é “por”

Use quando os valores são **taxas** (km por hora, reais por litro) e o que está fixo é o de **cima** (os quilômetros).

$$
\frac{2}{\frac{1}{60} + \frac{1}{30}} = \frac{2}{\frac{3}{60}} = 40
$$

```conta
De onde vem a fórmula
v = \frac{\text{distância total}}{\text{tempo total}} = \frac{2d}{t_1 + t_2} | ida e volta, $d$ em cada trecho
t_1 = \frac{d}{60} \qquad t_2 = \frac{d}{30} | tempo é distância sobre velocidade
v = \frac{2d}{\frac{d}{60} + \frac{d}{30}} = \frac{2}{\frac{1}{60} + \frac{1}{30}} | o $d$ cancela: não importa onde fica a praia
\frac{1}{60} + \frac{1}{30} = \frac{1}{60} + \frac{2}{60} = \frac{3}{60} | some as frações
v = 2 \cdot \frac{60}{3} = 40 | km/h
```

> [!atencao] Depende do que está fixo
>
> Se você andar **1 hora** a 60 e **1 hora** a 30, aí a média é 45: o tempo é igual, e vale a aritmética. Mesma distância, harmônica. Mesmo tempo, aritmética.

## A desigualdade das médias

$$
\text{harmônica} \le \text{geométrica} \le \text{aritmética}
$$

Para 2 e 8: $3{,}2 \le 4 \le 5$. Só há igualdade se todos os números forem iguais.

```conta
As três, para 2 e 8
\frac{2 + 8}{2} = 5 | aritmética
\sqrt{2 \cdot 8} = \sqrt{16} = 4 | geométrica
\frac{2}{\frac{1}{2} + \frac{1}{8}} = \frac{2}{\frac{5}{8}} = \frac{16}{5} = 3,2 | harmônica
```

**Prova para dois:**

```conta
Geométrica $\le$ aritmética
(\sqrt{a} - \sqrt{b})^2 \ge 0 | um quadrado nunca é negativo
a - 2\sqrt{ab} + b \ge 0 | abra o quadrado da diferença
a + b \ge 2\sqrt{ab} | passe o termo do meio
\frac{a + b}{2} \ge \sqrt{ab} | divida por 2. Igual só quando $a = b$
```

```conta
Harmônica $\le$ geométrica
H = \frac{2}{\frac{1}{a} + \frac{1}{b}} = \frac{2ab}{a + b} | some as frações de baixo e inverta
a + b \ge 2\sqrt{ab} | o que acabamos de provar
H \le \frac{2ab}{2\sqrt{ab}} | trocar o de baixo por algo menor aumenta a fração
H \le \sqrt{ab} | $\frac{ab}{\sqrt{ab}} = \sqrt{ab}$
```

> [!sim] Por que a harmônica é desconfiada
>
> Ela gruda no **menor**. Um classificador com precisão 100% e cobertura 2% teria média aritmética 51%, que parece razoável. A harmônica (o F1) dá 3,9%. É por isso que se usa ela.

## Treine

**1.** Geométrica de 4 e 9?

> [!resposta] Ver a resposta
>
> $$
> \sqrt{4 \cdot 9} = \sqrt{36} = 6
> $$

**2.** Preços subiram 10%, 20% e 30%. Aumento médio por ano?

> [!resposta] Ver a resposta
>
> Multiplique os fatores: $1{,}1 \cdot 1{,}2 \cdot 1{,}3 = 1{,}716$.
>
> $$
> \sqrt[3]{1{,}716} \approx 1{,}197
> $$
>
> **19,7% ao ano**, um pouco menos que os 20% da aritmética.

**3.** Subi o morro a 4 km/h e desci a 12. Velocidade média?

> [!resposta] Ver a resposta
>
> Mesma distância: harmônica.
>
> $\frac{1}{4} + \frac{1}{12} = \frac{3}{12} + \frac{1}{12} = \frac{1}{3}$.
>
> $$
> \frac{2}{\frac{1}{3}} = 6 \text{ km/h}
> $$
