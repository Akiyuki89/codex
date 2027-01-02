> [!definicao]
>
> **Cota** (*quota*) é o **teto** do que a sua conta pode usar de um serviço: quantas máquinas, quantas funções ao mesmo tempo, quantos pedidos por segundo. Ela vale **por conta e por região**.

> [!analogia] O limite de caixas da câmara fria
>
> O dono do galpão deixa a Jandira guardar **200 caixas** na câmara fria. É para caber todo mundo e para ela não levar um susto na conta se alguém encher tudo por engano. Precisa de 500? Ela pede com antecedência. Agora, a **altura da porta** não muda, não importa quanto ela peça.

```animacao
camara-fria-aws
```

## Para que existem

1. **Proteger você**: um laço infinito que cria máquinas para em 5, e não em 5 mil.
2. **Proteger os outros**: um cliente não toma a capacidade de todos.
3. **Proteger a AWS**: ela planeja os datacenters com base nisso.

## Duas famílias

| | Ajustável | Fixa |
|---|---|---|
| Muda com pedido? | sim | não |
| Exemplo | 1.000 execuções simultâneas de Lambda por região | 6 MB por chamada síncrona de Lambda |
| Outro exemplo | 5 VPCs por região | 400 KB por item do DynamoDB |
| O que fazer | pedir antes de precisar | **mudar o desenho** |

A segunda coluna é a que importa na hora de projetar. Se a nota fiscal tem 12 MB, ela não passa pela Lambda: vai direto para o S3 com um [link temporário](/conceitos/links-temporarios-presigned-urls-no-s3). Nenhum suporte muda isso.

## Consultar

```bash
aws service-quotas get-service-quota --service-code lambda --quota-code L-B99A9384 \
  --query 'Quota.[QuotaName, Value, Adjustable]' --output text
```

Na sua conta, a resposta traz o nome *Concurrent executions*, o valor e `True`, de "pode subir". Este exemplo é para rodar na AWS. No console, procure **Service Quotas**, escolha o serviço e veja o uso ao lado do teto.

## Conta nova começa menor

A documentação do Lambda avisa: contas novas têm concorrência e memória reduzidas, e a AWS sobe os valores sozinha conforme o uso. O mesmo vale para vCPUs do EC2. Descobrir isso no dia do lançamento é a pior hora.

## Avisar antes do teto

Muitos serviços publicam o uso da cota no CloudWatch. Um [alarme](/conceitos/alarmes-do-cloudwatch) em 80% dá tempo de pedir aumento:

**O caminho de uma cota vigiada**

```fluxo
Uso cresce | campanha de Natal
Alarme em 80% | chega no canal do time
Pedido de aumento | horas ou dias
Novo teto | antes do pico
```

Liste as cinco cotas que o seu sistema mais usa e anote o valor de cada uma na documentação do projeto. É um trabalho de meia hora que evita uma madrugada.

## Como o erro aparece

| Mensagem | Quer dizer |
|---|---|
| `LimitExceededException` | você já tem o máximo de recursos deste tipo |
| `VcpuLimitExceeded` | faltam vCPUs na cota do EC2 |
| `TooManyRequestsException` | pedidos demais ao mesmo tempo |
| `ThrottlingException` | pedidos rápidos demais: [espere e repita](/conceitos/throttling-e-limite-estourado-na-aws) |

> [!atencao] O plano B na região vazia
>
> A empresa prepara uma segunda região para emergências e esquece que **cada região tem as suas cotas**. No dia do desastre, a região nova aceita 5 máquinas, e são necessárias 80. Peça os aumentos nas duas, e confira no [ensaio](/conceitos/dia-de-simulacao-ensaiar-o-desastre-na-aws).
