> [!definicao]
>
> Cada nuvem tem a sua **collection**: `amazon.aws`, `google.cloud` e `azure.azcollection`. Os módulos chamam a **API** da nuvem, e por isso rodam no `localhost`. Criada a máquina, vem o **pós-provisionamento**: entrar nela e configurar.

> [!analogia] Alugar o ponto e montar a loja
>
> Primeiro você assina o contrato com a **imobiliária** (a API da nuvem). Ela entrega o endereço e a chave. Só então você **vai até lá** montar a loja (SSH). E espera o eletricista ligar a luz antes de entrar carregando a geladeira.

```animacao
alugar-e-montar-ansible
```

## Criar e configurar numa receita só

```yaml nuvem.yml
- name: Alugar o ponto
  hosts: localhost
  gather_facts: false
  module_defaults:
    group/aws:
      region: sa-east-1
  tasks:
    - name: O grupo de segurança existe
      amazon.aws.ec2_security_group:
        name: loja-web
        description: Portas da loja
        rules:
          - { proto: tcp, ports: [443], cidr_ip: 0.0.0.0/0 }
          - { proto: tcp, ports: [22], cidr_ip: 203.0.113.0/24 }
      register: grupo

    - name: A máquina existe
      amazon.aws.ec2_instance:
        name: loja-web-1
        instance_type: t3.micro
        image_id: "{{ imagem }}"
        key_name: loja
        security_groups: ["{{ grupo.group_id }}"]
        wait: true
        tags:
          papel: web
          ambiente: producao
      register: maquina

    - name: Ela entra no inventário desta execução
      ansible.builtin.add_host:
        name: "{{ maquina.instances[0].tags.Name }}"
        groups: recem_criadas
        ansible_host: "{{ maquina.instances[0].public_ip_address }}"
      changed_when: false

- name: Mostrar o que entrou no inventário
  hosts: recem_criadas
  gather_facts: false
  tasks:
    - name: Quem sou eu
      ansible.builtin.debug:
        msg: "{{ inventory_hostname }}, pronta para configurar"
```

```bash
ansible-playbook nuvem.yml -e @imagem.yml
ansible-playbook nuvem.yml -e @imagem.yml | grep ok=
```

```text
TASK [O grupo de segurança existe] ***
changed: [localhost]
TASK [A máquina existe] ***
changed: [localhost]
TASK [Ela entra no inventário desta execução] ***
ok: [localhost]
TASK [Quem sou eu] ***
ok: [loja-web-1] =>
    msg: loja-web-1, pronta para configurar
localhost                  : ok=3    changed=2    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
loja-web-1                 : ok=1    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
localhost                  : ok=3    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
loja-web-1                 : ok=1    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
```

O exemplo rodou contra o **moto**, um programa que imita a API da AWS para testes. Na nuvem de verdade, o segundo play começaria assim:

```yaml
- name: Montar a loja
  hosts: recem_criadas
  gather_facts: false
  tasks:
    - name: Esperar o SSH responder
      ansible.builtin.wait_for_connection:
        timeout: 300

    - name: Agora sim, colher a ficha
      ansible.builtin.setup:
```

O `gather_facts: false` é obrigatório aqui: a coleta automática tentaria entrar antes de a máquina ligar.

## As três nuvens

| | AWS | Google Cloud | Azure |
| --- | --- | --- | --- |
| Collection | `amazon.aws` | `google.cloud` | `azure.azcollection` |
| Máquina | `ec2_instance` | `gcp_compute_instance` | `azure_rm_virtualmachine` |
| Arquivos | `s3_bucket` | `gcp_storage_bucket` | `azure_rm_storageaccount` |
| Credencial na sua máquina | Perfil do `aws` | *Application default* | `az login` |
| Credencial no CI | Papel com OIDC | *Workload identity* | Identidade federada |
| Biblioteca | `boto3` | `google-auth` | Lista própria, no `requirements.txt` da collection |

Prefira sempre a credencial **temporária**. Chave fixa vaza e continua valendo.

## Receber do Terraform

O [caminho mais comum](/conceitos/ansible-ou-terraform): o Terraform cria, o Ansible configura. A ponte são os **outputs**:

```hcl infra/main.tf
output "servidores" {
  value = {
    web1 = "web"
    db1  = "banco"
  }
}

output "dominio" {
  value = "loja.exemplo.com"
}
```

```yaml ponte.yml
- name: Ler o que o Terraform criou
  hosts: localhost
  gather_facts: false
  tasks:
    - name: Pedir os outputs
      ansible.builtin.command:
        cmd: terraform -chdir=infra output -json
      register: saida
      changed_when: false

    - name: Pôr cada servidor no seu grupo
      ansible.builtin.add_host:
        name: "{{ item.key }}"
        groups: "tf_{{ item.value }}"
        dominio: "{{ (saida.stdout | from_json).dominio.value }}"
      loop: "{{ (saida.stdout | from_json).servidores.value | dict2items }}"
      changed_when: false

- name: Configurar o que é web
  hosts: tf_web
  gather_facts: false
  tasks:
    - name: Usar um valor que veio do Terraform
      ansible.builtin.debug:
        msg: "{{ inventory_hostname }} atende {{ dominio }}"
```

```bash
ansible-playbook ponte.yml
```

```text
    msg: web1 atende loja.exemplo.com
```

Aqui, os outputs têm valores fixos, só para mostrar a ponte. Num projeto, eles vêm dos recursos criados.

| Ponte | Quando |
| --- | --- |
| `terraform output -json` | Poucos valores: domínio, nome do banco |
| [Inventário dinâmico](/conceitos/inventario-dinamico) por etiqueta | Lista de máquinas. É a mais robusta |
| Collection `cloud.terraform` | Rodar o Terraform de dentro do playbook, ou ler o estado como inventário |

> [!nao] Um erro comum
>
> Criar máquinas com `count` e **sem nome**, ou com nome que muda. O módulo não acha a que já existe e cria outra. Rodou três vezes, tem três máquinas na conta. O nome é a identidade.

> [!atencao] Apagar também se planeja
>
> Tudo o que a receita cria deve ter uma etiqueta comum, como `projeto: loja`. Com ela, uma segunda receita, com `state: absent`, acha e desfaz tudo. Sem ela, o esquecido vira cobrança todo mês.
