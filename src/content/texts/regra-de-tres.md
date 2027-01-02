> [!definicao]
>
> A **regra de três** acha um valor desconhecido quando duas quantidades andam juntas em uma **proporção**. Você conhece três números e descobre o quarto.

> [!analogia] A receita e o mutirão
>
> Para o **dobro** de bolos, vai o **dobro** de ovos: os dois crescem juntos. Já no mutirão, com o **dobro** de gente, o muro sai na **metade** do tempo: um cresce, e o outro diminui. Descobrir em qual dos dois casos você está é quase o problema inteiro.

```figura
titulo: Crescer junto e crescer ao contrário
plano: 0 9 0 13
passo: Direta: cada bolo leva 2 ovos. Os pontos formam uma reta que sai do zero.
curva verde: 2*x 0 6 | ovos @ 6.8 11.6
ponto verde: 1 2
ponto verde: 2 4
ponto verde: 4 8
passo: Dobrou de 2 para 4 bolos? Dobrou de 4 para 8 ovos.
curva verde: 2*x 0 6 | ovos @ 6.8 11.6
tracejado neutro: 2 0 2 4
tracejado neutro: 4 0 4 8
ponto ambar: 2 4 | 4 ovos @ 3.1 3.7
ponto ambar: 4 8 | 8 ovos @ 5.1 7.7
passo: Inversa: 12 dias de trabalho para dividir. A curva desce e nunca chega a zero.
curva lilas: 12/x 0.92 9 | dias @ 7.8 2.6
ponto lilas: 1 12
ponto lilas: 2 6
ponto lilas: 4 3
passo: Dobrou de 2 para 4 pessoas? Caiu de 6 para 3 dias.
curva lilas: 12/x 0.92 9 | dias @ 7.8 2.6
tracejado neutro: 2 0 2 6
tracejado neutro: 4 0 4 3
ponto ambar: 2 6 | 6 dias @ 3.2 6.4
ponto ambar: 4 3 | 3 dias @ 5.2 3.6
```

## Primeiro, descubra o tipo

Pergunte: **se esta quantidade dobrar, a outra dobra ou cai pela metade?**

| Tipo | O que não muda | Exemplos |
| --- | --- | --- |
| **direta** | a divisão: $\frac{y}{x} = k$ | ovos e bolos, litros e preço |
| **inversa** | a multiplicação: $x \cdot y = k$ | pessoas e dias, velocidade e tempo |

O número $k$ se chama **constante de proporcionalidade**. No bolo, ele é “2 ovos por bolo”. No muro, é “12 dias de trabalho no total”.

## Regra de três direta

**5 kg de arroz custam R\$ 32. Quanto custam 8 kg?**

Mais arroz, mais dinheiro: é direta. Escreva as quantias iguais na mesma coluna:

$$
\begin{array}{c|c} \text{kg} & \text{R\$} \\ \hline 5 & 32 \\ 8 & x \end{array}
$$

Monte a proporção e multiplique **cruzado**:

```conta
Da proporção ao preço
\frac{5}{8} = \frac{32}{x} | quilos sobre quilos, reais sobre reais
5 \cdot x = 8 \cdot 32 | multiplique cruzado
5x = 256 | faça a conta
x = \frac{256}{5} = 51,20 | divida por 5: 51 reais e 20 centavos
\frac{32}{5} = 6,40 \quad \frac{51,20}{8} = 6,40 | prova: o preço por quilo não mudou
```

> [!sim] Confira pelo unitário
>
> Ache primeiro o preço de **um** quilo: $32 \div 5 = 6,40$. Depois multiplique: $6,40 \cdot 8 = 51,20$. É a mesma conta, e muita gente se perde menos assim.

## Regra de três inversa

**Com 4 pessoas, a mudança leva 6 horas. E com 3?**

Menos gente, mais tempo: é inversa. Agora a multiplicação é que fica parada. Multiplique **em linha**:

```conta
Dividir o mesmo trabalho
4 \cdot 6 = 24 | a mudança inteira pede 24 horas de trabalho
3 \cdot x = 24 | com 3 pessoas, o total é o mesmo
x = \frac{24}{3} = 8 | cada uma trabalha 8 horas
```

> [!nao] Cruzar sem pensar
>
> Multiplicando cruzado, daria $x = \frac{3 \cdot 6}{4} = 4,5$ horas. Com **menos** gente a mudança ficaria **mais rápida**. Quando o resultado contraria o bom senso, o tipo foi trocado.

