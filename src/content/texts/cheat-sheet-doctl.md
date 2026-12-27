> [!definicao]
>
> Esta página é para consulta. Todo comando aceita `--help`, e quase todos os de listagem aceitam `--format` e `--output json`. A explicação de como instalar e ligar está em [doctl](/conceitos/doctl).

## Entrar e escolher a conta

```bash
doctl auth init --context empresa
doctl auth list
doctl auth switch --context empresa
doctl account get
doctl account ratelimit
```

## Formatar a saída

```bash
doctl compute droplet list --format ID,Name,PublicIPv4,Region
doctl compute droplet list --format ID --no-header
doctl compute droplet list --output json
doctl compute droplet list --tag-name web
```

## Descobrir valores

```bash
doctl compute region list
doctl compute size list
doctl compute image list-distribution --public
doctl kubernetes options versions
doctl databases options slugs --engine pg
doctl apps tier instance-size list
```

## Droplets

```bash
doctl compute droplet create web-01 --region nyc3 \
  --size s-1vcpu-1gb --image ubuntu-26-04-x64 \
  --ssh-keys ID_DA_CHAVE --vpc-uuid ID_DA_VPC \
  --tag-names web --enable-monitoring --enable-backups --wait
doctl compute droplet get ID_DO_DROPLET
doctl compute ssh web-01 --ssh-user ana
doctl compute droplet-action reboot ID_DO_DROPLET --wait
doctl compute droplet-action snapshot ID_DO_DROPLET --snapshot-name antes --wait
doctl compute droplet-action resize ID_DO_DROPLET --size s-2vcpu-4gb --wait
doctl compute droplet delete ID_DO_DROPLET
```

## Chaves e imagens

```bash
doctl compute ssh-key import notebook --public-key-file ~/.ssh/id_ed25519.pub
doctl compute ssh-key list
doctl compute snapshot list
doctl compute snapshot delete ID_DO_SNAPSHOT
```

## Rede

```bash
doctl vpcs list
doctl vpcs create --name producao --region nyc3 --ip-range 10.20.0.0/20
doctl compute firewall list
doctl compute firewall list-by-droplet ID_DO_DROPLET
doctl compute load-balancer list
doctl compute reserved-ip create --region nyc3
doctl compute reserved-ip-action assign 203.0.113.50 ID_DO_DROPLET
doctl compute domain records list example.com
doctl compute domain records create example.com \
  --record-type A --record-name www --record-data 203.0.113.10 --record-ttl 300
doctl compute certificate list
```

## Armazenamento

```bash
doctl compute volume create dados --region nyc3 --size 50GiB --fs-type ext4
doctl compute volume-action attach ID_DO_VOLUME ID_DO_DROPLET --wait
doctl compute volume list
doctl spaces keys list
doctl compute cdn flush ID_DA_CDN --files "*"
```

## App Platform

```bash
doctl apps list
doctl apps create --spec .do/app.yaml --wait
doctl apps update ID_DO_APP --spec .do/app.yaml --wait
doctl apps spec get ID_DO_APP
doctl apps spec validate .do/app.yaml
doctl apps create-deployment ID_DO_APP --wait
doctl apps logs ID_DO_APP api --type run --follow
doctl apps console ID_DO_APP api
```

## Functions e registro

```bash
doctl serverless connect
doctl serverless deploy .
doctl serverless functions invoke pacote/funcao
doctl serverless activations logs --last
doctl registry login --expiry-seconds 3600
doctl registry repository list-v2
doctl registry garbage-collection start
```

## Kubernetes

```bash
doctl kubernetes cluster list
doctl kubernetes cluster kubeconfig save quiosque
doctl kubernetes cluster node-pool list quiosque
doctl kubernetes cluster get-upgrades quiosque
doctl kubernetes cluster registry add quiosque
doctl kubernetes cluster delete quiosque --dangerous
```

## Bancos

```bash
doctl databases list
doctl databases create quiosque --engine pg --region nyc3 \
  --size db-s-1vcpu-1gb --num-nodes 1 --wait
doctl databases connection ID_DO_CLUSTER --private
doctl databases firewalls append ID_DO_CLUSTER --rule tag:web
doctl databases user create ID_DO_CLUSTER api
doctl databases pool list ID_DO_CLUSTER
doctl databases backups ID_DO_CLUSTER
```

## Vigiar, proteger e pagar

```bash
doctl monitoring alert list
doctl monitoring uptime list
doctl insights logs search --region nyc3 --from 1h --text erro
doctl secrets list
doctl security scans latest
doctl balance get
doctl invoice list
```

## Três truques

```bash
# rodar um comando em todos os Droplets de uma tag
for ip in $(doctl compute droplet list --tag-name web \
    --format PublicIPv4 --no-header); do
  ssh "ana@$ip" uptime
done

# guardar o ID em uma variável
ID="$(doctl compute droplet list web-01 --format ID --no-header)"

# completar comandos com a tecla Tab, no bash
source <(doctl completion bash)
```

> [!atencao] Confira a conta antes de apagar
>
> Com vários contextos, é fácil estar na conta errada. Rode `doctl auth list` antes de qualquer `delete`, e evite `--force` fora de scripts.
