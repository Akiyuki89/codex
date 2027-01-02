> [!definicao]
>
> O **custo por transação** é a fatura dividida pela quantidade do que você vende: um pedido, uma corrida, uma consulta. "A AWS subiu para US$ 2.000" não é boa nem má notícia. "Cada pedido custa meio centavo" é.

> [!analogia] O custo de cada pastel
>
> A conta de óleo da Jandira dobrou, e o cunhado gritou. Ela fez outra conta: este mês vendeu o **triplo**. O óleo por pastel caiu de 30 para 20 centavos, e o pastel custa R$ 9. Ela comprou **mais** óleo. Quem olha o galão entra em pânico. Quem olha o pastel comemora.

```animacao
custo-de-cada-pastel-aws
```

## Um pedido, peça por peça

Siga um pedido da loja e anote tudo o que ele toca:

```text um milhão de pedidos
6 chamadas: ver, escolher, pagar   6.000.000 chamadas  US$      9,54
processamento                            180.000 GB-s  US$      2,40
chamadas da função                 6.000.000 chamadas  US$      1,20
14 leituras                       14.000.000 leituras  US$      2,62
5 escritas                         5.000.000 escritas  US$      4,69
fila de cobrança e de entrega      6.000.000 chamadas  US$      2,40
2 eventos                           2.000.000 eventos  US$      2,00
900 bytes de log por chamada                  5,40 GB  US$      4,86
--------------------------------------------------------------------
Total do mês                                           US$     29,71
```

Divida por um milhão: cerca de **US$ 0,00003** por pedido. A unidade diz que trinta e três mil pedidos custam um dólar.

Duas coisas saltam nessa lista. O log custa mais que o processador. E a porta de entrada é a maior linha.

## Fixo e variável

Esta loja também tem um banco ligado, um balanceador e um NAT. Eles custam o mesmo com um pedido ou com cem mil:

```py unidade.py
FIXO = 417.50              # banco Multi-AZ, balanceador, NAT, painéis: todo mês
VARIAVEL = 0.0021          # computação, gravação, log e saída, por pedido
MARGEM = 0.55              # o que sobra para a empresa em cada pedido, em US$

print(f"{'pedidos':>10}{'fatura':>10}{'por pedido':>12}{'parte da margem':>17}")
for n in (500, 2_000, 10_000, 50_000, 250_000, 1_000_000):
    total = FIXO + n * VARIAVEL
    print(f"{n:10,}".replace(",", ".") + f"{total:10.0f}{total / n:12.4f}{100 * total / n / MARGEM:16.1f}%")
print(f"\npara a nuvem custar no máximo 5% da margem: {FIXO / (.05 * MARGEM - VARIAVEL):,.0f} pedidos por mês".replace(",", "."))
```

```text uma loja de exemplo
   pedidos    fatura  por pedido  parte da margem
       500       419      0.8371           152.2%
     2.000       422      0.2108            38.3%
    10.000       438      0.0439             8.0%
    50.000       522      0.0104             1.9%
   250.000       942      0.0038             0.7%
 1.000.000      2518      0.0025             0.5%

para a nuvem custar no máximo 5% da margem: 16.437 pedidos por mês
```

Com 500 pedidos, a nuvem come mais do que a loja ganha. Com um milhão, some. Por isso sistema pequeno pede montagem **sem custo fixo**, e sistema grande pede atenção ao **variável**. São problemas diferentes, com remédios diferentes:

| O peso está em | Remédio |
|---|---|
| Fixo | serverless, banco que pausa, dividir o ambiente entre sistemas |
| Variável | consulta melhor, cache, menos log, menos tráfego, plano de uso |

## Escolher a unidade

- Alguém de **fora** da tecnologia entende? "Por pedido" sim, "por GB-segundo" não.
- Ela cresce junto com a **receita**?
- Dá para contar todo dia, sem discussão?

| Negócio | Unidade |
|---|---|
| Loja | pedido pago |
| Escola | aluno ativo no mês |
| Vídeo | hora assistida |
| Sistema para empresas | empresa cliente |
| Assistente com IA | conversa resolvida |

Conte pedido **pago**. Com "requisição", um robô malcriado melhora o seu indicador.

## Acompanhar todo dia

Publique o número de pedidos como métrica. Depois junte com a fatura, [em SQL](/conceitos/consultar-a-fatura-com-sql-na-aws):

```bash
aws cloudwatch put-metric-data --namespace Quitanda/Negocio \
  --metric-data MetricName=PedidosPagos,Value=4210,Unit=Count
aws cloudwatch list-metrics --namespace Quitanda/Negocio \
  --query 'Metrics[].MetricName' --output text
```

```text saída
PedidosPagos
```

Os quatro casos possíveis, e o que fazer:

| Fatura | Por pedido | Significa |
|---|---|---|
| sobe | cai | crescimento saudável |
| sobe | sobe | vazamento, ou uma função nova que custa caro |
| cai | sobe | **menos vendas**. O problema não é a nuvem |
| cai | cai | a otimização funcionou |

Na terceira linha, um painel só de fatura mostraria verde.

## Quando o número salta

O custo por pedido subiu 15% de novembro para dezembro na [fatura de exemplo](/conceitos/consultar-a-fatura-com-sql-na-aws). Foram dois vazamentos, e nenhum tinha relação com vender mais. É para isso que ele serve: separar **crescer** de **vazar**.

Coloque também um teto no desenho de cada função nova: "esta tela pode custar até US$ 0,001 por uso". Com [IA generativa](/conceitos/custos-por-token-no-bedrock) isso é obrigatório, porque uma conversa pode custar mais que mil pedidos.

> [!atencao] A média que esconde o caro
>
> O pedido médio custa US$ 0,002. Um relatório de um único cliente, rodado a cada minuto, custa US$ 40 por dia e some na média. Olhe também o **mais caro**: a tela, o cliente ou a tarefa no topo da lista. É comum um item responder por metade do custo variável.
