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

Três equações, quatro letras: infinitas soluções, como deve ser, porque dá para dobrar a receita. Com $x = 1$: $z = 3$, $w = 4$, $y = 5$.

## Achar a curva

“A parábola passa por $(1, 2)$, $(2, 3)$ e $(3, 6)$.” As letras são os coeficientes: $a + b + c = 2$, $4a + 2b + c = 3$, $9a + 3b + c = 6$. A curva não é linear em $x$, e o sistema é linear em $a, b, c$. Continue em [interpolação](/conceitos/interpolacao-polinomial).

> [!sim] Resposta estranha é informação
>
> Saiu $-5$ galinhas? Ou o sistema está errado, ou a história é impossível. Os dois casos são úteis. A conta não sabe o que é uma galinha: quem confere é você.

## Treine

**1.** Um cinema vendeu 200 entradas, a 30 e 15 reais, e arrecadou 4.500. Quantas inteiras?

> [!resposta] Ver a resposta
>
> $x + y = 200$, $30x + 15y = 4500$: $100$.

**2.** Hoje um pai tem o triplo da idade do filho. Em 12 anos terá o dobro. Idades?

> [!resposta] Ver a resposta
>
> $p = 3f$, $p + 12 = 2(f + 12)$: $36$ e $12$.

**3.** Balanceie $\text{H}_2 + \text{O}_2 \to \text{H}_2\text{O}$.

> [!resposta] Ver a resposta
>
> $2, 1, 2$.
