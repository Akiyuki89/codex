> [!definicao]
>
> **Análise combinatória** é a parte da matemática que conta **de quantos jeitos** algo pode ser feito, sem listar os jeitos um a um.

> [!analogia] O sorveteiro cansado
>
> São 5 sabores e 3 coberturas. Alguém pergunta: “quantos sorvetes diferentes você vende?”. Ele pode montar os 15 na bancada e contar. Ou pode pensar: cada sabor aceita 3 coberturas, então são $5 \times 3$. A combinatória é a segunda resposta. O sorvete não derrete.

```figura
titulo: Contar sem montar tudo
plano: -0.6 5.6 -0.8 3.9
altura: 260
eixos: nenhum
passo: Cinco sabores, um em cada coluna.
disco verde: 0.5 0.3 0.25
disco verde: 1.5 0.3 0.25
disco verde: 2.5 0.3 0.25
disco verde: 3.5 0.3 0.25
disco verde: 4.5 0.3 0.25
texto neutro: 2.5 -0.4 | 5 sabores
passo: Para cada sabor, três coberturas.
disco verde: 0.5 0.3 0.25
disco verde: 1.5 0.3 0.25
disco verde: 2.5 0.3 0.25
disco verde: 3.5 0.3 0.25
disco verde: 4.5 0.3 0.25
disco lilas: 0.5 1.4 0.25
disco lilas: 0.5 2.3 0.25
disco lilas: 0.5 3.2 0.25
texto neutro: 2.5 -0.4 | 5 sabores
passo: O retângulo cheio: 5 × 3 = 15 sorvetes.
disco lilas: 0.5 1.4 0.25
disco lilas: 0.5 2.3 0.25
disco lilas: 0.5 3.2 0.25
disco lilas: 1.5 1.4 0.25
disco lilas: 1.5 2.3 0.25
disco lilas: 1.5 3.2 0.25
disco lilas: 2.5 1.4 0.25
disco lilas: 2.5 2.3 0.25
disco lilas: 2.5 3.2 0.25
disco lilas: 3.5 1.4 0.25
disco lilas: 3.5 2.3 0.25
disco lilas: 3.5 3.2 0.25
disco lilas: 4.5 1.4 0.25
disco lilas: 4.5 2.3 0.25
disco lilas: 4.5 3.2 0.25
texto ambar: 2.5 0.4 | 5 × 3 = 15
```

## Por que não basta listar

| Situação | Quantos jeitos |
| --- | --- |
| Lados de um dado | $6$ |
| Senha de 4 números | $10\,000$ |
| Fila de 10 pessoas | $3\,628\,800$ |
| Jogo da Mega-Sena | $50\,063\,860$ |

Listar um jogo da Mega-Sena por segundo, sem dormir, levaria mais de um ano e meio. A fórmula leva uma linha.

```conta
De onde sai “mais de um ano e meio”
60 \cdot 60 \cdot 24 = 86\,400 | segundos em um dia: 60 por minuto, 60 minutos por hora, 24 horas
50\,063\,860 \div 86\,400 \approx 579 | jogos divididos por jogos por dia: dá o número de dias
579 \div 365 \approx 1,59 | dias divididos pelos dias do ano: um ano e sete meses
```

## As duas perguntas

Quase todo problema se resolve com duas perguntas, nesta ordem:

1. **A ordem importa?** Ana e Bia como presidente e vice é diferente de Bia e Ana. Já em uma dupla de trabalho, tanto faz.
2. **Pode repetir?** Em uma senha, sim: 7777. Em um pódio, não: ninguém ganha ouro e prata.

| | Sem repetir | Pode repetir |
| --- | --- | --- |
| **Ordem importa** | [arranjo](/conceitos/arranjo) | [contagem](/conceitos/principio-da-contagem) |
| **Não importa** | [combinação](/conceitos/combinacao) | [com repetição](/conceitos/combinacao-com-repeticao) |

Não decore ainda. Cada quadradinho dessa tabela tem o seu tópico, com calma.

## O melhor hábito: comece pequeno

Não sabe por onde começar? Troque os números por outros minúsculos e **liste**. Com 3 pessoas na fila:

ABC, ACB, BAC, BCA, CAB, CBA: são 6.

Agora procure de onde o 6 veio. Olhe a lista: duas filas começam com A, duas com B e duas com C.

```conta
A regra escondida na lista de 6
\verde{3} | quem pode ser o primeiro: A, B ou C
\verde{3} \cdot \lilas{2} = 6 | para cada primeiro, sobram 2 pessoas para o segundo lugar
\verde{3} \cdot \lilas{2} \cdot \ambar{1} = 6 | o terceiro lugar fica com quem sobrou: 1 opção
```

Achou a regra no caso pequeno, use no grande. Com 10 pessoas, o primeiro lugar tem 10 opções, o segundo tem 9, e assim até 1:

```conta
A mesma regra com 10 pessoas
10 \cdot 9 \cdot 8 = 720 | os três primeiros lugares
720 \cdot 7 \cdot 6 \cdot 5 = 151\,200 | mais três lugares: cada um com uma opção a menos
151\,200 \cdot 4 \cdot 3 \cdot 2 \cdot 1 = 3\,628\,800 | os quatro últimos; é o número da tabela lá de cima
```

> [!sim] Onde isso aparece
>
> Quantas senhas um atacante precisa tentar, quantas placas de carro cabem no país, quantos jogos tem um campeonato, qual a chance de ganhar na loteria. Toda [probabilidade](/conceitos/probabilidade) com casos iguais começa por duas contagens.

> [!atencao] O erro de todo mundo
>
> Contar a **mesma coisa duas vezes**. A dupla “Ana e Bia” e a dupla “Bia e Ana” são uma só. Sempre que achar um número, pergunte: será que contei alguém repetido?

```conta
Consertar uma contagem dobrada: duplas entre 4 pessoas
4 \cdot 3 = 12 | 4 opções para a primeira pessoa e 3 para a segunda
AB = BA,\quad AC = CA,\ \ldots | cada dupla apareceu duas vezes na conta
12 \div 2 = 6 | divida por 2 para contar cada dupla uma vez
AB,\ AC,\ AD,\ BC,\ BD,\ CD | a lista confirma: são 6
```

## Treine

**1.** Uma lanchonete tem 4 pães e 6 recheios. Quantos sanduíches de um recheio?

> [!resposta] Ver a resposta
>
> Para **cada** pão há 6 recheios possíveis.
>
> $$
> 6 + 6 + 6 + 6 = 4 \times 6 = 24
> $$
>
> São **24** sanduíches.

**2.** Em “escolher 3 sabores para um copo de sorvete”, a ordem importa?

> [!resposta] Ver a resposta
>
> Não: o copo é o mesmo, seja qual for a ordem da colher.

**3.** Liste os jeitos de Ana, Bia e Caio ocuparem 1º e 2º lugar.

> [!resposta] Ver a resposta
>
> Com Ana em 1º: AB, AC. Com Bia em 1º: BA, BC. Com Caio em 1º: CA, CB.
>
> $$
> 3 \cdot 2 = 6
> $$
>
> São 3 opções para o 1º lugar e, para cada uma, 2 para o 2º: **6** jeitos.
