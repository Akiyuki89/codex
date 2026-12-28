> [!definicao]
>
> Um **cluster** é um grupo de máquinas que trabalha como uma só. Este projeto põe uma loja inteira nele e provoca o pior dia do ano: gente demais, versão nova no ar e uma máquina que some.

> [!analogia] O posto no dia da vacinação
>
> Num dia comum, duas enfermeiras bastam. No dia da campanha a fila dobra a esquina. O posto que se preparou chamou reforço **antes** de abrir, tem senha para quem chega, tira gente do arquivo para atender e continua funcionando quando uma enfermeira passa mal.

```animacao
posto-na-campanha-kubernetes
```

## A loja Pião

| Peça | Trabalho |
| --- | --- |
| `loja` | Mostra os brinquedos, calcula o frete da sacola e vende |
| `embalador` | Pega cada compra e imprime a etiqueta, sem pressa |
| `banco` | PostgreSQL, com o estoque e as compras |
| `traefik` | O porteiro: recebe da rua e escolhe uma cópia da loja |
| KEDA e metrics-server | Medem e decidem quantas cópias ligar |

## Os cinco perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| O pico | O reforço chega depois que os clientes foram embora | Medida honesta, folga e equipe chamada antes |
| O estoque disputado | Vender 60 unidades de 50 | Uma ida ao banco, com trava e chave por compra |
| A atualização | Pedidos caem em cópia que já fechou | Banco antes, espera no fim e volta automática |
| As quedas | Uma máquina some e leva um terço dos clientes | Cópias espalhadas, prazos curtos, nova tentativa |
| A fila dos bastidores | Mil compras sem etiqueta, ou máquinas paradas à toa | Embalador que escala pela fila, até zero |

## As pastas

```arvore
piao/
├── cluster/
│   ├── laboratorio/  # as quatro máquinas de mentira
│   └── plataforma/  # porteiro, medidores e prioridades
├── piao/
│   ├── base/  # a loja, sem saber de ambiente
│   └── ambientes/
│       ├── laboratorio/
│       ├── producao/
│       └── ingenuo/  # só para comparar
├── loja/  # o programa, em Node.js
├── medir/
├── testes/
├── preparar.sh  # sorteia as senhas
└── publicar.sh  # põe uma versão no ar
```

## O laboratório

```yaml cluster/laboratorio/kind.yaml
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
name: codex-piao
networking:
  apiServerAddress: 127.0.0.1
  apiServerPort: 31443
nodes:
  - role: control-plane
    kubeadmConfigPatches: # memória curta: o coletor de lixo da API passa mais vezes
      - "kind: ClusterConfiguration\napiServer: { extraEnvs: [{ name: GOGC, value: '40' }] }"
    extraPortMappings:
      - { containerPort: 31080, hostPort: 31080, listenAddress: 127.0.0.1 }
  - role: worker
    labels: { topology.kubernetes.io/zone: zona-a }
    kubeadmConfigPatches: [&maquina-pequena "kind: JoinConfiguration\nnodeRegistration: { kubeletExtraArgs: [{ name: system-reserved, value: 'cpu=RESERVA_CPU,memory=RESERVA_MEMMi' }] }"]
  - role: worker
    labels: { topology.kubernetes.io/zone: zona-b }
    kubeadmConfigPatches: [*maquina-pequena]
  - role: worker
    labels: { topology.kubernetes.io/zone: zona-c }
    kubeadmConfigPatches: [*maquina-pequena]
```