## Regra de três composta

**8 pessoas, trabalhando 6 horas por dia, pintam 240 m² em 5 dias. Quantos dias levam 10 pessoas, com 8 horas por dia, para pintar 400 m²?**

Compare cada quantidade com os **dias**, uma de cada vez, fingindo que as outras estão paradas:

- **Pessoas:** mais gente, menos dias. Inversa.
- **Horas por dia:** mais horas, menos dias. Inversa.
- **Metros:** mais parede, mais dias. Direta.

Comece dos 5 dias e multiplique por uma fração para cada uma. Se a mudança **aumenta** os dias, o número maior vai em cima. Se **diminui**, vai embaixo:

$$
x = 5 \cdot \underbrace{\frac{8}{10}}_{\text{pessoas}} \cdot \underbrace{\frac{6}{8}}_{\text{horas}} \cdot \underbrace{\frac{400}{240}}_{\text{metros}} = 5
$$

```conta
Uma mudança de cada vez
5 \cdot \frac{8}{10} = 4 | de 8 para 10 pessoas: menos dias, o menor em cima
4 \cdot \frac{6}{8} = 3 | de 6 para 8 horas por dia: menos dias
3 \cdot \frac{400}{240} = \frac{1200}{240} = 5 | de 240 para 400 m²: mais dias, o maior em cima
```

Continuam **5 dias**: a parede cresceu, e a força de trabalho cresceu na mesma medida.

## Quando ela não vale

A regra de três só funciona quando a proporção existe de verdade.

- Um bolo assa em 40 minutos. Dois bolos no mesmo forno **não** levam 80.
- Aos 10 anos, uma criança tem 1,40 m. Aos 20, ela **não** terá 2,80 m.
- O táxi cobra bandeirada mais um valor por quilômetro. O dobro da distância **não** dá o dobro do preço, porque a bandeirada não dobra.

O teste da proporção direta é este: com **zero** de um lado, tem de dar **zero** do outro. O táxi falha, porque parado ele já custa a bandeirada. Esse caso é o da [função linear](/conceitos/funcao-linear).

## Indo mais fundo: a fórmula por trás das duas

Direta e inversa são duas funções:

$$
\text{direta: } y = k \cdot x \qquad\qquad \text{inversa: } y = \frac{k}{x}
$$

Na composta, cada quantidade direta entra em cima, e cada inversa, embaixo. No problema da pintura:

$$
\text{dias} = k \cdot \frac{\text{metros}}{\text{pessoas} \cdot \text{horas}}
$$

```conta
Achar o $k$ e usar
5 = k \cdot \frac{240}{8 \cdot 6} = k \cdot \frac{240}{48} = 5k | ponha o primeiro caso na fórmula
k = 1 | cada pessoa pinta 1 m² por hora
\text{dias} = 1 \cdot \frac{400}{10 \cdot 8} = \frac{400}{80} = 5 | o segundo caso: a mesma resposta
```

Com números: uma corrida cobra 6 reais de bandeirada e 3 por quilômetro. Para 5 km, são $6 + 15 = 21$. Para 10 km, $6 + 30 = 36$, e não 42. A regra de três não serve ali.

## Treine

**1.** Um carro faz 36 km com 3 litros. Quantos litros gasta em 150 km?

> [!resposta] Ver a resposta
>
> Mais quilômetros, mais litros: direta.
>
> $\frac{36}{150} = \frac{3}{x}$, então $36x = 150 \cdot 3 = 450$.
>
> $x = \frac{450}{36}$ = **12,5 litros**. Prova: $12$ km por litro nos dois casos.

**2.** A 80 km/h, a viagem leva 3 horas. E a 100 km/h?

> [!resposta] Ver a resposta
>
> Mais rápido, menos tempo: inversa. A distância é a constante: $80 \cdot 3 = 240$ km.
>
> $100 \cdot x = 240$, então $x = 2,4$ horas.
>
> $0,4 \cdot 60 = 24$ minutos: **2 h 24 min**.

**3.** 3 torneiras enchem 2 tanques em 4 horas. Quantas horas levam 6 torneiras para encher 5 tanques?

> [!resposta] Ver a resposta
>
> Torneiras: mais torneiras, menos horas. Inversa: $4 \cdot \frac{3}{6} = 2$.
>
> Tanques: mais tanques, mais horas. Direta: $2 \cdot \frac{5}{2} = 5$.
>
> **5 horas**.
