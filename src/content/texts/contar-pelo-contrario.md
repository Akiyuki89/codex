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

## De onde vem a subtração

Todo caso está em um de dois lugares: serve ou não serve. Nenhum está nos dois.

```conta
A conta do que sobra
\text{total} = \verde{\text{quero}} + \erro{\text{não quero}} | cada caso cai em um lado, e em um lado apenas
\text{total} - \erro{\text{não quero}} = \verde{\text{quero}} | tire o lado indesejado dos dois membros
200 - \erro{7} = \verde{193} | no cinema: 200 lugares, 7 vazios, 193 pessoas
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

E o caminho direto? Ele chega ao mesmo número, com mais trabalho:

```conta
Conferir pelos três casos
3 \cdot 9 \cdot 9 = 243 | exatamente um 7: 3 posições para ele, 9 opções em cada outra casa
3 \cdot 9 = 27 | dois 7: 3 posições para o que **não** é 7, com 9 opções
1 | três 7: a senha 777
243 + 27 + 1 = 271 | os casos não se misturam: some
```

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

```conta
As contas abertas
5! = 5 \cdot 4 \cdot 3 \cdot 2 \cdot 1 = 120 | todas as filas de 5 pessoas
4! = 4 \cdot 3 \cdot 2 \cdot 1 = 24 | com as duas grudadas, são 4 blocos em fila
24 \cdot 2 = 48 | dentro do bloco, Ana-Bia ou Bia-Ana
120 - 48 = 72 | total menos as filas em que estão juntas
```

O truque do bloco está explicado em [contagem com restrições](/conceitos/contagem-com-restricoes), e o $5!$, em [fatorial](/conceitos/fatorial).

> [!sim] Quando usar
>
> Conte quantos casos cada lado pede. “Pelo menos um” tem muitos casos, e “nenhum” tem um só. Vá pelo lado com menos casos.

## Treine

**1.** Uma moeda é lançada 5 vezes. Em quantas sequências sai pelo menos uma cara?

> [!resposta] Ver a resposta
>
> Total: 2 opções em cada um dos 5 lançamentos, $2^5 = 32$.
>
> O contrário de “pelo menos uma cara” é “nenhuma cara”: só a sequência KKKKK, que é **1**.
>
> $$
> 32 - 1 = 31
> $$

**2.** Quantos números de 1 a 100 **não** são múltiplos de 5?

> [!resposta] Ver a resposta
>
> Os múltiplos de 5 vão de $5 \cdot 1$ até $5 \cdot 20 = 100$: são $100 \div 5 = 20$.
>
> $$
> 100 - 20 = 80
> $$

**3.** Qual é o contrário de “no mínimo 3 acertos”?

> [!resposta] Ver a resposta
>
> “No mínimo 3” quer dizer 3, 4, 5 e assim por diante.
>
> O que ficou de fora: 0, 1 e 2.
>
> Então o contrário é **no máximo 2 acertos**.
