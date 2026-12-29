> [!definicao]
>
> O **formato de exposição** é o jeito combinado de escrever métricas em **texto puro**, para que o Prometheus entenda. Cada linha traz o nome, os rótulos e o valor. O **OpenMetrics** é a versão padronizada desse formato, com alguns recursos a mais.

> [!analogia] A etiqueta de preço do mercado
>
> Não importa quem fabricou o produto: a etiqueta traz sempre **nome, detalhe e preço**, no mesmo lugar. Por isso qualquer caixa do país lê qualquer produto. O `/metrics` é a etiqueta que todo programa pode colar em si mesmo.

```animacao
etiqueta-de-preco-do-mercado
```

## Escrevendo à mão

Não há mágica. Este arquivo é uma página de métricas completa:

```text loja.prom
# HELP pizzaria_pedidos_total Pedidos recebidos.
# TYPE pizzaria_pedidos_total counter
pizzaria_pedidos_total{canal="site"} 1027
pizzaria_pedidos_total{canal="telefone"} 88

# HELP pizzaria_forno_celsius Temperatura do forno.
# TYPE pizzaria_forno_celsius gauge
pizzaria_forno_celsius 342.5
```

- **`# HELP`** é a explicação para pessoas.
- **`# TYPE`** diz se é `counter`, `gauge`, `histogram` ou `summary`.
- Depois vêm as séries. Rótulos entre chaves, valores entre aspas, um espaço e o número.
- As linhas da mesma métrica ficam **juntas**.
- O número é sempre um valor quebrado. `1e+06` é um milhão, e `NaN` quer dizer “não é um número”.

Pode haver uma hora no fim da linha. Quase nunca se usa: o Prometheus anota a hora da visita.

## O conferidor

```bash
promtool check metrics < loja.prom && echo "tudo certo"
```

```text saída
tudo certo
```

Agora um arquivo com deslizes comuns:

```text ruim.prom
# TYPE pizzasVendidas counter
pizzasVendidas 12
# HELP tempo_entrega_minutes Tempo de entrega.
# TYPE tempo_entrega_minutes gauge
tempo_entrega_minutes 31
```

```bash
promtool check metrics < ruim.prom
```

```text saída
pizzasVendidas counter metrics should have "_total" suffix
pizzasVendidas metric names should be written in 'snake_case' not 'camelCase'
pizzasVendidas no help text
tempo_entrega_minutes use base unit "seconds" instead of "minutes"
```

Em ordem: contador deve terminar em `_total`, o nome não deve misturar maiúsculas, falta a explicação, e o tempo deve estar em **segundos**. São conselhos de estilo. O Prometheus leria esse arquivo mesmo assim.

## A pegadinha das versões 3

Servimos o arquivo bom com um servidor simples, daqueles de uma linha:

```bash
python3 -m http.server 8000
```

E o Prometheus reclama:

```text saída
received unsupported Content-Type "application/octet-stream" and no 
fallback_scrape_protocol specified for target
```

Toda resposta da web traz um cabeçalho, o `Content-Type`, que diz **que tipo de coisa** ela é. Até a versão 2, o Prometheus ignorava um valor estranho e tentava ler assim mesmo. Na 3, ele exige um tipo conhecido:

```text
Content-Type: text/plain; version=0.0.4
```

O certo é corrigir o programa. Se ele não é seu, há uma saída na configuração:

```yaml
scrape_configs:
  - job_name: pizzaria
    fallback_scrape_protocol: PrometheusText0.0.4
```

```text resposta
pizzaria_pedidos_total{canal="site", instance="localhost:8000", job="pizzaria"} => 1027
pizzaria_pedidos_total{canal="telefone", instance="localhost:8000", job="pizzaria"} => 88
pizzaria_forno_celsius{instance="localhost:8000", job="pizzaria"} => 342.5
```

## OpenMetrics

É a evolução do formato, quase igual. O que muda:

- O arquivo termina com uma linha **`# EOF`**, que prova que a página chegou inteira.
- Aceita `# UNIT`, a unidade da medida.
- Permite ***exemplars***: uma ligação do número para o trace de um pedido real.

O Prometheus pede o melhor formato que conhece, e o programa responde no que souber. As bibliotecas cuidam disso.

## Quando escrever à mão faz sentido

- Em um **script** que roda de vez em quando: grave o arquivo em uma pasta e deixe o Node Exporter mostrar. O nome do recurso é *textfile collector*.
- Em um aparelho pequeno, sem espaço para bibliotecas.
- Para **entender**, como agora.

Em um programa de verdade, use a biblioteca oficial. Ela cuida das aspas, dos caracteres especiais e das contas feitas ao mesmo tempo por vários clientes.

> [!nao] Repetir a mesma série na página
>
> Duas linhas com o mesmo nome e os mesmos rótulos deixam o Prometheus em dúvida. Ele fica com uma e descarta a outra, com um aviso no registro.

> [!atencao] A página de métricas conta segredos
>
> Rotas internas, versões, volume de vendas. Quem abre o `/metrics` vê tudo. Não o deixe acessível pela internet.
