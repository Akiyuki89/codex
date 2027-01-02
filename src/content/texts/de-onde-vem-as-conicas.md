> [!definicao]
>
> As **cônicas** são as curvas que surgem quando um **plano corta um cone** duplo. São quatro: **circunferência**, **elipse**, **parábola** e **hipérbole**.

> [!analogia] A lanterna na parede
>
> Uma lanterna joga um cone de luz. Aponte de frente para a parede: a mancha é um **círculo**. Incline um pouco: ele estica e vira uma **elipse**. Incline mais, até a borda do feixe correr paralela à parede: a mancha não fecha mais, é uma **parábola**. Mais ainda: **hipérbole**. É a mesma lanterna. Só mudou o ângulo.

```figura
titulo: O mesmo cone, quatro cortes
plano: -3.2 3.2 -2.9 2.9
altura: igual
eixos: nenhum
vista: 60 12
passo: Um cone duplo: duas casquinhas pelas pontas.
superficie3 neutro: u*cos(v) u*sen(v) u -2.2 2.2 0 2*pi
passo: Corte deitado: circunferência.
superficie3 neutro: u*cos(v) u*sen(v) u -2.2 2.2 0 2*pi
curva3 verde: 1.3*cos(t) 1.3*sen(t) 1.3 0 2*pi
passo: Corte um pouco inclinado: elipse.
superficie3 neutro: u*cos(v) u*sen(v) u -2.2 2.2 0 2*pi
curva3 lilas: cos(t)/(1-0.5*sen(t)) sen(t)/(1-0.5*sen(t)) 1/(1-0.5*sen(t)) 0 2*pi
passo: Paralelo ao lado do cone: parábola. A curva não fecha.
superficie3 neutro: u*cos(v) u*sen(v) u -2.2 2.2 0 2*pi
curva3 ambar: 0.7*cos(t)/(1-sen(t)) 0.7*sen(t)/(1-sen(t)) 0.7/(1-sen(t)) pi/2+0.83 2.5*pi-0.83
passo: Mais em pé: corta as duas casquinhas. Hipérbole.
superficie3 neutro: u*cos(v) u*sen(v) u -2.2 2.2 0 2*pi
curva3 erro: t 0.7 raiz(0.49+t^2) -2.08 2.08
curva3 erro: t 0.7 -raiz(0.49+t^2) -2.08 2.08
```

## O ângulo decide

Compare a inclinação do corte com a do **lado do cone**:

| O corte é | Curva | Fecha? |
| --- | --- | --- |
| deitado | circunferência | sim |
| menos inclinado que o lado | elipse | sim |
| igual ao lado | parábola | não |
| mais inclinado | hipérbole | não, são 2 pedaços |

A parábola é o **limite** entre as duas: um tiquinho menos e a curva fecha lá longe, um tiquinho mais e aparece o segundo pedaço.

## Ver as quatro saírem da conta

Um cone simples, de lado inclinado a 45°, é $x^2 + y^2 = z^2$: na altura $z$, a fatia é um círculo de raio $z$. Corte com o plano $z = 1 + mx$, em que $m$ é a **inclinação do corte**. Olhando de cima, a curva é:

```conta
Cortar o cone com o plano
x^2 + y^2 = z^2 | o cone
z = 1 + mx | o plano: passa na altura 1 e sobe $m$ a cada passo
x^2 + y^2 = (1 + mx)^2 | o corte está nos dois: troque o $z$
x^2 + y^2 = 1 + 2mx + m^2x^2 | abra o quadrado
(1 - m^2)x^2 + y^2 - 2mx = 1 | junte os $x^2$: o tipo da curva depende de $1 - m^2$
```

Agora escolha a inclinação. O lado do cone tem inclinação 1:

```conta
Quatro cortes, quatro curvas
m = 0: \quad x^2 + y^2 = 1 | deitado: **circunferência**
m = 0,5: \quad 0,75x^2 + y^2 - x = 1 | os dois quadrados são positivos e diferentes: **elipse**
m = 1: \quad y^2 - 2x = 1 | o $x^2$ sumiu: **parábola**
m = 2: \quad -3x^2 + y^2 - 4x = 1 | sinais contrários: **hipérbole**
```

## Todas em uma equação

As quatro cabem na mesma forma, de **segundo grau**:

$$
Ax^2 + Bxy + Cy^2 + Dx + Ey + F = 0
$$

E o contrário também vale: toda equação assim é uma cônica, ou um caso degenerado. Linha reta é grau 1; cônica é grau 2. São as duas famílias mais simples do plano.

```figura
titulo: Um número e a família inteira
plano: -4.4 4.4 -3.4 3.4
altura: igual
controle: k -1 2 0.4 0.2
leitura: x² + ({k})y² = 4
nivel verde: x^2+k*y^2 4
```

Com $k = 1$, circunferência. Positivo, elipse. Negativo, hipérbole. Em $k = 0$ sobram duas retas: é um caso degenerado.

## A outra definição: distâncias

Ninguém calcula cortando cones. Cada curva tem uma regra de **distância**, que é a que vira equação:

- **circunferência:** a distância ao centro é fixa;
- **[elipse](/conceitos/elipse):** a **soma** das distâncias a dois focos é fixa;
- **[hipérbole](/conceitos/hiperbole):** a **diferença** das distâncias a dois focos é fixa;
- **[parábola](/conceitos/parabola-foco-e-diretriz):** a distância a um foco é igual à distância a uma reta.

Que as duas definições deem as mesmas curvas não é óbvio. A prova clássica, de Dandelin, encaixa bolas dentro do cone, encostando no corte: elas tocam o plano exatamente nos **focos**.

## Os cortes degenerados

Se o plano passa pela **ponta** do cone, a curva se desmancha: sobra um ponto, uma reta, ou duas retas cruzadas. Aparecem quando a equação “quase” é uma cônica: $x^2 - y^2 = 0$ são as retas $y = x$ e $y = -x$.

## Onde você já viu

- **Elipse:** a boca de um copo vista de lado, e a [órbita da Terra](/conceitos/orbitas-dos-planetas).
- **Parábola:** a água do bebedouro e a antena de TV.
- **Hipérbole:** a luz do abajur na parede e a sombra da ponta de um relógio de sol ao longo do dia.

> [!atencao] Dois mil anos na gaveta
>
> Os gregos estudaram as cônicas por pura curiosidade. No começo do século XVII, Kepler procurava o desenho das órbitas dos planetas. Já estava pronto.

## Treine

**1.** Que curva sai de um corte paralelo ao lado do cone?

> [!resposta] Ver a resposta
>
> O lado do cone é o caso do meio: a curva deixa de fechar, e ainda não tem dois pedaços.
>
> Na conta, é $m = 1$, em que o $x^2$ some.
>
> A **parábola**.

**2.** Quais cônicas fecham?

> [!resposta] Ver a resposta
>
> Fecham as de corte menos inclinado que o lado do cone.
>
> São a **circunferência** (corte deitado) e a **elipse**.

**3.** Uma lanterna encostada na parede, apontando **para cima**, faz que curva?

> [!resposta] Ver a resposta
>
> O cone de luz aponta para cima, e a parede também está em pé: o corte é mais inclinado que o lado do cone.
>
> **Hipérbole**. Vê-se um dos pedaços, porque a lanterna só tem metade do cone duplo.
