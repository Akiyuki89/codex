> [!definicao]
>
> **Contar pelo contrário** é achar o que se quer tirando, do total, o que **não** se quer.

$$
\text{quero} = \text{total} - \text{não quero}
$$

> [!analogia] A sala de cinema
>
> Quantas pessoas entraram? Você pode contar cabeça por cabeça em uma sala cheia. Ou olhar as poltronas vazias: são 200 lugares e 7 vazios, então 193. Contar os buracos foi mais rápido que contar as pessoas.

```figura
titulo: A parte que sobra
plano: 0 8 0 5
altura: 240
eixos: nenhum
passo: O total: todas as senhas de 3 números, 1000.
retangulo verde: 0.5 0.5 7 4 | 1000 @ 4 2.5
passo: As sem nenhum 7 são fáceis: 9 × 9 × 9 = 729.
retangulo neutro: 0.5 0.5 7 4
retangulo ambar: 0.5 0.5 5.1 4 | sem 7: 729 @ 3 2.5
passo: O que sobra tem pelo menos um 7: 1000 − 729 = 271.
retangulo neutro: 0.5 0.5 5.1 4 | 729 @ 3 2.5
retangulo lilas: 5.6 0.5 1.9 4 | 271 @ 6.55 2.5
```

## Pelo menos um

**Quantas senhas de 3 números têm pelo menos um 7?**

Pelo caminho direto seriam três casos: um 7, dois 7, três 7. E em cada um, escolher as posições. Pelo contrário:

### 1. Total

$10^3 = 1000$

### 2. Nenhum 7

$9^3 = 729$

### 3. Tire

$1000 - 729 = 271$

## Achar o contrário certo

É aqui que se erra. O contrário precisa cobrir **tudo** o que ficou de fora.

| Quero | O contrário é |
| --- | --- |
| pelo menos um | nenhum |
| todos | falta ao menos um |
| no máximo 2 | 3 ou mais |
| juntos | separados |

> [!atencao] O contrário de “todos”
>
> Não é “nenhum”. Se nem **todos** foram à festa, pode ter ido quase todo mundo. Basta faltar um.

## Exemplo: dois que brigaram

**Ana, Bia e mais 3 amigos vão se sentar em 5 cadeiras em fila. Ana e Bia brigaram e não querem ficar lado a lado. Quantos jeitos?**

### 1. Total

$5! = 120$

### 2. As duas juntas

grude as duas em um bloco: $4! \cdot 2 = 48$

### 3. Separadas

$120 - 48 = 72$

O truque do bloco está explicado em [contagem com restrições](/conceitos/contagem-com-restricoes), e o $5!$, em [fatorial](/conceitos/fatorial).

> [!sim] Quando usar
>
> Conte quantos casos cada lado pede. “Pelo menos um” tem muitos casos, e “nenhum” tem um só. Vá pelo lado com menos casos.

## Treine

**1.** Uma moeda é lançada 5 vezes. Em quantas sequências sai pelo menos uma cara?

> [!resposta] Ver a resposta
>
> $2^5 - 1 = 31$. Só uma sequência não tem cara.

**2.** Quantos números de 1 a 100 **não** são múltiplos de 5?

> [!resposta] Ver a resposta
>
> $100 - 20 = 80$.

**3.** Qual é o contrário de “no mínimo 3 acertos”?

> [!resposta] Ver a resposta
>
> No máximo 2 acertos: 0, 1 ou 2.
