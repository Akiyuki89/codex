> [!definicao]
>
> A **gcloud CLI** é o programa de terminal que controla o Google Cloud. Tudo o que o console faz com cliques, ela faz com texto, que dá para repetir, revisar e automatizar.

> [!analogia] O controle remoto
>
> O console é ir até a TV e apertar os botões. O `gcloud` é o **controle remoto**: mais rápido, e dá para anotar a sequência em um papel e repetir amanhã.

## A gramática

Quase todo comando segue a mesma ordem:

```text
gcloud   compute    instances   list     --filter="status=RUNNING"
         serviço    recurso     verbo    opções
```

Aprendeu uma vez, adivinha o resto: `gcloud sql instances list`, `gcloud pubsub topics create`, `gcloud run services describe`.

Duas ferramentas vêm junto na instalação: `bq`, para o [BigQuery](/conceitos/bigquery), e `gsutil`, a antiga do Cloud Storage. Para o Storage, prefira `gcloud storage`, que é mais rápido.

## Entrar e escolher onde está

```bash
gcloud auth login                                   # abre o navegador
gcloud config set project loja-prod                 # em qual projeto
gcloud config set run/region southamerica-east1     # região padrão do Cloud Run
gcloud config set compute/zone southamerica-east1-a # zona padrão das VMs
gcloud config list                                  # confere tudo
```

## Uma configuração por ambiente

Trocar de projeto o dia todo é a receita para apagar a coisa errada. **Configurações** guardam conta, projeto e região sob um nome:

```bash
gcloud config configurations create loja-dev
gcloud config set project loja-dev

gcloud config configurations activate loja-prod
gcloud config configurations list
```

> [!nao] Confiar só na memória
>
> Antes de um `delete`, rode `gcloud config get project`. Em roteiros, passe `--project` **sempre**, para o resultado não depender do computador de quem executa.

## Filtrar e formatar

```bash
# só as VMs ligadas, com três colunas
gcloud compute instances list \
  --filter="status=RUNNING AND labels.ambiente=prod" \
  --format="table(name, zone.basename(), networkInterfaces[0].networkIP)"

# só o valor, pronto para guardar em uma variável
URL=$(gcloud run services describe api \
  --region=southamerica-east1 --format="value(status.url)")
```

| Opção | Serve para |
| --- | --- |
| `--filter` | Escolher as **linhas** |
| `--format` | Escolher as **colunas** e o formato: `table`, `json`, `yaml`, `value` |
| `--limit` e `--sort-by` | Cortar e ordenar |
| `--quiet` | Não perguntar nada, útil em roteiros |
| `--impersonate-service-account` | Executar com a identidade de uma [conta de serviço](/conceitos/impersonation-no-gcp) |

> [!dominio]
>
> Acrescente `--log-http` a qualquer comando para ver a chamada que ele faz por baixo. É a melhor forma de descobrir o nome de um campo da API ou entender um erro de permissão.

> [!sim] gcloud para olhar, Terraform para construir
>
> Um recurso criado à mão não tem dono, revisão nem histórico. Use o `gcloud` para investigar, testar uma ideia e apagar incêndio.