```bash cluster/laboratorio/ligar.sh
#!/usr/bin/env bash
# Quatro máquinas de mentira neste computador, com 3 GB no total.
set -euo pipefail
cd "$(dirname "$0")"
nome=codex-piao; export KUBECONFIG=$PWD/kubeconfig KIND_EXPERIMENTAL_DOCKER_NETWORK=$nome
docker network inspect "$nome" >/dev/null 2>&1 || docker network create --label codex=lab --subnet 10.231.0.0/24 "$nome" >/dev/null
# Cada máquina enxerga o computador inteiro. Reservar o excesso deixa 2 processadores e 420 MB para os Pods.
read -r cpus memoria < <(docker info --format '{{.NCPU}} {{.MemTotal}}')
sed "s/RESERVA_CPU/$((cpus - 2))/; s/RESERVA_MEM/$((memoria / 1048576 - 420))/" kind.yaml |
  kind create cluster --config - --image "${IMAGEM_DO_NO:-kindest/node:v1.37.0}"
# Cada máquina com os seus processadores. Precisa de 10 no computador; com menos, troque --cpuset-cpus por --cpus
docker update --cpuset-cpus 0-3 --memory 1650m --memory-swap 1650m "$nome-control-plane" >/dev/null
docker update --cpuset-cpus 4-5 --memory 470m --memory-swap 470m "$nome-worker" >/dev/null
docker update --cpuset-cpus 6-7 --memory 470m --memory-swap 470m "$nome-worker2" >/dev/null
docker update --cpuset-cpus 8-9 --memory 470m --memory-swap 470m "$nome-worker3" >/dev/null
kubectl wait --for=condition=Ready nodes --all --timeout=90s >/dev/null
kubectl get nodes -L topology.kubernetes.io/zone
```

O [kind](/conceitos/cluster-local-com-kind) faz cada “máquina” ser um contêiner. As três que trabalham ficam em zonas diferentes, com 2 processadores e 470 MB cada. Máquina pequena é de propósito: falta lugar logo, e os problemas aparecem.

Você precisa de Docker com uns 4 GB livres, `kind`, `kubectl` e `jq`.

## Subir tudo

```bash preparar.sh
#!/usr/bin/env bash
# Sorteia as senhas do laboratório. Elas não vão para o Git.
set -euo pipefail
umask 077
pasta="$(dirname "$0")/piao/ambientes/laboratorio/segredos"; mkdir -p "$pasta"
for papel in dono loja embalador medidor; do
  [[ -s $pasta/$papel.env ]] || printf 'BANCO_USUARIO=%s\nBANCO_SENHA=%s\n' "$papel" "$(openssl rand -hex 24)" >"$pasta/$papel.env"
done
```

```bash
chmod +x *.sh */*.sh cluster/*/*.sh
cluster/laboratorio/ligar.sh
export KUBECONFIG=$PWD/cluster/laboratorio/kubeconfig
kubectl config current-context        # confira: kind-codex-piao
cluster/plataforma/instalar.sh
docker build -t piao/loja:1 --build-arg VERSAO=1 loja
docker build -t piao/loja:2 --build-arg VERSAO=2 loja
kind load docker-image piao/loja:1 piao/loja:2 --name codex-piao
./preparar.sh
./publicar.sh laboratorio 1
curl 'http://127.0.0.1:31080/sacola?item=1x3&item=20x2'
```

```text
{"produtos":10540,"entrega":1600,"total":12140}
```

O `KUBECONFIG` próprio é um cinto de segurança. O laboratório nunca se mistura com o cluster do trabalho.

## Aonde queremos chegar

O mesmo programa, na mesma máquina, com dois jeitos de escrever os manifestos:

| O dia ruim | Jeito comum | Este projeto |
| --- | --- | --- |
| O público salta de 120 para 1.200 pedidos por segundo | 50% a 60% de erros no primeiro minuto | 1% a 14% |
| O mesmo salto, com hora marcada | Não medimos | 0,03% |
| Uma versão nova entra no meio do movimento | 246 a 1.156 pedidos perdidos | 0 a 12 |
| Uma máquina some | 42% de erros em dois minutos e meio | 1% a 2% |
| O banco reinicia | Não medimos | A vitrine não falha. As compras esperam uns 5 segundos |

O salto de dez vezes **ainda machuca** o projeto. Nenhum escalador é instantâneo, e os números não escondem isso.

> [!atencao] Um computador não é um datacenter
>
> As quatro máquinas dividem o mesmo processador, a mesma memória e a mesma tomada. O laboratório prova que a **lógica** funciona: quem escala, quem espera, quem assume. Não prova quantos clientes a sua nuvem aguenta. Para isso, repita a medição lá.
