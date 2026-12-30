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

Agora procure de onde o 6 veio: $3 \times 2 \times 1$. Achou a regra no caso pequeno, use no grande.

> [!sim] Onde isso aparece
>
> Quantas senhas um atacante precisa tentar, quantas placas de carro cabem no país, quantos jogos tem um campeonato, qual a chance de ganhar na loteria. Toda [probabilidade](/conceitos/probabilidade) com casos iguais começa por duas contagens.

> [!atencao] O erro de todo mundo
>
> Contar a **mesma coisa duas vezes**. A dupla “Ana e Bia” e a dupla “Bia e Ana” são uma só. Sempre que achar um número, pergunte: será que contei alguém repetido?

## Treine

**1.** Uma lanchonete tem 4 pães e 6 recheios. Quantos sanduíches de um recheio?

> [!resposta] Ver a resposta
>
> $4 \times 6 = 24$.

**2.** Em “escolher 3 sabores para um copo de sorvete”, a ordem importa?

> [!resposta] Ver a resposta
>
> Não: o copo é o mesmo, seja qual for a ordem da colher.

**3.** Liste os jeitos de Ana, Bia e Caio ocuparem 1º e 2º lugar.

> [!resposta] Ver a resposta
>
> AB, AC, BA, BC, CA, CB: são 6.
