> [!definicao]
>
> Um projeto Ansible cresce depressa. Uma **arrumação combinada** diz onde fica cada coisa: o que muda por ambiente, o que é receita, o que é peça reutilizável e o que é teste.

> [!analogia] A cozinha com tudo no lugar
>
> Numa cozinha profissional, o sal fica sempre no mesmo canto. No sábado cheio, ninguém abre dez gavetas. Um cozinheiro que chega de outra casa da rede acha o sal **de olhos fechados**, porque todas são arrumadas igual.

```animacao
cozinha-arrumada-ansible
```

## Uma arrumação que aguenta crescer

```arvore
infra
├── ansible.cfg
├── requirements.yml
├── requirements.txt
├── README.md
├── inventarios
│   ├── homologacao
│   │   ├── hosts.yml
│   │   ├── group_vars
│   │   └── host_vars
│   └── producao
│       ├── hosts.yml
│       ├── group_vars
│       └── host_vars
├── playbooks
│   ├── site.yml
│   ├── web.yml
│   ├── banco.yml
│   └── manutencao
│       └── reiniciar.yml
├── roles
│   ├── base
│   ├── nginx
│   └── loja
├── filter_plugins
└── tests
```

| Pergunta | Lugar |
| --- | --- |
| Muda entre teste e produção? | `inventarios/<ambiente>/group_vars` |
| É igual em toda parte, mas alguém pode trocar? | `defaults` da role |
| É uma sequência de passos? | `playbooks` |
| É uma peça reutilizável? | `roles` |
| É usada por **outros** repositórios? | Uma [collection](/conceitos/criar-uma-collection) à parte |

## Playbooks por assunto

O `site.yml` descreve a casa inteira e só chama os outros:

```yaml playbooks/web.yml
- name: Servidores web
  hosts: web
  gather_facts: false
  tasks:
    - name: Mostrar o ambiente
      ansible.builtin.debug:
        msg: "{{ inventory_hostname }} em {{ ambiente }}"
```

```yaml playbooks/site.yml
- name: Web
  ansible.builtin.import_playbook: web.yml
```

```yaml inventarios/homologacao/hosts.yml
web:
  hosts:
    web1:
```

```yaml inventarios/homologacao/group_vars/all.yml
ambiente: homologação
```

```yaml inventarios/producao/hosts.yml
web:
  hosts:
    web2:
```

```yaml inventarios/producao/group_vars/all.yml
ambiente: produção
```

```bash
ansible-playbook -i inventarios/homologacao playbooks/site.yml
ansible-playbook -i inventarios/producao playbooks/site.yml
```

```text
    msg: web1 em homologação
    msg: web2 em produção
```

A mesma receita, dois mundos. O que os separa é **uma pasta**.

## O ansible.cfg da raiz

```ini
[defaults]
inventory = inventarios/homologacao
roles_path = roles
collections_path = collections
filter_plugins = filter_plugins
callback_result_format = yaml
```

O padrão aponta para a homologação. Produção exige escrever o caminho, e esse atrito é proposital.

## Nomes

| Coisa | Regra | Exemplo |
| --- | --- | --- |
| Role | Minúsculas e `_`, um assunto | `backup_banco` |
| Variável de role | Prefixo com o nome da role | `nginx_porta` |
| Variável secreta | Prefixo `vault_` | `vault_banco_senha` |
| Tarefa | Frase com maiúscula, que diz o estado | “O nginx está instalado” |
| Grupo | Sem hífen | `sao_paulo` |

## O README que ajuda

Quatro respostas bastam: como **instalar**, como **ensaiar**, como **aplicar** e **quem** procurar.

```bash
pip install -r requirements.txt
ansible-galaxy install -r requirements.yml
ansible-playbook playbooks/site.yml --check --diff
```

## O que não vai para o Git

```text .gitignore
.venv/
collections/
*.retry
.facts/
.vault-senha
```

O arquivo [cifrado pelo Vault](/conceitos/ansible-vault) **vai** para o Git. A senha que o abre, **nunca**.

> [!sim] Um repositório ou vários?
>
> Comece com **um**, com inventário, playbooks e roles juntos: uma mudança cabe num commit só. Separe uma role ou collection quando outra equipe passar a usá-la.

> [!nao] Um erro comum
>
> Duplicar playbooks por ambiente: `web-prod.yml` e `web-homolog.yml`. Em um mês eles são diferentes, e o teste em homologação deixa de provar qualquer coisa. A receita é uma só, e quem muda são os **valores**.

> [!atencao] Repositório de infraestrutura também se revisa
>
> Quem altera um playbook altera servidores. Proteja a `main`, exija revisão e rode o [lint no CI](/conceitos/pipeline-do-ansible). O histórico do Git vira o registro de quem mudou o quê, e por quê.
