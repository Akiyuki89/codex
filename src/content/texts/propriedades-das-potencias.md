> [!definicao]
>
> As **propriedades das potências** são atalhos para multiplicar, dividir e elevar **sem escrever a conta inteira**. Todas saem da mesma ideia: o expoente **conta** quantas vezes a base aparece.

> [!analogia] As fileiras de copos
>
> Junte uma fileira de 3 copos com uma de 4: ficam 7 copos, e ninguém precisou contar de novo. Na multiplicação de mesma base, os expoentes são o tamanho das fileiras. Multiplicar **junta** fileiras, dividir **tira** copos, e elevar **repete** a fileira inteira.

```figura
titulo: Multiplicar junta, dividir tira, elevar repete
plano: 0 9 0 5
altura: 230
eixos: nenhum
passo: Junte: 2³ · 2⁴ tem 3 + 4 = 7 fatores. Resultado: 2⁷.
disco verde: 1 3.3 0.3
disco verde: 2 3.3 0.3
disco verde: 3 3.3 0.3
disco lilas: 4 3.3 0.3
disco lilas: 5 3.3 0.3
disco lilas: 6 3.3 0.3
disco lilas: 7 3.3 0.3
texto verde: 2 2.2 | 3 fatores
texto lilas: 5.5 2.2 | 4 fatores
texto ambar: 4.5 0.9 | juntos: 7
passo: Tire: em 2⁵ ÷ 2³, três fatores se cortam. Resultado: 2².
disco erro: 1 3.3 0.3
disco erro: 2 3.3 0.3
disco erro: 3 3.3 0.3
segmento neutro: 0.6 2.8 1.4 3.8
segmento neutro: 1.6 2.8 2.4 3.8
segmento neutro: 2.6 2.8 3.4 3.8
disco verde: 4 3.3 0.3
disco verde: 5 3.3 0.3
texto erro: 2 2.2 | 3 cortados
texto verde: 4.8 2.2 | sobram 2
passo: Repita: (2³)² são duas fileiras de 3. Resultado: 2⁶.
disco verde: 1 3.9 0.3
disco verde: 2 3.9 0.3
disco verde: 3 3.9 0.3
disco lilas: 1 2.7 0.3
disco lilas: 2 2.7 0.3
disco lilas: 3 2.7 0.3
texto ambar: 5.6 3.3 | 2 fileiras de 3 = 6
```

## Todas de uma vez

| Propriedade | Fórmula |
| --- | --- |
| 1. Produto de mesma base | $a^m \cdot a^n = a^{m + n}$ |
| 2. Divisão de mesma base | $\dfrac{a^m}{a^n} = a^{m - n}$ |
| 3. Potência de potência | $(a^m)^n = a^{m \cdot n}$ |
| 4. Potência de um produto | $(a \cdot b)^n = a^n \cdot b^n$ |
| 5. Potência de uma fração | $\left(\dfrac{a}{b}\right)^n = \dfrac{a^n}{b^n}$ |
| 6. Expoente um | $a^1 = a$ |
| 7. Expoente zero | $a^0 = 1$ |
| 8. Expoente negativo | $a^{-n} = \dfrac{1}{a^n}$ |
| 9. Expoente fracionário | $a^{\frac{m}{n}} = \sqrt[n]{a^m}$ |

> [!atencao] As condições
>
> Na divisão, no expoente zero e no negativo, a base **não pode ser zero**, porque ela vai parar embaixo da fração. No expoente fracionário, use $a > 0$, para a raiz existir sempre.

Agora, uma por uma.

## 1. Produto de mesma base: some

$$
a^{\verde{m}} \cdot a^{\lilas{n}} = a^{\verde{m} + \lilas{n}}
$$

**Por quê:** são $m$ fatores ao lado de $n$ fatores, todos iguais.

$$
5^{\verde{2}} \cdot 5^{\lilas{4}} = 5^{\verde{2} + \lilas{4}} = 5^6 = 15.625
$$

> [!nao] A base não muda
>
> $2^3 \cdot 2^4$ é $2^7$, e não $4^7$. Você juntou mais fatores 2. Nenhum deles virou 4.

## 2. Divisão de mesma base: subtraia

$$
\frac{a^{\verde{m}}}{a^{\lilas{n}}} = a^{\verde{m} - \lilas{n}}
$$

**Por quê:** cada fator de baixo corta um de cima.

$$
\frac{7^{\verde{9}}}{7^{\lilas{7}}} = 7^{\verde{9} - \lilas{7}} = 7^2 = 49
$$

