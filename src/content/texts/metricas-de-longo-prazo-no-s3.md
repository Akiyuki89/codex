> [!definicao]
>
> **Longo prazo** é guardar métricas por meses ou anos. O lugar barato para isso é o **armazenamento de objetos**: um serviço que guarda arquivos por nome, sem limite de tamanho. O mais conhecido é o Amazon **S3**. Google, Azure, Cloudflare e MinIO têm equivalentes.

> [!analogia] O álbum de fotos da família
>
> Da festa de ontem, você tem duzentas fotos no celular. Da festa de cinco anos atrás, bastam **três** no álbum. Ninguém precisa das duzentas para lembrar quem foi. O álbum não ocupa a memória do celular, e se folheia dez anos em um minuto.

```animacao
album-da-familia
```

## Antes: para que guardar?

Escreva a resposta. As que costumam se sustentar:

- comparar este **Natal** com o passado;
- planejar a capacidade do ano que vem;
- uma regra ou contrato que exige.

Nenhuma delas precisa de um ponto a cada 15 segundos.

## Quem leva até lá

O Prometheus só escreve em disco local. Alguém envia por ele: o sidecar do [Thanos](/conceitos/thanos), ou o [Mimir](/conceitos/grafana-mimir). A configuração do balde no Thanos:

```yaml balde.yml
type: S3
config:
  bucket: pizzaria-metricas
  endpoint: s3.sa-east-1.amazonaws.com
  region: sa-east-1
```

Repare que **não há senha**. Em uma máquina da AWS, use um papel (*role*) com acesso só a esse balde.

## Organizar o balde

O `thanos compact` faz três trabalhos: **junta** blocos pequenos, cria **resumos** e **apaga** o que venceu.

```bash
thanos compact \
  --objstore.config-file=balde.yml \
  --data-dir=/tmp/compact \
  --retention.resolution-raw=30d \
  --retention.resolution-5m=180d \
  --retention.resolution-1h=2y
```

Usei um balde de teste, em uma pasta, com os oito dias da pizzaria. Antes:

```text saída
original           1 blocos de   1 h
original          96 blocos de   2 h
```

Depois de rodar o compactador:

```text saída
original           4 blocos de   2 h
original           5 blocos de   8 h
original           1 blocos de 145 h
resumo de 5 min    1 blocos de 145 h
```

Os 97 pedaços viraram poucos, e apareceu um **resumo**.

## O que é o resumo

*Downsampling* é trocar todos os pontos de cinco minutos por **cinco números**: quantos eram, a soma, o menor, o maior e o último valor do contador. Por isso o pico não some:

```text saída
original          máximo 12   média 1.583
resumo de 5 min   máximo 12   média 1.582
```

Os resumos nascem com o tempo: o de 5 minutos, depois de cerca de 40 horas. O de uma hora, depois de 10 dias.

Um detalhe engana muita gente. O resumo é guardado **ao lado** do original. O espaço só diminui quando a retenção do original vence. O que melhora na hora é a **velocidade**: um gráfico de um ano lê milhares de pontos, e não milhões.

## Quanto custa

Com a [conta de tamanho](/conceitos/dimensionar-o-prometheus): 300 mil séries, a cada 15 segundos, dão uns 104 GB por mês em estado bruto. A um preço ilustrativo de US$ 0,04 por GB ao mês:

| Guardado | Espaço | Por mês |
| --- | --- | --- |
| 30 dias, tudo | 104 GB | US$ 4 |
| 1 ano, tudo | 1.265 GB | US$ 51 |

O armazenamento é a parte **barata**. As que surpreendem: as **leituras**, cobradas por pedido, e a **saída** de dados para fora da nuvem. Deixe quem consulta na mesma região do balde. Confira os preços de hoje no site do provedor.

## Cuidar do balde

- [ ] Acesso público **bloqueado**. Métricas contam muito sobre a empresa
- [ ] Criptografia ligada, que hoje é o padrão no S3
- [ ] Um balde só para métricas, com papel que não alcança outros
- [ ] **Nenhuma** regra de expiração do próprio S3

A última é a armadilha clássica. A regra apaga arquivos por idade, sem saber que um bloco tem várias partes. Sobra um bloco quebrado, e as consultas falham. Quem apaga é o compactador.

Do mesmo jeito, não mande os blocos para classes de arquivo como o Glacier. Elas demoram horas para devolver, e o gráfico não espera.

## Restaurar conta

Uma vez por ano, abra um gráfico de onze meses atrás. Se abre, o histórico existe. Senão, você tinha uma fatura, e não um histórico.

> [!nao] Guardar tudo “por via das dúvidas”
>
> Cada label esquecido é pago por anos. Descarte antes de enviar, com `write_relabel_configs` ou `metric_relabel_configs`.

> [!atencao] O caminho mais simples
>
> Para um projeto pequeno, uma recording rule por dia, gravada em uma planilha ou tabela, já responde “como foi o Natal passado?”.
