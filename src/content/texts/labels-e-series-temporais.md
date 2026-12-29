> [!definicao]
>
> Uma **série temporal** é uma sequência de valores, cada um com a sua hora. No Prometheus, o que identifica uma série é o **nome** da métrica mais os seus **labels**, ou rótulos: pares de chave e valor, como `rota="/pedidos"`.

> [!analogia] A prateleira de temperos
>
> Todos os potes têm a palavra “pimenta”. O que separa um do outro é a **etiqueta**: tipo, ardência, validade. Com etiquetas, você pega todas as do reino, ou só as que vencem este mês. Sem elas, há uma fila de potes iguais, e alguém vai abrir um por um.

```animacao
prateleira-de-temperos
```

## Uma métrica, várias séries

```promql
http_requests_total
```

```text resposta
http_requests_total{instance="localhost:8000", job="pizzaria", metodo="GET", rota="/cardapio", status="200"} => 549
http_requests_total{instance="localhost:8000", job="pizzaria", metodo="GET", rota="/pedidos/:id", status="200"} => 230
http_requests_total{instance="localhost:8000", job="pizzaria", metodo="POST", rota="/pedidos", status="201"} => 153
http_requests_total{instance="localhost:8000", job="pizzaria", metodo="POST", rota="/pedidos", status="422"} => 9
http_requests_total{instance="localhost:8000", job="pizzaria", metodo="POST", rota="/pedidos", status="502"} => 16
```

O nome é um só. As linhas são várias, porque cada combinação diferente de rótulos forma **uma série própria**, com a sua história.

Uma série, por dentro, é isto. Para cada coleta, a hora e o valor:

```bash
curl -s localhost:9090/api/v1/query \
  --data-urlencode 'query=http_requests_total{status="502"}[10s]' \
  | jq -c '.data.result[0].values[]'
```

```json saída
[1798583690.040,"15"]
[1798583692.041,"15"]
[1798583694.041,"15"]
[1798583696.041,"15"]
[1798583698.041,"16"]
```

O primeiro número é a hora, em segundos desde 1970. O segundo é o valor. Mais nada.

## Cortar a mesma pizza de vários jeitos

Os rótulos deixam fazer perguntas diferentes **sem mudar o programa**.

Só os erros:

```promql
http_requests_total{status="502"}
```

Total por rota, juntando todos os status:

```promql
sum by (rota) (http_requests_total)
```

```text resposta
{rota="/cardapio"} => 549
{rota="/pedidos"} => 178
{rota="/pedidos/:id"} => 230
```

Total por status, juntando todas as rotas:

```promql
sum by (status) (http_requests_total)
```

```text resposta
{status="200"} => 779
{status="201"} => 153
{status="422"} => 9
{status="502"} => 16
```

Quando Beto escreveu o contador, ninguém tinha feito essas perguntas ainda.

## Os rótulos que você não escreveu

Repare em `instance` e `job` na primeira resposta. A API não mandou nenhum dos dois. Quem colocou foi o **Prometheus**, na hora da coleta:

- **`job`** é o nome do grupo, o `job_name` do arquivo de configuração.
- **`instance`** é o endereço visitado, com a porta.

É assim que cinco cópias do mesmo programa não se misturam. Cada uma manda exatamente os mesmos números, e o Prometheus etiqueta de quem é cada um.

E se o programa já tiver um rótulo chamado `job`? O Prometheus preserva o dele e renomeia o que veio para `exported_job`. A opção `honor_labels: true` inverte essa escolha, e é usada com o Pushgateway.

## O nome também é um rótulo

Por baixo, o nome da métrica fica em um rótulo especial, o `__name__`. Estas duas linhas são iguais:

```promql
http_requests_total{status="502"}
{__name__="http_requests_total", status="502"}
```

Isso permite procurar por parte do nome. Que métricas da pizzaria existem?

```promql
count by (__name__) ({__name__=~"pizzaria_.+"})
```

```text resposta
pizzaria_faturamento_reais_total => 1
pizzaria_forno_ocupado => 1
pizzaria_forno_vagas => 1
pizzaria_pizzas_total => 4
```

Rótulos que começam com **dois sublinhados** são reservados para uso interno.

## Regras para os nomes

- Letras sem acento, números e sublinhado, sem começar com número. O valor do rótulo pode ter qualquer texto.
- As versões 3 aceitam acentos e pontos nos nomes, com uma escrita entre aspas: `{"pedidos.pagos"}`. Funciona, mas o simples dá menos trabalho.
- Rótulo vazio é o mesmo que rótulo ausente.

## O que merece ser rótulo

Pergunte: **eu filtraria ou agruparia por isso?** E depois: **quantos valores diferentes isso pode ter?**

| Candidato | Vira rótulo? | Por quê |
| --- | --- | --- |
| Rota | sim | poucas, e todo mundo pergunta |
| Status HTTP | sim | umas dez |
| Forma de pagamento | sim | três ou quatro |
| Versão do programa | em uma métrica só, a de informação | muda a cada publicação |
| Número do pedido | **nunca** | infinito |
| E-mail do cliente | **nunca** | infinito, e é dado pessoal |

> [!nao] Criar uma métrica para cada caso
>
> `pedidos_site_total` e `pedidos_telefone_total` não se somam nem se comparam com facilidade. Use uma métrica só, com o rótulo `canal`.

> [!atencao] Mudar um rótulo quebra a história
>
> Renomear `rota` para `route` cria séries novas do zero. Os gráficos antigos param na data da troca, e os alertas que citam o nome velho ficam mudos.
