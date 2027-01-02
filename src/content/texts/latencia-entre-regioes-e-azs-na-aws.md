> [!definicao]
>
> **Latência** é o tempo de **ida e volta** de um pedido pela rede. Parte dela é fila e equipamento, que dá para melhorar. A outra parte é **distância**, e essa ninguém vence.

> [!analogia] Bilhetes pelo muro
>
> Para perguntar algo à vizinha, a Jandira passa um bilhete pelo muro: **segundos**. Para perguntar ao fornecedor do outro lado da cidade, manda um motoboy: **uma hora**. Se ela tem dez perguntas e manda **uma por vez**, são dez motoboys. Se escreve as dez no mesmo papel, é um.

```animacao
bilhetes-pelo-muro-aws
```

## O limite da física

Na fibra óptica, a luz anda cerca de **200 quilômetros por milissegundo**. Dá para calcular o mínimo possível:

```py minimo.py
rotas = {
    "mesma zona": 1,
    "entre zonas da região": 30,
    "São Paulo → Rio": 360,
    "São Paulo → Virgínia": 7700,
    "São Paulo → Frankfurt": 9800,
    "São Paulo → Tóquio": 18500,
}
for nome, km in rotas.items():
    print(f"{nome:<24}{km:>7} km   mínimo {2 * km / 200:>6.1f} ms")
```

```bash
python3 minimo.py
```

```text saída
mesma zona                    1 km   mínimo    0.0 ms
entre zonas da região        30 km   mínimo    0.3 ms
São Paulo → Rio             360 km   mínimo    3.6 ms
São Paulo → Virgínia       7700 km   mínimo   77.0 ms
São Paulo → Frankfurt      9800 km   mínimo   98.0 ms
São Paulo → Tóquio        18500 km   mínimo  185.0 ms
```

As distâncias são aproximadas e em linha reta. O cabo faz curva, e há equipamentos no caminho: na vida real, São Paulo–Virgínia costuma ficar **entre 110 e 130 ms**, e zonas da mesma região, em **1 a 2 ms**.

## Repetir a viagem

Uma tela que faz 8 consultas, **uma depois da outra**, a um banco:

| Banco fica | Cada ida e volta | As 8 |
|---|---|---|
| Na mesma zona | 0,5 ms | 4 ms |
| Em outra zona | 1,5 ms | 12 ms |
| Em outra região | 120 ms | **960 ms** |

O mesmo código, o mesmo banco. É por isso que pôr a aplicação em São Paulo e deixar o banco na Virgínia "para economizar" não funciona.

Três remédios, do mais barato ao mais caro:

1. **Juntar** as perguntas em uma só.
2. **Guardar** a resposta perto, com [cache](/conceitos/padroes-de-cache-no-elasticache) ou [CloudFront](/conceitos/amazon-cloudfront).
3. **Mudar** o dado de lugar, com [réplica em outra região](/conceitos/dados-em-duas-regioes-na-aws).

## A conexão também custa

Antes do primeiro byte, uma conexão segura nova faz pelo menos duas viagens: uma para o TCP e outra para o TLS 1.3. De São Paulo à Virgínia, são uns 240 ms **antes de pedir qualquer coisa**. Reaproveitar a conexão aberta elimina isso, e é o ganho mais fácil de um SDK bem configurado.

## Medir de verdade

```bash
curl -s -o /dev/null -w 'conexão %{time_connect}s  TLS %{time_appconnect}s  total %{time_total}s\n' \
  https://dynamodb.sa-east-1.amazonaws.com/ping
```

Rode do lugar do cliente. Do seu escritório, com fibra, tudo parece rápido. Para acompanhar quem usa de verdade, existe o [CloudWatch RUM](/conceitos/acompanhar-o-usuario-real-com-cloudwatch-rum).

> [!atencao] Olhar a média
>
> Média de 80 ms pode esconder 5% das pessoas esperando 2 segundos. Olhe o **p95** e o **p99**, que dizem quanto esperam os mais azarados. São eles que desistem da compra.
