> [!definicao]
>
> A **cola** dos comandos `gcloud` mais usados. Troque as palavras em maiúsculas. A explicação completa está em [gcloud CLI](/conceitos/gcloud-cli).

## Quem sou, onde estou

| Quero | Comando |
| --- | --- |
| Entrar | `gcloud auth login` |
| Entrar para os **programas** | `gcloud auth application-default login` |
| Ver a conta e o projeto ativos | `gcloud config list` |
| Trocar de projeto | `gcloud config set project PROJETO` |
| Um perfil para cada ambiente | `gcloud config configurations create teste` |
| Trocar de perfil | `gcloud config configurations activate teste` |
| Agir como uma conta de serviço | `--impersonate-service-account=CONTA` |
| Ajuda | `gcloud run deploy --help` |

## Escolher o que aparece

| Quero | Use |
| --- | --- |
| Só algumas linhas | `--filter="status=RUNNING AND zone:southamerica"` |
| Só algumas colunas | `--format="table(name, status)"` |
| Um valor, para um script | `--format="value(name)"` |
| Tudo, para outro programa | `--format=json` |
| Ordenar e limitar | `--sort-by=~creationTimestamp --limit=5` |

```bash
IP=$(gcloud compute instances describe vm-1 --zone=southamerica-east1-a \
  --format="value(networkInterfaces[0].networkIP)")
```

## Projetos, APIs e permissões

| Quero | Comando |
| --- | --- |
| Listar os projetos | `gcloud projects list` |
| Ligar uma API | `gcloud services enable run.googleapis.com` |
| Que APIs estão ligadas | `gcloud services list --enabled` |
| Quem tem acesso ao projeto | `gcloud projects get-iam-policy PROJETO` |
| Dar um papel | `gcloud projects add-iam-policy-binding PROJETO --member=user:ana@loja.example --role=roles/viewer` |
| O que um papel permite | `gcloud iam roles describe roles/run.developer` |
| Contas de serviço | `gcloud iam service-accounts list` |
| Quem mexeu hoje | `gcloud logging read 'logName:"activity"' --freshness=1d` |

## Computação

| Quero | Comando |
| --- | --- |
| Listar as VMs | `gcloud compute instances list` |
| Entrar sem IP público | `gcloud compute ssh VM --tunnel-through-iap` |
| Parar e ligar | `gcloud compute instances stop VM` e `start` |
| O que ela disse ao ligar | `gcloud compute instances get-serial-port-output VM` |
| Tamanhos na zona | `gcloud compute machine-types list --zones=southamerica-east1-a` |
| Entrar em um cluster | `gcloud container clusters get-credentials CLUSTER --region=southamerica-east1` |

## Cloud Run

| Quero | Comando |
| --- | --- |
| Publicar a pasta atual | `gcloud run deploy api --source=. --region=southamerica-east1` |
| Publicar uma imagem, sem tráfego | `gcloud run deploy api --image=IMAGEM --no-traffic --tag=nova` |
| Mandar 10% para ela | `gcloud run services update-traffic api --to-tags=nova=10` |
| Ver as revisões | `gcloud run revisions list --service=api` |
| **Voltar** | `gcloud run services update-traffic api --to-revisions=REVISAO=100` |
| Logs ao vivo | `gcloud beta run services logs tail api` |
| Rodar um job agora | `gcloud run jobs execute relatorio --wait` |

## Dados

| Quero | Comando |
| --- | --- |
| Listar um bucket | `gcloud storage ls -l gs://BUCKET/pasta/` |
| Copiar | `gcloud storage cp arquivo.txt gs://BUCKET/` |
| Espelhar uma pasta | `gcloud storage rsync --recursive ./site gs://BUCKET` |
| Tamanho total | `gcloud storage du --summarize gs://BUCKET` |
| Cópias do banco | `gcloud sql backups list --instance=loja` |
| Fazer uma cópia agora | `gcloud sql backups create --instance=loja` |
| Voltar no tempo | `gcloud sql instances clone loja copia --point-in-time=HORA_UTC` |
| Ler um segredo | `gcloud secrets versions access latest --secret=NOME` |

O BigQuery tem o próprio comando:

```bash
bq ls loja-prod:vendas
bq show --schema --format=prettyjson loja-prod:vendas.pedidos
bq query --use_legacy_sql=false --dry_run 'SELECT COUNT(*) FROM vendas.pedidos WHERE criado_em > "2026-12-01"'
```

## Mensagens

| Quero | Comando |
| --- | --- |
| Publicar | `gcloud pubsub topics publish pedidos --message='{"id":1}'` |
| Espiar sem consumir | `gcloud pubsub subscriptions pull FILA --limit=5` |
| Reler desde uma hora | `gcloud pubsub subscriptions seek FILA --time=2026-12-26T14:00:00Z` |

## Investigar

| Quero | Comando |
| --- | --- |
| Erros da última hora | `gcloud logging read 'severity>=ERROR' --freshness=1h --limit=20` |
| Repetir um teste de conexão | `gcloud network-management connectivity-tests rerun TESTE` |
| Cota de uma região | `gcloud compute regions describe southamerica-east1` |
| Máquinas paradas | `gcloud recommender recommendations list --project=PROJETO --location=ZONA --recommender=google.compute.instance.IdleResourceRecommender` |

## Antes de apagar

```bash
gcloud config get project                      # é este mesmo?
gcloud asset search-all-resources --scope=projects/PROJETO \
  --format="table(assetType.basename(), displayName)"   # é só isto?
gcloud projects delete PROJETO
```

Um projeto apagado ainda pode voltar por cerca de **30 dias**, com `gcloud projects undelete PROJETO`. Alguns dados, como os do Cloud Storage, podem sumir antes.

> [!nao] `--quiet` no reflexo
>
> Ele tira a pergunta "tem certeza?". Bom em um script de testes. Ruim no terminal em que você também entra em produção. Use um perfil para cada ambiente e ponha o nome do projeto no *prompt*.
