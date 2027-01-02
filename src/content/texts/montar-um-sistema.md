> [!definicao]
>
> **Modelar** é trocar uma história por equações. Em um problema linear, cada **total** informado vira uma equação, e cada quantidade desconhecida, uma letra.

> [!analogia] O tradutor
>
> Ele não traduz palavra por palavra: lê a frase, entende, e diz na outra língua. “Juntos têm 40 anos” é $x + y = 40$. “Comprei o dobro de canetas” é $c = 2l$. A equação é a frase em outra língua, e o sinal de igual é o verbo “é”.

```figura
titulo: Duas frases, um cruzamento
plano: -4 44 -8 44
altura: igual
passo: “São 35 animais”: todas as combinações possíveis.
segmento verde: 0 35 35 0
passo: “São 94 patas”: outra lista de combinações.
segmento verde: 0 35 35 0
segmento lilas: 0 23.5 44 1.5
passo: O cruzamento satisfaz as duas frases: 23 galinhas e 12 coelhos.
segmento verde: 0 35 35 0
segmento lilas: 0 23.5 44 1.5
ponto ambar: 23 12 | (23, 12) @ 29 17
```

A figura conta uma história de bichos: galinhas e coelhos, 35 cabeças e 94 patas.

```conta
Das frases à resposta
g + c = 35 | cada bicho tem uma cabeça
2g + 4c = 94 | galinha tem 2 patas, coelho tem 4
2g + 2c = 70 | dobre a primeira: como se todos tivessem 2 patas
2c = 24 | subtraia: as patas que sobram são dos coelhos
c = 12 \quad g = 35 - 12 = 23 | confira: $2 \cdot 23 + 4 \cdot 12 = 46 + 48 = 94$
```

## O método

**Um café especial mistura grãos de R\$ 40 e de R\$ 70 o quilo. Quero 30 kg a R\$ 50. Quanto de cada?**

### 1. Dê nomes

$x$: quilos do de 40; $y$: quilos do de 70

### 2. Um total por frase

peso: $x + y = 30$

### 3. O outro total

dinheiro: $40x + 70y = 30 \cdot 50$

### 4. Resolva

$x = 20$, $y = 10$

### 5. Volte à história

$800 + 700 = 1500$, e $\frac{1500}{30} = 50$ ✓

---

O passo 4, com todas as contas:

```conta
Resolver o café
x + y = 30 \;\Rightarrow\; x = 30 - y | isole uma letra na equação do peso
40(30 - y) + 70y = 1500 | ponha na equação do dinheiro
1200 - 40y + 70y = 1500 | o 40 multiplica os dois de dentro
30y = 300 | junte os $y$ e passe o 1200
y = 10 | 10 kg do café de 70 reais
x = 30 - 10 = 20 | 20 kg do café de 40 reais
```

> [!nao] Somar banana com real
>
> $x + 70y = 30$ mistura quilos com dinheiro. Em cada equação, **todos** os termos têm de ser da mesma espécie. É a conferência mais rápida que existe.

> [!nao] Trocar a frase de lado
>
> “Há 6 vezes mais alunos que professores” é $a = 6p$, e muita gente boa escreve $6a = p$. Teste com números: 1 professor, 6 alunos. Qual das duas funciona?

## Quantas equações preciso?

Para resposta única, **tantas** independentes quantas letras. Se faltar, volte ao texto: costuma haver uma escondida, como “ao todo”, “o resto”, “se encontram”. Se sobrar, a última serve de conferência.

## Balancear uma reação

O gás de cozinha queima: $x\,\text{C}_3\text{H}_8 + y\,\text{O}_2 \to z\,\text{CO}_2 + w\,\text{H}_2\text{O}$. Cada **átomo** é uma frase: “entra o mesmo que sai”.

- carbono: $3x = z$
- hidrogênio: $8x = 2w$
- oxigênio: $2y = 2z + w$

Três equações, quatro letras: infinitas soluções, como deve ser, porque dá para dobrar a receita.

```conta
Escolher $x = 1$ e deixar o resto vir
z = 3 \cdot 1 = 3 | carbono: 3 entram, 3 saem
2w = 8 \;\Rightarrow\; w = 4 | hidrogênio: 8 entram, e cada água leva 2
2y = 2 \cdot 3 + 4 = 10 | oxigênio: 2 em cada $\text{CO}_2$, 1 em cada água
y = 5 | divida por 2
```

Fica $\text{C}_3\text{H}_8 + 5\,\text{O}_2 \to 3\,\text{CO}_2 + 4\,\text{H}_2\text{O}$.

## Achar a curva

“A parábola $y = ax^2 + bx + c$ passa por $(1, 2)$, $(2, 3)$ e $(3, 6)$.” As letras são os coeficientes:

```conta
Cada ponto vira uma equação
a \cdot 1^2 + b \cdot 1 + c = 2 | troque $x$ por 1 e $y$ por 2
4a + 2b + c = 3 | agora $x = 2$ e $y = 3$
9a + 3b + c = 6 | e $x = 3$ e $y = 6$
3a + b = 1 \quad 5a + b = 3 | cada equação menos a anterior: o $c$ some
2a = 2 \;\Rightarrow\; a = 1 | subtraia as duas
b = 1 - 3 = -2 \quad c = 2 - 1 + 2 = 3 | volte: a parábola é $y = x^2 - 2x + 3$
```

A curva não é linear em $x$, e o sistema é linear em $a, b, c$. Continue em [interpolação](/conceitos/interpolacao-polinomial).

> [!sim] Resposta estranha é informação
>
> Saiu $-5$ galinhas? Ou o sistema está errado, ou a história é impossível. Os dois casos são úteis. A conta não sabe o que é uma galinha: quem confere é você.

## Treine

**1.** Um cinema vendeu 200 entradas, a 30 e 15 reais, e arrecadou 4.500. Quantas inteiras?

> [!resposta] Ver a resposta
>
> Entradas: $x + y = 200$. Dinheiro: $30x + 15y = 4500$.
>
> Divida a segunda por 15: $2x + y = 300$.
>
> Subtraia a primeira: $x = 100$.
>
> **100 inteiras** e 100 meias. Confira: $3000 + 1500 = 4500$.

**2.** Hoje um pai tem o triplo da idade do filho. Em 12 anos terá o dobro. Idades?

> [!resposta] Ver a resposta
>
> Hoje: $p = 3f$. Em 12 anos, **os dois** envelhecem: $p + 12 = 2(f + 12)$.
>
> Troque o $p$: $3f + 12 = 2f + 24$, então $f = 12$.
>
> $p = 3 \cdot 12 = 36$. Confira: em 12 anos, 48 e 24, que é o dobro.
>
> **Pai 36, filho 12.**

**3.** Balanceie $\text{H}_2 + \text{O}_2 \to \text{H}_2\text{O}$.

> [!resposta] Ver a resposta
>
> $x\,\text{H}_2 + y\,\text{O}_2 \to z\,\text{H}_2\text{O}$.
>
> Hidrogênio: $2x = 2z$, então $x = z$. Oxigênio: $2y = z$.
>
> Com $y = 1$: $z = 2$ e $x = 2$.
>
> **2, 1, 2**: são 4 hidrogênios e 2 oxigênios de cada lado.
