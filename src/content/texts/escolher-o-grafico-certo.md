> [!definicao]
>
> Escolher o gráfico é casar o **desenho** com a **pergunta**. Os mesmos números podem virar linha, barra, tabela ou um número só. Cada um deles responde bem a uma pergunta e mal a todas as outras.

> [!analogia] A gaveta de talheres
>
> Garfo, faca e colher estão na mesma gaveta. Dá para tomar sopa com garfo, com paciência. Ninguém escolhe o talher pela beleza: escolhe **pelo que está no prato**.

```animacao
gaveta-de-talheres
```

## A tabela de decisão

| A pergunta | O painel |
| --- | --- |
| **Quando** mudou? Está subindo? | Time series |
| **Quanto** é agora? | Stat |
| **Quanto falta** para o limite? | Gauge |
| **Qual** é o maior, o pior? | Bar gauge |
| **Valores exatos** de várias medidas? | Table |
| **Como se espalham** os valores? | Heatmap, Histogram |
| **Em que situação** estava, e por quanto tempo? | State timeline |
| **O que aconteceu**, em palavras? | Logs |

Se a pergunta não está clara, nenhum painel resolve. Escreva-a como título e só então escolha.

## Os mesmos dados, quatro perguntas

O disco das duas lojas, em quatro formas.

**“Está piorando?”** Linha. As porcentagens livres, de hora em hora:

```text saída
loja-1:  15.6  15.2  13.8  12.4  11  9.5  8.2
loja-2:  54.2  53.9  53.4  53.1  52.7  52.3  51.9
```

**“Qual o pior, agora?”** Um número:

```text saída
8.2%
```

**“Qual loja?”** Barras na mesma escala:

```text saída
loja-1  ███░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░
loja-2  █████████████████████░░░░░░░░░░░░░░░░░░░
```

**“Quantos gigabytes, e de quantos?”** Tabela, com livre, total e porcentagem por loja.

Nenhuma é a “certa”. A Sol, no plantão, quer o número com cor. O Beto, no dia seguinte, quer a linha.

## O painel esquecido: State timeline

Serve para coisas que têm **estado**, e não quantidade: no ar ou fora, versão instalada, etapa do pedido. Desenha uma faixa colorida para cada item, e a cor muda quando o estado muda.

Com `up`, uma faixa por servidor, e as quedas aparecem como falhas no meio. Com a versão do programa, dá para ver a hora exata em que cada loja foi atualizada, e se os erros começaram junto.

O irmão dele, **Status history**, mostra quadradinhos em intervalos regulares. É bom para “o backup rodou em cada noite do mês?”.

## Linha ou barra no tempo?

- **Linha** para o que existe o tempo todo: temperatura, memória, taxa.
- **Barras** para o que é contado **por período**: pedidos por hora, vendas por dia. Uma linha ligando “terça” a “quarta” sugere que há um valor no meio.

## O que evitar

| Desenho | Por quê |
| --- | --- |
| Pizza com muitas fatias | ninguém compara ângulos |
| Dois eixos verticais | o cruzamento das linhas não quer dizer nada |
| Gauge sem limite conhecido | o ponteiro mente |
| Trinta linhas no mesmo quadro | vira ruído |
| Mapa-múndi com duas cidades | muito mapa, pouca informação |

## O teste dos cinco segundos

Mostre o painel a alguém por cinco segundos, tire da frente e pergunte: **“o que você viu?”**. Se a pessoa disser “um monte de linhas”, troque o desenho. Se disser “a loja 1 está sem disco”, está pronto.

Deixe o próprio Grafana ajudar: depois de rodar a consulta, a aba **Suggestions** mostra os seus dados em vários formatos. É rápido comparar.

> [!nao] Escolher pelo que impressiona
>
> Um painel cheio de ponteiros faz sucesso na reunião e é inútil às 3h da manhã. O bom gráfico passa despercebido, porque a pessoa só enxerga a resposta.

> [!atencao] Na dúvida, linha
>
> O Time series é o que menos engana. Comece com ele. Troque quando perceber que a pergunta não era sobre tempo.
