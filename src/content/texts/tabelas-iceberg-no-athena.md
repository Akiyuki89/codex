> [!definicao]
>
> **Apache Iceberg** é um jeito de organizar arquivos no S3 para que eles se comportem como uma **tabela de banco**: dá para corrigir uma linha, apagar um cliente e ver como estava ontem. Os dados continuam sendo arquivos Parquet. A novidade é uma **lista** que diz quais deles valem.

> [!analogia] O livro de atas com errata
>
> No condomínio, ata assinada não se rasura. Quando há erro, escreve-se uma **errata** em folha nova. Na capa, uma **lista** diz: "valem as folhas 1, 2, 4 e a errata da 3". Quem quer saber o que valia em março pega a **lista de março**. De tempos em tempos, passam tudo a limpo e jogam fora as listas muito antigas.

```animacao
livro-de-atas-com-errata-aws
```

## O que a pasta comum não sabe fazer

| Problema | Pasta com Parquet | Iceberg |
|---|---|---|
| Apagar os dados de um cliente, pela [LGPD](/conceitos/lgpd) | reescrever arquivos à mão | `DELETE` |
| Ler enquanto alguém grava | vê metade | vê a foto anterior, inteira |
| Dois programas gravando | um estraga o outro | o segundo percebe e refaz |
| Mudar o nome de uma coluna | dados antigos somem | funciona |
| Trocar a partição | refazer a tabela | vale dali em diante |

## Por dentro, em trinta linhas

Este programa é um Iceberg de brinquedo. Nenhum arquivo é alterado depois de escrito: cada mudança cria arquivos e uma **foto** nova com a lista.

```py mini_iceberg.py
arquivos, fotos = {}, [{"dados": [], "apagados": set()}]

def gravar(linhas):
    nome = f"dados-{len(arquivos)}.parquet"
    arquivos[nome] = linhas
    f = fotos[-1]
    fotos.append({"dados": f["dados"] + [nome], "apagados": f["apagados"]})

def apagar(condicao):
    f = fotos[-1]
    marcas = {(n, i) for n in f["dados"] for i, l in enumerate(arquivos[n]) if condicao(l)}
    fotos.append({"dados": f["dados"], "apagados": f["apagados"] | marcas})

def ler(foto=-1):
    f = fotos[foto]
    return [l for n in f["dados"] for i, l in enumerate(arquivos[n]) if (n, i) not in f["apagados"]]

def compactar():
    vivas = ler(); nome = f"dados-{len(arquivos)}.parquet"
    arquivos[nome] = vivas
    fotos.append({"dados": [nome], "apagados": set()})

gravar([("Bia", 50), ("Rui", 70)])
gravar([("Lia", 90)])
apagar(lambda l: l[0] == "Rui")
print("agora:      ", ler())
print("foto 2:     ", ler(2))
print("arquivos:   ", fotos[-1]["dados"], "+", len(fotos[-1]["apagados"]), "marca")
compactar()
print("compactado: ", fotos[-1]["dados"], ler())
print("no disco:   ", len(arquivos), "arquivos,", len(fotos), "fotos")
```

O resultado:

```text saída
agora:       [('Bia', 50), ('Lia', 90)]
foto 2:      [('Bia', 50), ('Rui', 70), ('Lia', 90)]
arquivos:    ['dados-0.parquet', 'dados-1.parquet'] + 1 marca
compactado:  ['dados-2.parquet'] [('Bia', 50), ('Lia', 90)]
no disco:    3 arquivos, 5 fotos
```

Três lições saem daí:

1. O `DELETE` só pôs uma **marca**. O Rui sumiu da consulta e **continua no disco**.
2. A volta no tempo é de graça: a foto 2 ainda sabe a sua lista.
3. Compactar junta os arquivos e **não apaga os velhos**. Eles só somem quando as fotos que os citam expiram.

## No Athena

Comandos para a sua conta:

```sql iceberg.sql
CREATE TABLE quitanda.clientes (
  id bigint, nome string, cidade string, atualizado timestamp
)
PARTITIONED BY (month(atualizado), bucket(16, id))
LOCATION 's3://quitanda-lago/tratado/clientes/'
TBLPROPERTIES ('table_type' = 'ICEBERG', 'write_compression' = 'zstd');

MERGE INTO quitanda.clientes c USING quitanda.clientes_novos n ON c.id = n.id
WHEN MATCHED THEN UPDATE SET nome = n.nome, cidade = n.cidade, atualizado = n.atualizado
WHEN NOT MATCHED THEN INSERT (id, nome, cidade, atualizado)
  VALUES (n.id, n.nome, n.cidade, n.atualizado);

SELECT count(*) FROM quitanda.clientes
FOR TIMESTAMP AS OF (current_timestamp - interval '1' day);
```

Repare no `PARTITIONED BY`. A partição sai de uma **conta** sobre a coluna. Quem consulta escreve `WHERE atualizado > …`, e o Iceberg descobre sozinho as pastas. Ninguém precisa lembrar de uma coluna `dt` a mais.

Em janeiro de 2027, o Athena cria tabelas na **versão 2** do formato. O Glue 6 já trabalha com a 3. Uma tabela criada na 3 por outra ferramenta pode não abrir em todas: confira antes de subir.

## A faxina obrigatória

Uma carga por minuto cria 1.440 fotos por dia. Duas tarefas mantêm a tabela saudável:

```sql faxina.sql
OPTIMIZE quitanda.clientes REWRITE DATA USING BIN_PACK
  WHERE atualizado > current_timestamp - interval '2' day;

VACUUM quitanda.clientes;
```

- **`OPTIMIZE`** junta arquivos pequenos e aplica as marcas.
- **`VACUUM`** apaga fotos vencidas (cinco dias, por padrão) e os arquivos que só elas usavam.

Para não depender de alguém lembrar, o Glue faz as duas sozinho na tabela que você marcar, cobrando por uso. Dez minutos por dia, com 2 DPUs:

```text Compactação automática no mês
Glue, compactar tabelas Iceberg  10 DPU-hora  US$      4,40
-----------------------------------------------------------
Total do mês                                  US$      4,40
```

Já as [tabelas do S3](/conceitos/s3-tables) (*S3 Tables*) são um tipo de bucket que nasce com Iceberg e faz a faxina por conta própria.

## Quando não usar

Registro de sistema que só cresce, nunca muda e quase ninguém lê: Parquet em pastas por dia é mais barato e não pede faxina. E Iceberg não substitui o banco da loja: cada gravação leva segundos.

> [!atencao] "Apaguei, está apagado"
>
> O pedido de exclusão do cliente chega, você roda o `DELETE` e responde que fez. A linha ainda está nos arquivos das fotos anteriores, e qualquer um com acesso à volta no tempo a lê. Para cumprir a lei, o serviço só termina depois do `OPTIMIZE` **e** do `VACUUM`, passada a validade das fotos. Anote esse prazo na resposta.
