> [!definicao]
>
> No BigQuery, o acesso pode ser dado ao **conjunto de dados**, à **tabela**, à **linha** ou à **coluna**. Quanto mais fino, menos cópias da mesma tabela com pedaços removidos.

> [!analogia] O prontuário no hospital
>
> O médico vê **tudo dos pacientes dele**. A recepção vê **nome e horário**, e o diagnóstico aparece **coberto por uma tarja**. O pesquisador vê só **totais**. O prontuário é **um só**. A tarja é que muda.

```animacao
tarja-no-prontuario
```

## Os quatro níveis

| Quero | Uso |
| --- | --- |
| O time lê o conjunto inteiro | `roles/bigquery.dataViewer` no conjunto |
| Mostrar um resumo, sem a tabela | **Visão autorizada** |
| Cada gerente vê o seu estado | **Política de linha** |
| Ninguém vê o CPF, menos o financeiro | **Etiqueta de coluna** e mascaramento |

```hcl acesso.tf
# ler os dados
resource "google_bigquery_dataset_iam_member" "analistas" {
  dataset_id = google_bigquery_dataset.vendas.dataset_id
  role       = "roles/bigquery.dataViewer"
  member     = "group:analistas@loja.example"
}

# e poder rodar consultas, em um projeto que paga
resource "google_project_iam_member" "analistas" {
  project = "loja-prod"
  role    = "roles/bigquery.jobUser"
  member  = "group:analistas@loja.example"
}
```

> [!atencao] Tem acesso e mesmo assim dá erro
>
> `bigquery.jobs.create permission` quer dizer que falta o **segundo** papel. Ler a tabela é uma coisa. Gastar o dinheiro de um projeto para calcular é outra.

## Cada um com as suas linhas

```sql
CREATE ROW ACCESS POLICY gerentes_da_bahia
ON vendas.pedidos
GRANT TO ('group:gerentes-ba@loja.example')
FILTER USING (estado = 'BA');

-- quem precisa ver tudo também entra em uma política
CREATE ROW ACCESS POLICY diretoria
ON vendas.pedidos
GRANT TO ('group:diretoria@loja.example')
FILTER USING (TRUE);
```

> [!atencao] Criou a primeira política, e o resto ficou sem nada
>
> A partir da primeira, quem não está em **nenhuma** vê **zero linhas**, sem erro. Os relatórios automáticos mostram zero vendas. Crie a política do "vê tudo" no mesmo momento.

## A tarja na coluna

Uma **etiqueta de política** marca a coluna. Quem tem o papel de leitor daquela etiqueta vê o valor. Os outros veem a máscara:

| Regra de máscara | CPF 123.456.789-09 aparece como |
| --- | --- |
| Sempre nulo | `NULL` |
| Últimos quatro | `XXXXX9-09` |
| Embaralhado (SHA-256) | Um código igual para o mesmo CPF, que ainda permite contar e juntar |

> [!atencao] Embaralhado não é anônimo
>
> Só há cerca de um bilhão de CPFs possíveis. Quem calcular o código de todos descobre qual é qual em minutos. Para tirar de casa, use o [Sensitive Data Protection](/conceitos/sensitive-data-protection), com uma chave.

## Compartilhar com outra empresa

O **BigQuery sharing** publica um conjunto em uma vitrine. O parceiro **assina** e consulta com o projeto dele, que **paga pela consulta**. Nada é copiado, e você corta o acesso quando quiser.

> [!nao] Exportar para planilha
>
> A planilha não tem política de linha, nem tarja, nem registro de quem abriu. Se todo mundo exporta, o acesso no BigQuery está difícil demais. Conserte o acesso, ou bloqueie a saída com o [VPC Service Controls](/conceitos/vpc-service-controls).

> [!dominio]
>
> O registro de auditoria do BigQuery guarda **cada consulta**, com o texto, a pessoa e as tabelas lidas, e já vem ligado. A pergunta "quem viu os dados deste cliente?" tem resposta. Exporte esse registro para um projeto que os próprios analistas não alcancem.