> [!nao] Cuidado com o menos do menos
>
> Em $\frac{x^2}{x^{-3}}$, o expoente fica $2 - (-3) = 5$. Ponha o parêntese antes de tirar o sinal.

## 3. Potência de potência: multiplique

$$
(a^{\verde{m}})^{\lilas{n}} = a^{\verde{m} \cdot \lilas{n}}
$$

**Por quê:** são $n$ grupos com $m$ fatores em cada um.

$$
(10^{\verde{3}})^{\lilas{2}} = 10^{\verde{3} \cdot \lilas{2}} = 10^6 = 1.000.000
$$

> [!nao] O parêntese muda tudo
>
> $(2^3)^2 = 2^6 = 64$, mas $2^{3^2} = 2^9 = 512$. **Sem parêntese**, comece pelo expoente de cima.

## 4. Potência de um produto: distribua

$$
(\verde{a} \cdot \lilas{b})^n = \verde{a}^n \cdot \lilas{b}^n
$$

**Por quê:** $(ab)(ab)(ab)$ tem três letras $a$ e três letras $b$. A ordem não importa na multiplicação.

$$
(\verde{2}\lilas{x})^3 = \verde{2}^3 \cdot \lilas{x}^3 = 8x^3
$$

Lida ao contrário, ela facilita contas: $2^5 \cdot 5^5 = 10^5 = 100.000$.

> [!nao] O número também leva o expoente
>
> $(2x)^3$ é $8x^3$, e não $2x^3$.

## 5. Potência de uma fração: em cima e embaixo

$$
\left(\frac{\verde{a}}{\lilas{b}}\right)^n = \frac{\verde{a}^n}{\lilas{b}^n} \qquad\qquad \left(\frac{\verde{2}}{\lilas{3}}\right)^4 = \frac{\verde{16}}{\lilas{81}}
$$

## 6 e 7. Expoentes um e zero

$$
a^1 = a \qquad\qquad a^0 = 1
$$

**Por que zero dá 1?** Divida um número por ele mesmo de dois jeitos:

$$
\frac{a^3}{a^3} = 1 \qquad\text{e}\qquad \frac{a^3}{a^3} = a^{3 - 3} = a^0
$$

As duas contas são a mesma, então $a^0 = 1$. Vale para $5^0$, $1000^0$ e $(-3)^0$.

> [!atencao] E zero elevado a zero?
>
> Depende do assunto. Em contagens e polinômios, combina-se que vale 1. Nos limites do Cálculo, é uma **indeterminação**: pode dar qualquer coisa.

## 8. Expoente negativo: inverta

$$
a^{-n} = \frac{1}{a^n} \qquad\qquad \left(\frac{a}{b}\right)^{-n} = \left(\frac{b}{a}\right)^n
$$

**Por quê:** em $\frac{a^2}{a^5}$ sobram três fatores **embaixo**. Pela regra 2, o expoente é $2 - 5 = -3$.

$$
4^{-2} = \frac{1}{4^2} = \frac{1}{16} \qquad\qquad \left(\frac{2}{3}\right)^{-2} = \left(\frac{3}{2}\right)^2 = \frac{9}{4}
$$

> [!nao] Negativo no expoente não faz número negativo
>
> $4^{-2}$ é $0,0625$, positivo. O sinal só diz “estou do outro lado da fração”.

## 9. Expoente fracionário: raiz

$$
a^{\frac{\verde{m}}{\lilas{n}}} = \sqrt[\lilas{n}]{a^{\verde{m}}} = \left(\sqrt[\lilas{n}]{a}\right)^{\verde{m}}
$$

O de **baixo** é o índice da raiz, e o de **cima** continua como potência.

$$
27^{\frac{\verde{2}}{\lilas{3}}} = \left(\sqrt[\lilas{3}]{27}\right)^{\verde{2}} = 3^2 = 9
$$

> [!sim] Raiz primeiro
>
> Tirar a raiz antes deixa os números pequenos. Fazer $27^2 = 729$ e depois a raiz cúbica dá no mesmo, com mais trabalho.

## As propriedades das raízes

Como raiz é expoente fracionário, elas vêm de graça das anteriores. Com $a$ e $b$ positivos:

