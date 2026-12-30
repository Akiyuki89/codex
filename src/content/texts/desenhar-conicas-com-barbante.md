> [!definicao]
>
> As definições das cônicas falam só de **distâncias**. Barbante mede distâncias. Então cada definição é também uma **receita** de desenho.

> [!analogia] A cabra e as duas estacas
>
> Presa a uma estaca, a cabra come um círculo. Agora passe a corda por **duas** estacas, em um laço frouxo com a cabra na ponta. O que ela alcança? Ela pode se afastar de uma, desde que chegue perto da outra: a **soma** é a corda. O pasto comido é uma elipse.

```figura
titulo: O jardineiro e a elipse
plano: -5.6 5.6 -3.8 3.8
altura: igual
eixos: nenhum
controle: g 0 360 60 5
leitura: {5+4*cos(g*pi/180)} + {5-4*cos(g*pi/180)} = 10, o tamanho do barbante
parametrica neutro: 5*cos(t) 3*sen(t) 0 6.2832
segmento verde: -4 0 5*cos(g*pi/180) 3*sen(g*pi/180)
segmento lilas: 4 0 5*cos(g*pi/180) 3*sen(g*pi/180)
ponto ambar: -4 0 | prego @ -4 -0.6
ponto ambar: 4 0 | prego @ 4 -0.6
ponto erro: 5*cos(g*pi/180) 3*sen(g*pi/180)
```

## Elipse: dois pregos

### 1. Escolha o tamanho

largura $2a$, altura $2b$. Digamos 10 e 6

### 2. Ache os pregos

$c = \sqrt{a^2 - b^2} = 4$: a 4 do centro

### 3. Corte o barbante

entre os pregos, sobra $2a = 10$

### 4. Risque

com o lápis esticando o barbante, dê a volta

É como se marca um canteiro oval ou um tampo de mesa. Pregos mais longe, elipse mais achatada. Pregos **juntos**, círculo.

> [!nao] O barbante mede a largura
>
> Muita gente corta o barbante do tamanho da distância entre os pregos, e ele fica esticado em linha reta. Ele tem de medir $2a$, a largura **toda**.

## Parábola: dobre o papel

Marque um ponto $F$ perto da borda de baixo de uma folha. Dobre levando a **borda** até encostar em $F$, vinque, abra. Repita com outro lugar da borda, umas vinte vezes.

```figura
titulo: Cada vinco é uma tangente
plano: -5 5 -1.4 5
altura: igual
eixos: nenhum
passo: O ponto F e a borda da folha.
segmento lilas: -5 -1 5 -1 | borda @ 4 -0.6
ponto ambar: 0 1 | F @ 0.4 1.3
passo: Cinco dobras: cada uma leva um ponto da borda até F.
segmento lilas: -5 -1 5 -1 | borda @ 4 -0.6
ponto ambar: 0 1 | F @ 0.4 1.3
curva neutro: x-1
curva neutro: -x-1
curva neutro: 0
curva neutro: 2*x-4
curva neutro: -2*x-4
passo: Muitas dobras: a parábola aparece sem ninguém desenhar.
segmento lilas: -5 -1 5 -1 | borda @ 4 -0.6
ponto ambar: 0 1 | F @ 0.4 1.3
curva neutro: x-1
curva neutro: -x-1
curva neutro: 0
curva neutro: 2*x-4
curva neutro: -2*x-4
curva neutro: 0.5*x-0.25
curva neutro: -0.5*x-0.25
curva neutro: 1.5*x-2.25
curva neutro: -1.5*x-2.25
curva verde: x*x/4
```

Por que funciona? O vinco é a [mediatriz](/conceitos/mediatriz-e-bissetriz) entre $F$ e o ponto da borda. Suba reto desse ponto da borda até o vinco: ali, a distância a $F$ é **igual** à distância à borda. É a definição de [parábola](/conceitos/parabola-foco-e-diretriz). Todos os outros pontos do vinco estão mais longe de $F$ que da borda: ficam **fora**. O vinco só encosta na curva.

## Elipse e hipérbole, também dobrando

Recorte um **círculo** de papel, marque um ponto $F$ dentro e dobre levando a borda até $F$. Os vincos cercam uma **elipse**, com focos em $F$ e no centro.

Agora desenhe um círculo na folha, com $F$ **fora** dele, e dobre levando a linha do círculo até $F$: os vincos cercam uma **hipérbole**.

## Hipérbole: régua e barbante

Prenda a ponta de uma régua comprida em $F_1$, de modo que gire. Prenda um barbante, mais curto que a régua, da outra ponta dela até $F_2$. Com o lápis, segure o barbante **encostado** na régua e gire. A diferença das distâncias não muda: sai um ramo da [hipérbole](/conceitos/hiperbole).

## Sem nada na mão

- **Lanterna na parede:** de frente, círculo; inclinada, elipse; quase paralela, parábola; mais ainda, hipérbole.
- **Copo com água:** incline um copo reto e a borda da água é uma elipse.
- **Fio de água da torneira do bebedouro:** parábola.
- **Abajur:** a luz na parede ao lado dele é uma hipérbole.

> [!sim] A curva pelas tangentes
>
> Uma família de retas que cerca uma curva se chama **envoltória**. É a mesma ideia do quadro de pregos com fios esticados que parece curvo sem ter uma curva sequer.

## Treine

**1.** Mesa oval de 200 cm por 120 cm. Onde vão os pregos?

> [!resposta] Ver a resposta
>
> $c = \sqrt{100^2 - 60^2} = 80$ cm do centro.

**2.** E o barbante livre entre eles?

> [!resposta] Ver a resposta
>
> $200$ cm.

**3.** Na dobra do círculo, o que acontece se $F$ é o centro?

> [!resposta] Ver a resposta
>
> Os focos coincidem: os vincos cercam um **círculo**.
