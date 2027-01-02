> [!definicao]
>
> Uma variável é **qualitativa** quando diz uma categoria e **quantitativa** quando diz uma quantidade. As qualitativas são **nominais** ou **ordinais**. As quantitativas são **discretas** ou **contínuas**.

> [!analogia] A ficha da academia
>
> Nome do plano: ouro, prata ou bronze (tem ordem). Bairro: sem ordem. Número de treinos no mês: conta nos dedos. Peso: vai na balança. Na mesma ficha, quatro tipos. Tirar a “média dos bairros” não faz sentido, e tirar a média do peso, sim.

```figura
titulo: A árvore dos tipos
plano: 0 12 0 8.4
altura: 300
eixos: nenhum
retangulo neutro: 4.2 6.9 3.6 1.2 | variável @ 6 7.5
seta lilas: 4.9 6.8 3.2 5.6
seta verde: 7.1 6.8 8.8 5.6
retangulo lilas: 1 4.2 4.2 1.2 | qualitativa @ 3.1 4.8
retangulo verde: 6.8 4.2 4.2 1.2 | quantitativa @ 8.9 4.8
seta lilas: 2.4 4.1 1.7 2.8
seta lilas: 3.8 4.1 4.5 2.8
seta verde: 8.2 4.1 7.5 2.8
seta verde: 9.6 4.1 10.3 2.8
texto lilas: 1.6 2.2 | nominal
texto lilas: 4.5 2.2 | ordinal
texto verde: 7.5 2.2 | discreta
texto verde: 10.4 2.2 | contínua
texto neutro: 1.6 1.1 | bairro
texto neutro: 4.5 1.1 | plano
texto neutro: 7.5 1.1 | treinos
texto neutro: 10.4 1.1 | peso
```

## O teste de duas perguntas

### 1. A diferença entre dois valores faz sentido?

$80 - 70$ kg faz; “ouro menos prata” não: se não faz, é **qualitativa**

### 2. Qualitativa: dá para pôr em ordem?

sim, **ordinal**; não, **nominal**

### 3. Quantitativa: existe valor no meio?

entre 70 e 71 kg, sim, **contínua**; entre 3 e 4 treinos, não, **discreta**

## Que contas pode

| Tipo | Centro | Espalhamento |
| --- | --- | --- |
| nominal | [moda](/conceitos/moda-estatistica) | nenhum |
| ordinal | [mediana](/conceitos/mediana) | [quartis](/conceitos/quartis-e-percentis) |
| quantitativa | [média](/conceitos/media-aritmetica) | [desvio](/conceitos/desvio-padrao) |

Cada linha também pode usar o que está acima dela.

> [!atencao] Número que não é número
>
> CEP, CPF, telefone e número da camisa são **nomes** escritos com algarismos. A “média dos CEPs” não é lugar nenhum.

## As ordinais dão trabalho

“Ruim, regular, bom, ótimo” costuma virar 1, 2, 3, 4, e sai uma média de 3,2. Isso supõe que a distância de ruim a regular é **igual** à de bom a ótimo. Ninguém garante. A saída segura é mostrar as porcentagens e a mediana.

```conta
A média muda com os números que você escolheu
A: \text{ruim e ótimo} \qquad B: \text{regular e bom} | duas lojas, duas opiniões em cada uma
A = \frac{1 + 4}{2} = 2,5 \qquad B = \frac{2 + 3}{2} = 2,5 | códigos 1, 2, 3, 4: empate
A = \frac{1 + 10}{2} = 5,5 \qquad B = \frac{2 + 3}{2} = 2,5 | códigos 1, 2, 3, 10: a ordem é a mesma, e agora A ganha
```

## O zero de verdade

Entre as quantitativas, mais uma divisão:

- **Zero verdadeiro** (peso, preço, tempo): zero é nada, e “o dobro” faz sentido.
- **Zero combinado** (temperatura em °C, ano): 20 °C não é “o dobro” de 10 °C. Em Fahrenheit, são 68 e 50.

```conta
O “dobro” some quando a escala muda
F = 1,8 \cdot C + 32 | de Celsius para Fahrenheit
1,8 \cdot 20 + 32 = 36 + 32 = 68 | o dia de 20 °C
1,8 \cdot 10 + 32 = 18 + 32 = 50 | o dia de 10 °C
\frac{20}{10} = 2 \qquad \frac{68}{50} = 1,36 | mesmo par de dias, duas razões: “dobro” não quer dizer nada aqui
20 \text{ kg} = 20\,000 \text{ g}, \quad \frac{20\,000}{10\,000} = 2 | no peso, a razão não muda: o zero é de verdade
```

## Treine

Classifique.

**1.** Escolaridade.

> [!resposta] Ver a resposta
>
> “Médio menos fundamental” não é uma conta: é qualitativa. Mas há ordem.
>
> **Qualitativa ordinal.**

**2.** Número de filhos.

> [!resposta] Ver a resposta
>
> $3 - 1 = 2$ filhos faz sentido: é quantitativa. Entre 1 e 2 não há valor no meio.
>
> **Quantitativa discreta.**

**3.** Tipo sanguíneo.

> [!resposta] Ver a resposta
>
> Não dá para subtrair “A” de “O”, e nenhum vem antes do outro.
>
> **Qualitativa nominal.**
