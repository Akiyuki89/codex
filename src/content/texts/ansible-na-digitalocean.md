> [!definicao]
>
> O [Ansible](/conceitos/o-que-e-ansible) entra por SSH em várias máquinas e as deixa do jeito descrito em um arquivo. Na DigitalOcean, ele ganha um poder a mais: **perguntar à nuvem** quais [Droplets](/conceitos/droplets) existem, em vez de depender de uma lista escrita à mão.

> [!analogia] A lista de presença
>
> A professora não trabalha com a lista do ano passado. Ela faz a **chamada** todo dia: quem está na sala hoje? Aluno novo entra na hora; quem saiu some. A tarefa vai para **quem respondeu presente**, e a turma é dividida pela cor do crachá, que aqui é a tag.

```animacao
lista-de-presenca-digitalocean
```

## Quem faz o quê

| Trabalho | Ferramenta |
| --- | --- |
| Criar Droplet, VPC, firewall, banco | [Terraform](/conceitos/terraform-na-digitalocean) |
| Configuração mínima da primeira partida | [cloud-init](/conceitos/cloud-init-na-digitalocean) |
| Pacotes, usuários, Nginx, atualizações | Ansible |

O Ansible também sabe criar Droplets, mas não guarda estado. Para montar e desmontar ambientes, o Terraform leva vantagem. A comparação completa está em [Ansible ou Terraform](/conceitos/ansible-ou-terraform).

## Instalar

```yaml requirements.yml
collections:
  - name: digitalocean.cloud
    version: ">=1.9.0"
```

```bash
python3 -m pip install ansible-core pydo azure-core
ansible-galaxy collection install -r requirements.yml
export DIGITALOCEAN_TOKEN="$TOKEN_SO_DE_LEITURA"
```

Para o inventário, um token com leitura de Droplets é suficiente.

## A lista que se faz sozinha

```yaml inventario/droplets.yml
plugin: digitalocean.cloud.droplets
api_filters:
  tag_name: producao
attributes:
  - id
  - networks
  - region
  - tags
compose:
  ansible_host: networks.v4 | selectattr("type", "eq", "public") | map(attribute="ip_address") | first
keyed_groups:
  - key: do_tags
    prefix: tag
    separator: "_"
  - key: region.slug
    prefix: regiao
    separator: "_"
```

O nome do arquivo precisa terminar em `droplets.yml`, `digitalocean.yml`, `do.yml`, `cloud.yml` ou `inventory.yml`; com outro nome, a coleção não o reconhece. A tag `web` vira o grupo `tag_web`. O campo `tags` da DigitalOcean chega como `do_tags`, porque `tags` já tem outro sentido no Ansible.

```bash
ansible-inventory -i inventario/droplets.yml --graph
ansible tag_web -i inventario/droplets.yml -m ansible.builtin.ping -u ana
```

Se você entra pela [rede privada](/conceitos/vpc-na-digitalocean), troque `"public"` por `"private"`.

## Configurar todos

```yaml web.yml
- name: Servidores web
  hosts: tag_web
  remote_user: ana
  become: true
  serial: 1

  tasks:
    - name: Nginx instalado
      ansible.builtin.apt:
        name: nginx
        state: present
        update_cache: true
        cache_valid_time: 3600

    - name: Página de saúde
      ansible.builtin.copy:
        content: "ok\n"
        dest: /var/www/html/saude
        mode: "0644"

    - name: Nginx ligado
      ansible.builtin.service:
        name: nginx
        state: started
        enabled: true

    - name: Responde
      ansible.builtin.uri:
        url: http://127.0.0.1/saude
      register: saude
      retries: 5
      delay: 2
      until: saude is success
```

`serial: 1` faz uma máquina por vez: se a primeira quebrar, as outras seguem de pé.

```bash
ansible-playbook -i inventario/droplets.yml web.yml --check --diff
ansible-playbook -i inventario/droplets.yml web.yml
```

## E os que nascem sozinhos?

Um [autoscale pool](/conceitos/autoscale-pools) cria Droplets sem avisar o Ansible. Para eles, use o Ansible para preparar **uma** máquina, tire um [snapshot](/conceitos/snapshots-na-digitalocean) e faça o pool nascer dele. Quem nasce já nasce pronto.

> [!atencao] Lista vazia não é erro
>
> Sem Droplet com aquela tag, o Ansible termina bem e não faz nada. Confira com `--graph` antes. Isso acontece também quando o token é de outro time.

> [!nao] Coleção antiga
>
> Muitos tutoriais usam `community.digitalocean`. Os nomes dos módulos e das opções são outros. Em projeto novo, use `digitalocean.cloud`.
