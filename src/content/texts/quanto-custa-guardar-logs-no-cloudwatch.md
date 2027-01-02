> [!definicao]
>
> O CloudWatch Logs cobra em três momentos: quando a linha **chega**, enquanto ela fica **guardada** e quando alguém **lê** com uma consulta. Quase todo mundo olha para o segundo. O dinheiro está no primeiro.

> [!analogia] O celular cheio de fotos
>
> O celular avisa que acabou o espaço, e você apaga fotos velhas. Mas no grupo da família chegam duzentas por dia, com três cópias de cada uma. Apagar as antigas alivia uma semana. O que resolve é **parar de baixar tudo sozinho**. Nos logs é igual: a faxina ajuda, e a torneira é que manda.

```animacao
celular-cheio-aws
```

## A conta de uma loja média

A API da quitanda escreve 200 GB por mês:

```text um mês, com um ano de logs guardados
receber                     200 GB  US$    180,00
guardar um ano, comprimido  360 GB  US$     14,69
-------------------------------------------------
Total do mês                        US$    194,69
```

O CloudWatch comprime antes de guardar, e a própria AWS usa 0,15 como proporção nos exemplos de preço. Por isso um ano inteiro pesa tão pouco ao lado de **um** mês de chegada.

Preços de São Paulo em 1º de janeiro de 2027. Os 5 primeiros gigabytes são grátis.

## Onde está o volume

Antes de cortar, descubra quem escreve. Na ordem:

```bash
aws logs describe-log-groups \
  --query 'reverse(sort_by(logGroups, &storedBytes))[:10].[logGroupName,storedBytes,retentionInDays]' \
  --output table
```

O tamanho guardado engana quando um grupo antigo está parado. Para ver o que **chega**, olhe a métrica `IncomingBytes` do namespace `AWS/Logs`, por grupo, no último mês.

Os culpados de sempre:

- nível `DEBUG` ligado em produção;
- uma linha "recebi o pedido", uma "processando" e uma "terminei", para cada pedido;
- o teste de saúde do balanceador, registrado a cada dez segundos por cópia;
- o corpo inteiro do pedido e da resposta;
- logs de rede da VPC ligados para tudo.

## Corte 1: escrever menos

```py niveis.py
import json
linhas = [("debug", "consulta SQL montada", 900), ("info", "pedido recebido", 220), ("info", "pagamento enviado", 260),
          ("info", "pedido concluído", 340), ("info", "GET /saude 200", 180)]
def gb_mes(filtro, pedidos=3_000_000):
    return sum(b for n, m, b in linhas if filtro(n, m)) * pedidos / 1e9

opcoes = {"tudo": lambda n, m: True,
          "sem debug": lambda n, m: n != "debug",
          "uma linha por pedido": lambda n, m: m == "pedido concluído"}
for nome, f in opcoes.items():
    g = gb_mes(f); print(f"{nome:<22}{g:>6.1f} GB   US$ {g * 0.90:.2f}")
```

```text três milhões de pedidos por mês, com tamanhos supostos
tudo                     5.7 GB   US$ 5.13
sem debug                3.0 GB   US$ 2.70
uma linha por pedido     1.0 GB   US$ 0.92
```

A última opção tem nome: **linha canônica**. Uma linha só, no fim do pedido, com tudo o que importa: rota, cliente, tempo, resultado, erro. Ela é mais barata e também mais útil, porque ninguém precisa juntar quatro linhas para entender um pedido.

## Corte 2: o prazo

```bash prazo.sh
aws logs create-log-group --log-group-name /quitanda/api
aws logs describe-log-groups --query 'logGroups[].[logGroupName,retentionInDays]' --output text
aws logs put-retention-policy --log-group-name /quitanda/api --retention-in-days 30
aws logs describe-log-groups --query 'logGroups[].[logGroupName,retentionInDays]' --output text
```

```text antes e depois, no emulador
/quitanda/api	None
/quitanda/api	30
```

`None` quer dizer **para sempre**. Os valores aceitos são fixos: 1, 3, 5, 7, 14, 30, 60, 90 dias e por aí adiante, até dez anos. Um número fora da lista, como 45, é recusado pela AWS.

| Tipo de log | Um começo razoável |
|---|---|
| Ambiente de teste | 7 dias |
| API e funções em produção | 30 dias |
| Auditoria e segurança | o que a lei ou o contrato pedir, no S3 |

A função Lambda cria o próprio grupo se ele não existir, e cria sem prazo. Declare o grupo no Terraform **antes** da função.

## Corte 3: a classe Essentials

Chamava-se *Infrequent Access* até 2026. Os dois nomes são aceitos ao criar.

| | Standard | Essentials |
|---|---|---|
| Receber, por GB | US$ 0,90 | US$ 0,45 |
| Guardar e consultar | igual | igual |
| Logs Insights | completo | quase todos os comandos |
| Ver ao vivo, `tail`, `filter-log-events` | sim | **não** |
| Filtro que vira métrica, formato EMF | sim | **não** |
| Mandar para Lambda ou Firehose | sim | **não** |

A classe é escolhida na criação e **não muda depois**. Ela serve para o que você guarda por garantia e quase nunca abre.

## Corte 4: direto para o S3

Muitos serviços (balanceador, CloudFront, rede da VPC, WAF) sabem entregar no S3 sem passar pelo CloudWatch. Guardar no S3 é barato, e a pergunta é feita com o [Athena](/conceitos/particoes-parquet-e-custo-no-athena). Atenção: a entrega de logs desses serviços **também é cobrada** em vários casos. Confira a linha do serviço antes de mudar.

```ramos
Para onde vai este log?
Vou precisar dele no meio de um problema -> CloudWatch Standard, 30 dias
Guardo por garantia e abro uma vez por ano -> CloudWatch Essentials
É obrigação legal, por anos -> S3, com ciclo de vida para classes frias
Ninguém soube dizer para que serve -> Não escreva
```

## Um alarme para a torneira

Um laço com erro pode escrever em uma noite o que se escreve em um ano. Crie um [alarme](/conceitos/alarmes-do-cloudwatch) em `IncomingBytes`, na conta inteira, com o dobro do dia normal. É o aviso de custo mais rápido que existe: chega em minutos, e o da fatura leva horas.

> [!atencao] Cortar o log errado
>
> A economia fica bonita até o dia do incidente em que falta a linha que explicava tudo. Nunca corte **erros**. Nos sucessos, dá para guardar uma amostra, como 1 em cada 20, desde que a [métrica](/conceitos/metricas-proprias-e-formato-emf-no-cloudwatch) continue contando todos.
