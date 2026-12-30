> [!definicao]
>
> **Contagem com restrições** é contar arrumações que obedecem a uma exigência. Quatro truques resolvem quase todas: **bloco**, **vãos**, **lugar preso** e **ordem fixa**.

> [!analogia] O cinema com os amigos
>
> O casal quer ficar junto: trate os dois como **uma pessoa larga**. Os dois que brigaram não querem se encostar: deixe todos se sentarem primeiro, e encaixe cada um dos brigados em um **vão** diferente. A vó só senta na ponta: sente a vó **antes** de todo mundo.

```figura
titulo: Bloco para juntar, vãos para separar
plano: 0 9 0 4
altura: 220
eixos: nenhum
passo: Juntos: A e B viram um bloco só. São 4 peças para arrumar.
retangulo ambar: 0.6 1.4 2.8 1.2 | A B @ 2 2
disco verde: 4.7 2 0.42
disco verde: 6.2 2 0.42
disco verde: 7.7 2 0.42
passo: Separados: arrume os outros 3. Sobram 4 vãos.
disco verde: 2.5 2 0.42
disco verde: 4.5 2 0.42
disco verde: 6.5 2 0.42
segmento lilas: 1.2 1.2 1.8 1.2
segmento lilas: 3.2 1.2 3.8 1.2
segmento lilas: 5.2 1.2 5.8 1.2
segmento lilas: 7.2 1.2 7.8 1.2
passo: Ponha A e B em vãos diferentes: nunca se encostam.
disco verde: 2.5 2 0.42
disco verde: 4.5 2 0.42
disco verde: 6.5 2 0.42
disco ambar: 3.5 2 0.42 | A
disco ambar: 7.5 2 0.42 | B
```

## 1. Juntos: o bloco

**A, B, C, D e E em fila, com A e B lado a lado.**

### 1. Peças

[AB], C, D, E: são 4

### 2. Arrume as peças

$4! = 24$

### 3. Por dentro do bloco

AB ou BA: $2! = 2$

### 4. Total

$48$

## 2. Separados: os vãos

**A mesma fila, com A e B sem se encostar.**

### 1. Arrume os outros

$3! = 6$

### 2. Vãos, contando as pontas

4

### 3. Lugar para A e para B

$4 \cdot 3 = 12$

### 4. Total

$6 \cdot 12 = 72$

Confere: $48 + 72 = 120 = 5!$ ✓

## 3. Lugar preso

**Quantos anagramas de CADERNO começam e terminam com vogal?** As vogais são A, E, O.

$$
\underline{3} \cdot \underline{5 \cdot 4 \cdot 3 \cdot 2 \cdot 1} \cdot \underline{2} = 720
$$

Primeiro as pontas (3 e 2 opções), depois o meio.

## 4. Ordem fixa

**Em quantos anagramas de CADERNO as vogais aparecem em ordem alfabética (A, E, O)?** Elas podem estar em qualquer lugar, desde que nessa ordem. Em cada arrumação, as 3 vogais poderiam estar em $3! = 6$ ordens, e só uma serve:

$$
\frac{7!}{3!} = 840
$$

> [!atencao] Três separados não é o contrário de três juntos
>
> Com três brigados, o contrário de “os três juntos” inclui dois juntos e um longe. Para **ninguém** encostar em ninguém, use os vãos: 5 vãos entre 4 pessoas, $5 \cdot 4 \cdot 3$.

## Treine

**1.** Quatro homens e 3 mulheres em fila, sem duas mulheres juntas.

> [!resposta] Ver a resposta
>
> $4! \cdot (5 \cdot 4 \cdot 3) = 24 \cdot 60 = 1440$.

**2.** Seis livros, 3 deles de uma coleção que fica junta.

> [!resposta] Ver a resposta
>
> $4! \cdot 3! = 144$.

**3.** Dez cadeiras em fila: de quantos jeitos escolher 3 sem duas vizinhas?

> [!resposta] Ver a resposta
>
> Sete vazias criam 8 vãos: $\binom{8}{3} = 56$.
