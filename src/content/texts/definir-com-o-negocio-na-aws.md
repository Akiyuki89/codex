> [!definicao]
>
> Definir RTO e RPO é uma conversa de **negócio**, com apoio técnico. A pergunta não é "quanto tempo pode parar?", porque a resposta é sempre "nenhum". A pergunta útil é "**quanto vale** parar menos?".

> [!analogia] O seguro da carga
>
> A Jandira foi fazer seguro do caminhão. O corretor não perguntou "a senhora quer perder a carga?". Perguntou: quanto vale a carga, quantas viagens faz, quantas vezes já tombou. Com isso, mostrou três planos. Ela pagou o completo para o caminhão de **queijo** e o básico para o de **abóbora**.

```animacao
seguro-da-carga-aws
```

## As cinco perguntas

Faça para cada sistema, com a pessoa que responde por ele:

1. O que o cliente deixa de fazer se isto parar?
2. Quanto se perde em uma hora, no **pior** horário da semana?
3. Dá para trabalhar no papel enquanto isso? Por quanto tempo?
4. Se sumirem os últimos dez minutos de dados, alguém consegue refazer?
5. Há contrato, lei ou multa que fixe um número?

A terceira pergunta costuma salvar mais dinheiro que qualquer tecnologia. A entrega da quitanda funciona duas horas com a lista impressa às 6h.

## A conta

O prejuízo esperado por ano é `quedas por ano × horas parado × perda por hora`. Some o que a proteção custa e escolha o menor total.

```py decidir.py
#         estratégia        custo/mês  horas parado por queda
PLANOS = [("só backup",            40,   8.0),
          ("chama piloto",        420,   1.5),
          ("reserva morna",       750,   0.25),
          ("duas abertas",       1900,   0.02)]

def escolhe(nome, perda_hora, quedas_ano):
    linhas = []
    for plano, mes, horas in PLANOS:
        linhas.append((mes * 12 + quedas_ano * horas * perda_hora, plano, mes * 12, quedas_ano * horas * perda_hora))
    print(f"{nome}: perde US$ {perda_hora}/h, {quedas_ano} queda por ano")
    for total, plano, paga, perde in linhas:
        marca = "  <- menor total" if total == min(linhas)[0] else ""
        print(f"  {plano:14} paga {paga:6.0f} + perde {perde:6.0f} = {total:6.0f}{marca}")

escolhe("Relatório interno", 20, 1)
escolhe("Loja hoje", 900, 1)
escolhe("Loja no ano que vem", 9000, 1)
```

```text conta com valores de exemplo, em dólares por ano
Relatório interno: perde US$ 20/h, 1 queda por ano
  só backup      paga    480 + perde    160 =    640  <- menor total
  chama piloto   paga   5040 + perde     30 =   5070
  reserva morna  paga   9000 + perde      5 =   9005
  duas abertas   paga  22800 + perde      0 =  22800
Loja hoje: perde US$ 900/h, 1 queda por ano
  só backup      paga    480 + perde   7200 =   7680
  chama piloto   paga   5040 + perde   1350 =   6390  <- menor total
  reserva morna  paga   9000 + perde    225 =   9225
  duas abertas   paga  22800 + perde     18 =  22818
Loja no ano que vem: perde US$ 9000/h, 1 queda por ano
  só backup      paga    480 + perde  72000 =  72480
  chama piloto   paga   5040 + perde  13500 =  18540
  reserva morna  paga   9000 + perde   2250 =  11250  <- menor total
  duas abertas   paga  22800 + perde    180 =  22980
```

Os custos mensais aqui são de exemplo: os seus saem de [custo e tempo de cada estratégia](/conceitos/custo-e-tempo-de-cada-estrategia-na-aws). Repare que a escolha muda com o **faturamento**, e não com a tecnologia. Por isso a decisão tem data de validade.

O valor mais difícil é `quedas por ano`. Não há número oficial, e uma por ano já é pessimista. Conte só as que a proteção resolve: uma segunda região não conserta uma publicação ruim. Depois teste a conta com o dobro e com a metade. Se a resposta não muda, não gaste tempo afinando.

## Níveis em vez de exceções

Com trinta sistemas, ninguém discute trinta números. Crie três ou quatro níveis e encaixe cada um:

| Nível | RTO | RPO | Na quitanda |
|---|---|---|---|
| **Crítico** | 15 min | 5 s | pedidos e pagamento |
| **Importante** | 4 h | 15 min | entregas, atendimento |
| **Normal** | 24 h | 24 h | relatórios, site institucional |
| **Pode esperar** | 1 semana | 24 h | ambiente de teste |

Ponha o nível em uma [etiqueta](/conceitos/etiquetas-de-alocacao-na-aws) do recurso, como `recuperacao=critico`. Aí o [AWS Backup](/conceitos/aws-backup) escolhe a política sozinho, e um relatório acha o que ficou sem nível.

Cuidado com a corrente: um sistema crítico que **depende** de um normal é, na prática, normal. Se o pagamento usa o cadastro, o cadastro também é crítico.

## O papel assinado

```text decisao-recuperacao.md
Sistema: pedidos e pagamento            Nível: crítico
RTO: 15 min    RPO: 5 s (região), 5 min (dado estragado)
Perda estimada: US$ 9.000 por hora no pico de sexta
Custo aceito: até US$ 800 por mês
Sem tecnologia: 2 h com a lista impressa às 6h
Decidiu: Jandira        Data: 02/01/2027        Rever: 02/07/2027
Último ensaio: ainda não feito
```

A última linha é a mais honesta do documento. Deixe-a visível.

Para acompanhar, o **AWS Resilience Hub** compara a sua aplicação com os números que você definiu e lista o que falta. Ele cobra por aplicação avaliada, então comece pelos críticos.

> [!atencao] "Zero e zero, e pelo mesmo preço"
>
> Quando o pedido é impossível, não discuta a vontade. Traga a tabela com três preços e pergunte qual linha assinar. Em quase toda reunião, o "não pode parar nunca" vira "uma hora está bom" assim que a linha do zero aparece com o valor ao lado.
