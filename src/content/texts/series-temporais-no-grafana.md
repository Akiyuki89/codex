> [!definicao]
>
> O painel **Time series** desenha um valor **ao longo do tempo**: o tempo corre da esquerda para a direita, e a altura é o número. É o desenho para perguntas como “quando começou?” e “está subindo?”.

> [!analogia] A régua na parede da represa
>
> Uma foto da água não diz se ela sobe. As **marcas de cada dia**, lado a lado, dizem. E se alguém pintar a parede só dos 7,0 aos 7,2 metros, uma variação de um palmo **parece uma enchente**.

```animacao
regua-da-represa
```

## As opções que importam

À direita do editor há dezenas. Estas mudam a leitura:

| Opção | Onde | Quando usar |
| --- | --- | --- |
| **Style**: Lines, Bars, Points | Graph styles | barras para contagens por período |
| **Fill opacity** | Graph styles | entre 10 e 20, dá corpo a uma linha sozinha |
| **Stack series** | Graph styles | partes de um total |
| **Connect null values** | Graph styles | deixe em *Never* |
| **Min**, **Max** | Standard options | fixar o eixo |
| **Tooltip mode**: All | Tooltip | ver todas as séries no mesmo instante |

## O eixo que mente

O Grafana escolhe a escala sozinho, para a linha ocupar a tela. Se a memória vai de 71% a 73%, ele desenha do 71 ao 73, e uma variação sem importância vira um penhasco.

- Para **porcentagens**: `Min` 0 e `Max` 1 (ou 100). Sempre.
- Para **quantidades e taxas**: `Min` 0.
- Para **temperatura** ou algo que nunca chega a zero: deixe automático, ou use **Soft min**.

O **Soft min** é um meio-termo: “comece em zero, a não ser que os dados peçam menos”.

## Um pico que esconde o resto

A porcentagem de falhas nos pedidos da loja 1, na sexta à tarde, a cada meia hora:

```text saída
0  33.33  0  8.33  3.13  1.89  1.8  15.13
```

Um valor de 33% perto das 17h30 domina o desenho, e o problema real das 20h, de 15%, parece menor do que ele. Quantos pedidos houve em cada momento?

```text saída
17h às 17h30: 28 pedidos
20h às 20h30: 783 pedidos
```

O pico grande eram **poucos pedidos**, com um ou dois erros. Um percentual sem o volume ao lado engana. Ponha os dois quadros **um em cima do outro**, com o mesmo período.

## Empilhar

Com **Stack series** em *Normal*, cada série começa onde a de baixo termina, e o topo é o **total**.

- **Serve**: acessos por loja, memória por serviço. A soma existe.
- **Não serve**: demora por rota, porcentagem de CPU de máquinas diferentes. Somar 200 ms com 300 ms não é nada.

E há um preço: só a série **de baixo** é fácil de ler. As outras sobem e descem junto com o chão delas. O modo *100%* mostra a **divisão** e esconde o tamanho.

## Buracos

Quando falta dado, a linha se interrompe. É tentador ligar **Connect null values**, para ficar bonito. Resista: o buraco diz que **naquele momento ninguém estava medindo**. Uma reta ligando os dois lados inventa um passado calmo.

## Muitas linhas

Com trinta séries, ninguém distingue as cores. Escolha uma saída:

1. **Agregue**: `sum by (loja)` no lugar de trinta contêineres.
2. **Mostre os extremos**: o `max` e a mediana.
3. **Repita o painel**, um para cada loja, todos com o mesmo eixo.

## Duas medidas no mesmo quadro

Dá para pôr pedidos no eixo da esquerda e erros no da direita, com um *override* de **Axis placement**. Use pouco. As linhas se cruzam em lugares que só dependem da escala, e o olho vê relação onde não há. Dois quadros empilhados dizem o mesmo sem confundir.

> [!nao] Escolher curva suave
>
> *Line interpolation: Smooth* arredonda a linha e passa por valores que **nunca existiram**. Em métrica, deixe reta.

> [!atencao] Pontos demais, picos de menos
>
> Olhando um mês, cada ponto do desenho resume horas. Para não perder picos, use `max_over_time(...[$__interval])` na consulta.
