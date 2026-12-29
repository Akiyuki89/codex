> [!definicao]
>
> O **nome** de uma métrica é o que as pessoas vão digitar às 3h da manhã. A convenção do Prometheus é `prefixo_o_que_mede_unidade_total`, em inglês ou português, mas sempre com **letras minúsculas** e a **unidade** no fim.

> [!analogia] O rótulo do remédio
>
> “Comprimido branco” não ajuda ninguém. O bom rótulo traz **nome, dose e unidade**: dipirona, 500, miligramas. Se um frasco usar gramas e outro miligramas sem avisar, alguém vai errar feio. Com métricas, o erro é um gráfico mil vezes maior.

```animacao
rotulo-do-remedio
```

## As partes

```text
pizzaria_forno_temperature_celsius
└──┬───┘ └───────┬───────┘ └──┬──┘
 de quem      o que mede    unidade
```

```text
http_request_duration_seconds
http_requests_total
```

As que começam por `http_` não têm dono, e isso é de propósito: são iguais em todos os serviços. O `job` já diz de quem é.

## Sufixos

| Sufixo | Quando | Exemplo |
| --- | --- | --- |
| `_total` | contador | `pedidos_total` |
| `_seconds` | tempo | `espera_seconds` |
| `_bytes` | tamanho | `resposta_bytes` |
| `_ratio` | parte de um todo, de 0 a 1 | `cache_hit_ratio` |
| `_timestamp_seconds` | um momento | `backup_ultimo_sucesso_timestamp_seconds` |
| `_info` | sempre 1, com dados nos rótulos | `app_info` |

Contador com unidade leva os dois: `enviados_bytes_total`.

## Por que segundos, e não milissegundos

Porque alguém vai dividir uma métrica pela outra. Se uma equipe usa milissegundos e a outra segundos, a conta sai errada por mil, sem nenhum aviso.

Com uma regra única, **ninguém precisa lembrar**. O número é quebrado, então 0,003 segundo cabe sem problema. E o Grafana mostra “3 ms” sozinho quando você diz que a unidade é segundos.

O mesmo vale para: bytes, e não megabytes. Celsius. Parte de 0 a 1, e não porcentagem.

## O teste da soma

Está em dúvida se algo é **outra métrica** ou **outro rótulo**? Some tudo na cabeça.

```text
forno{medida="temperatura"} 344
forno{medida="potencia"}    7500
```

`sum(forno)` dá 7844. De quê? De nada. São **duas métricas**.

```text
pedidos_total{canal="site"}     1027
pedidos_total{canal="telefone"}   88
```

`sum(pedidos_total)` dá 1115 pedidos. Faz sentido. É **uma métrica** com rótulo.

## O conferidor aponta

```text antes.prom
# TYPE pedidosSite counter
pedidosSite 1027
# HELP espera_ms Tempo de espera.
# TYPE espera_ms gauge
espera_ms 840
# HELP forno_gauge_celsius Temperatura.
# TYPE forno_gauge_celsius gauge
forno_gauge_celsius 344
```

```bash
promtool check metrics < antes.prom
```

```text saída
espera_ms metric names should not contain abbreviated units
forno_gauge_celsius metric name should not include type 'gauge'
pedidosSite counter metrics should have "_total" suffix
pedidosSite metric names should be written in 'snake_case' not 'camelCase'
pedidosSite no help text
```

Arrumado:

```text depois.prom
# HELP pizzaria_pedidos_total Pedidos recebidos.
# TYPE pizzaria_pedidos_total counter
pizzaria_pedidos_total{canal="site"} 1027
# HELP pizzaria_espera_seconds Tempo de espera do último pedido.
# TYPE pizzaria_espera_seconds gauge
pizzaria_espera_seconds 0.84
# HELP pizzaria_forno_celsius Temperatura do forno.
# TYPE pizzaria_forno_celsius gauge
pizzaria_forno_celsius 344
```

```bash
promtool check metrics < depois.prom && echo "nada a reclamar"
```

```text saída
nada a reclamar
```

O tipo não entra no nome. Quem diz que é um `gauge` é a linha `# TYPE`.

## O texto do HELP

É lido por quem não escreveu o código. Diga **quando** o número muda:

- Ruim: “Pedidos.”
- Bom: “Pedidos aceitos, contados depois da confirmação do pagamento.”

## Português ou inglês?

Escolha um e siga. As métricas prontas vêm em inglês, então muitas equipes usam inglês em tudo. Os nomes do **negócio** em português, como `pizzaria_pedidos_total`, funcionam bem se a casa inteira fala assim. Só evite misturar os dois na mesma palavra.

> [!nao] Pôr o valor de um rótulo no nome
>
> `pedidos_calabresa_total` obriga a criar uma métrica nova a cada sabor. O sabor é um rótulo.

> [!atencao] Renomear custa caro
>
> Painéis, alertas e consultas salvas citam o nome. Se for inevitável, emita **os dois** por algumas semanas, mude tudo e só então remova o antigo.
