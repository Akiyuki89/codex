> [!definicao]
>
> O **inventário dinâmico** é uma lista de servidores montada **na hora**, por um **plugin de inventário** que consulta a nuvem. Máquinas nascem e morrem todos os dias, e o arquivo escrito à mão envelhece antes do almoço.

> [!analogia] A lista de chamada e a catraca
>
> Numa excursão, a lista impressa de ontem já está errada: dois faltaram, e um entrou de última hora. A **catraca** do ônibus sabe quem está lá dentro **agora**, e o crachá de cada um diz a turma. O inventário dinâmico pergunta à catraca e lê o crachá.

```animacao
catraca-e-cracha-ansible
```

## AWS

O arquivo **precisa** terminar em `aws_ec2.yml`. É assim que o Ansible sabe qual plugin usar:

```yaml producao.aws_ec2.yml
plugin: amazon.aws.aws_ec2
regions:
  - sa-east-1
filters:
  tag:ambiente: producao
  instance-state-name: running
hostnames:
  - tag:Name
keyed_groups:
  - key: ec2_tags.papel
    prefix: ""
    separator: ""
  - key: placement.availability_zone
    prefix: zona
compose:
  ansible_host: private_ip_address
```

| Chave | Faz |
| --- | --- |
| `filters` | Só traz máquinas com estas etiquetas e neste estado |
| `hostnames` | De onde vem o nome de cada servidor |
| `keyed_groups` | Cria **um grupo para cada valor** encontrado |
| `compose` | Cria variáveis a partir dos dados da máquina |

```bash
ansible-inventory -i producao.aws_ec2.yml --graph
```

```text
@all:
  |--@ungrouped:
  |--@aws_ec2:
  |  |--loja-db-1
  |  |--loja-web-2
  |  |--loja-web-1
  |--@banco:
  |  |--loja-db-1
  |--@zona_sa_east_1a:
  |  |--loja-db-1
  |  |--loja-web-1
  |--@web:
  |  |--loja-web-2
  |  |--loja-web-1
  |--@zona_sa_east_1c:
  |  |--loja-web-2
```

Ninguém escreveu esses grupos. `web` e `banco` saíram da etiqueta `papel`, e as zonas saíram dos dados da máquina. Havia uma quarta máquina, de homologação, e o filtro a deixou de fora. (O plugin também avisa que a variável antiga, `tags`, vai sair. Use `ec2_tags`, como aqui.)

O plugin usa a biblioteca `boto3` e as mesmas credenciais do comando `aws`. Basta permissão para **listar** máquinas.

## Google Cloud e Azure

A ideia é igual, e mudam o nome do arquivo e as chaves:

```yaml loja.gcp.yml
plugin: google.cloud.gcp_compute
projects:
  - minha-loja
auth_kind: application
filters:
  - status = RUNNING
  - labels.ambiente = producao
hostnames:
  - name
keyed_groups:
  - key: labels.papel
    prefix: ""
    separator: ""
```

```yaml loja.azure_rm.yml
plugin: azure.azcollection.azure_rm
auth_source: auto
include_vm_resource_groups:
  - loja-producao
keyed_groups:
  - key: tags.papel
    prefix: ""
    separator: ""
```

O Google chama as etiquetas de *labels*. No Azure, o arquivo termina em `azure_rm.yml`, e no Google, em `gcp.yml`.

## Guardar a resposta

Perguntar à nuvem leva tempo e consome [limite de chamadas](/conceitos/ansible-mais-rapido). O cache guarda a resposta por alguns minutos. Acrescente ao arquivo do plugin:

```yaml
cache: true
cache_plugin: ansible.builtin.jsonfile
cache_connection: ~/.cache/ansible-inventario
cache_timeout: 300
```

Criou uma máquina e ela não apareceu? É o cache. Force a releitura com `--flush-cache`.

## Grupos a partir de variáveis

O plugin **`constructed`** não fala com nuvem nenhuma. Ele olha as variáveis que já existem e cria grupos novos. Ponha os arquivos numa pasta, com números, porque a leitura segue a ordem alfabética:

```yaml frota/10-hosts.yml
all:
  hosts:
    web1: { memoria_gb: 32 }
    web2: { memoria_gb: 4 }
    db1: { memoria_gb: 64 }
```

```yaml frota/20-grupos.yml
plugin: ansible.builtin.constructed
strict: true
groups:
  maquina_grande: memoria_gb >= 32
```

```bash
ansible-inventory -i frota --graph
```

```text
@all:
  |--@ungrouped:
  |  |--web2
  |--@maquina_grande:
  |  |--web1
  |  |--db1
```

## Cada ambiente na sua lista

> [!sim] Filtre na origem
>
> Tenha um arquivo por ambiente, cada um com o seu `filters`, e credenciais que só enxergam aquela conta. Um erro de digitação no comando não alcança o que a credencial não vê.

> [!nao] Um erro comum
>
> Deixar `filters` de fora. Sem filtro, entram na lista **todas** as máquinas da conta, inclusive as do outro time.

> [!atencao] A etiqueta virou parte da infraestrutura
>
> Se o grupo nasce da etiqueta `papel`, uma máquina sem etiqueta fica **invisível** para o Ansible, sem erro. Faça o Terraform exigir a etiqueta e confira o `--graph` depois de criar.