| Propriedade | Fórmula | Exemplo |
| --- | --- | --- |
| produto | $\sqrt[n]{ab} = \sqrt[n]{a} \cdot \sqrt[n]{b}$ | $\sqrt{12} = 2\sqrt{3}$ |
| fração | $\sqrt[n]{\frac{a}{b}} = \frac{\sqrt[n]{a}}{\sqrt[n]{b}}$ | $\sqrt{\frac{9}{4}} = \frac{3}{2}$ |
| potência | $\left(\sqrt[n]{a}\right)^m = \sqrt[n]{a^m}$ | $(\sqrt{5})^4 = 25$ |
| raiz de raiz | $\sqrt[m]{\sqrt[n]{a}} = \sqrt[mn]{a}$ | $\sqrt{\sqrt{16}} = 2$ |
| simplificar o índice | $\sqrt[kn]{a^{km}} = \sqrt[n]{a^m}$ | $\sqrt[6]{8} = \sqrt{2}$ |

## O sinal da base

| Expoente | Base negativa | Exemplo |
| --- | --- | --- |
| **par** | dá positivo | $(-2)^4 = 16$ |
| **ímpar** | dá negativo | $(-2)^3 = -8$ |

> [!nao] Menos dois ao quadrado
>
> $(-2)^2 = 4$, mas $-2^2 = -4$. Sem parêntese, o expoente é só do 2, e o sinal entra depois.

## O que NÃO é propriedade

| Parece certo | Teste com números |
| --- | --- |
| $\erro{(a + b)^2 = a^2 + b^2}$ | $(1 + 2)^2 = 9$, e $1 + 4 = 5$ |
| $\erro{a^m + a^n = a^{m + n}}$ | $2^2 + 2^3 = 12$, e $2^5 = 32$ |
| $\erro{a^m \cdot b^n = (ab)^{m + n}}$ | $2^1 \cdot 3^2 = 18$, e $6^3 = 216$ |
| $\erro{\sqrt{a + b} = \sqrt{a} + \sqrt{b}}$ | $\sqrt{9 + 16} = 5$, e $3 + 4 = 7$ |

O padrão: **soma nunca se mistura com expoente**. Bases e expoentes diferentes ao mesmo tempo também não se juntam.

## Usar várias ao mesmo tempo

**Simplifique** $\dfrac{(2x^3)^2 \cdot x^{-1}}{4x^2}$**.**

### 1. Abra o parêntese

Regras 4 e 3: $(2x^3)^2 = 4x^6$

### 2. Junte em cima

Regra 1: $4x^6 \cdot x^{-1} = 4x^5$

### 3. Divida

Regra 2: $\frac{4x^5}{4x^2} = x^{5 - 2} = x^3$

### 4. Confira

Com $x = 2$: $\frac{16^2 \cdot \frac{1}{2}}{16} = 8 = 2^3$. Certo.

## Indo mais fundo: igualar as bases

Bases diferentes às vezes são a mesma, disfarçada. Escreva tudo como potência de um número só:

$$
\frac{8^2 \cdot 4^3}{16^2} = \frac{(2^3)^2 \cdot (2^2)^3}{(2^4)^2} = \frac{2^6 \cdot 2^6}{2^8} = 2^4 = 16
$$

É também assim que se resolvem equações como $9^x = 27$: vira $3^{2x} = 3^3$, e $x = \frac{3}{2}$. Quando não dá para igualar, entram os [logaritmos](/conceitos/propriedades-dos-logaritmos).

## Treine

**1.** Calcule $\dfrac{3^7 \cdot 3^{-2}}{3^3}$.

> [!resposta] Ver a resposta
>
> $3^{7 - 2 - 3} = 3^2 = 9$.

**2.** Simplifique $(a^2b)^3 \cdot a^{-4}$.

> [!resposta] Ver a resposta
>
> $a^6b^3 \cdot a^{-4} = a^2b^3$.

**3.** Calcule $\left(\dfrac{1}{8}\right)^{-\frac{2}{3}}$.

> [!resposta] Ver a resposta
>
> O negativo inverte: $8^{\frac{2}{3}} = (\sqrt[3]{8})^2 = 4$.

**4.** Escreva $\sqrt{x} \cdot \sqrt[3]{x}$ com um radical só, para $x > 0$.

> [!resposta] Ver a resposta
>
> $x^{\frac{1}{2} + \frac{1}{3}} = x^{\frac{5}{6}} = \sqrt[6]{x^5}$.

**5.** Verdadeiro ou falso: $2^{10} + 2^{10} = 2^{11}$?

> [!resposta] Ver a resposta
>
> **Verdadeiro**, mas não pela soma dos expoentes: são **duas** vezes $2^{10}$, e $2 \cdot 2^{10} = 2^{11}$.
