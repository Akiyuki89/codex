> [!definicao]
>
> Nem tudo mora no Kubernetes. Uma **máquina virtual** pode entrar no mesh instalando nela o mesmo par dos sidecars: o agente do Istio e o Envoy, em um pacote do sistema. Dali em diante, ela chama `http://frete` pelo nome, e é chamada com cifra e identidade.

> [!analogia] A funcionária que trabalha de casa
>
> Ela não está no prédio, mas é da empresa. Recebe um **notebook configurado**, um crachá com o nome dela e um caminho seguro até o escritório. O colega que liga não precisa saber de onde ela atende. Só que o notebook precisa de **manutenção**, e o crachá vence como o de todo mundo.

```animacao
trabalha-de-casa-istio
```

## Primeiro: ela precisa mesmo?

```ramos
O que a máquina faz?
Só é chamada, como um banco antigo -> Registre o endereço, sem instalar nada
Só chama serviços de dentro -> Um gateway na entrada pode bastar
Chama e é chamada, com regra por identidade -> Entre no mesh, com proxy
Vai virar pod em um mês -> Não instale: migre
```

A primeira linha resolve a maioria. Está em [WorkloadEntry e WorkloadGroup](/conceitos/workloadentry-e-workloadgroup).

## Passo 1: descreva o grupo

O `WorkloadGroup` está para a máquina como o Deployment está para o pod: um molde.

```yaml estoque.yaml
apiVersion: networking.istio.io/v1
kind: WorkloadGroup
metadata: { name: estoque, namespace: legado }
spec:
  metadata: { labels: { app: estoque, version: v1 } }
  template:
    serviceAccount: estoque           # a identidade dela no mesh
    network: rede-das-maquinas
  probe:                              # só recebe tráfego se responder
    httpGet: { path: /saude, port: 8080 }
    periodSeconds: 5
```

## Passo 2: gere os arquivos da máquina

```bash
kubectl create namespace legado
kubectl create serviceaccount estoque -n legado
istioctl x workload entry configure -f estoque.yaml -o para-a-maquina \
  --clusterID Kubernetes --ingressIP 203.0.113.20 --autoregister
ls para-a-maquina
```

```text saída
Warning: a security token for namespace "legado" and service account "estoque" has been generated and stored at "para-a-maquina/istio-token"
Configuration generation into directory para-a-maquina was successful
cluster.env
hosts
istio-token
mesh.yaml
root-cert.pem
```

O `203.0.113.20` é um endereço de exemplo: ali vai o do gateway por onde a máquina alcança o istiod.

| Arquivo | O que é |
| --- | --- |
| `cluster.env` | Quem ela é: namespace, conta, rede |
| `istio-token` | Um token curto, para pedir o primeiro certificado |
| `mesh.yaml` | Onde está o istiod |
| `root-cert.pem` | A raiz em que ela deve confiar |
| `hosts` | O nome do istiod apontando para o gateway |

```bash
cat para-a-maquina/hosts
grep -E 'NAMESPACE|SERVICE_ACCOUNT|NETWORK' para-a-maquina/cluster.env
```

```text saída
203.0.113.20 istiod.istio-system.svc
ISTIO_META_NETWORK='rede-das-maquinas'
ISTIO_NAMESPACE='legado'
POD_NAMESPACE='legado'
SERVICE_ACCOUNT='estoque'
```

O token vale uma hora. Gere e copie no mesmo dia, por um caminho seguro: enquanto vale, ele **é** a máquina.

## Passo 3: instale na máquina

Esta parte vem da documentação do projeto: o laboratório daqui não tem uma máquina virtual de verdade.

```bash
curl -LO https://blob.istio.io/istio-release/releases/1.32.2/deb/istio-sidecar.deb
sudo dpkg -i istio-sidecar.deb
sudo mkdir -p /etc/certs /var/run/secrets/tokens
sudo cp root-cert.pem /etc/certs/root-cert.pem
sudo cp istio-token /var/run/secrets/tokens/istio-token
sudo cp cluster.env /var/lib/istio/envoy/cluster.env
sudo cp mesh.yaml /etc/istio/config/mesh
cat hosts | sudo tee -a /etc/hosts
sudo systemctl start istio
```

Antes de ligar, entregue essas pastas ao usuário `istio-proxy`, como manda o guia oficial.

**O que acontece quando ela liga**

```fluxo
O agente chama o istiod pelo gateway leste-oeste
Mostra o token e recebe um certificado
Com o registro automático, nasce um WorkloadEntry
A verificação de saúde passa, e ela entra na lista
O certificado se renova sozinho dali em diante
```

O registro automático está em fase **alfa**.

## O que muda em relação a um pod

| | Pod | Máquina |
| --- | --- | --- |
| Quem instala o proxy | O Istio, na criação | Você, em cada máquina |
| Quem atualiza | Reiniciar o Deployment | Você, com o pacote novo |
| Se morre | O Kubernetes cria outro | Alguém precisa olhar |
| Achar o istiod | DNS do cluster | O arquivo `hosts` e um gateway |
| Relógio | Certo | Confira: hora errada invalida o certificado |

> [!nao] Uma máquina é uma dívida
>
> Cada uma é um proxy fora do ciclo de atualização do cluster. Anote quais são, ponha a versão delas em um painel e trate como passagem, com data para virar pod ou para sair.

> [!atencao] A colega que atende de casa
>
> O mesmo proxy, instalado como pacote, com token, raiz e o endereço do istiod. Antes de instalar, veja se um registro simples já resolve.
