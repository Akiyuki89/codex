> [!definicao]
>
> Esta é a **cola** dos comandos: abra, ache a linha, copie. Cada parte aponta para o artigo que explica.

> [!analogia] O adesivo na geladeira
>
> Telefone do gás, dia do lixo, senha da visita. Ninguém decora. Todo mundo **sabe onde está**.

## A família

| Comando | Serve para |
| --- | --- |
| `ansible` | Uma [tarefa rápida](/conceitos/comandos-ad-hoc) |
| `ansible-playbook` | Rodar [receitas](/conceitos/playbooks-do-ansible) |
| `ansible-inventory` | Ver o [inventário](/conceitos/inventario-do-ansible) como o Ansible o entende |
| `ansible-doc` | Documentação de módulos e plugins |
| `ansible-galaxy` | [Collections](/conceitos/collections-do-ansible) e [roles](/conceitos/roles-no-ansible) |
| `ansible-vault` | [Segredos cifrados](/conceitos/ansible-vault) |
| `ansible-config` | Os [ajustes](/conceitos/ansible-cfg) em vigor |
| `ansible-pull` | O servidor busca e aplica a própria receita |
| `ansible-lint` | [Revisar](/conceitos/ansible-lint) sem executar |
| `molecule` | [Testar roles](/conceitos/molecule) |

## Começar

```bash
pipx install --include-deps ansible          # instalar
ansible --version                            # versão, Python e ansible.cfg em uso
ansible all -m ansible.builtin.ping          # todos respondem?
ansible-inventory --graph                    # a árvore de grupos
ansible-inventory --host web1                # as variáveis de um servidor
```

## Tarefa rápida

```bash
ansible web -a "uptime"                                            # comando
ansible web -b -m ansible.builtin.apt -a "name=curl state=present" # módulo, como root
ansible web1 -m ansible.builtin.setup -a "filter=ansible_mem*"     # facts
ansible 'web:!web2' -m ansible.builtin.ping                        # todos do web, menos um
```

## Rodar uma receita

```bash
ansible-playbook site.yml                        # aplicar
ansible-playbook site.yml --check --diff         # ensaiar e ver as diferenças
ansible-playbook site.yml --syntax-check         # só conferir a escrita
ansible-playbook site.yml --list-hosts           # em quem vai rodar
ansible-playbook site.yml --list-tasks           # o que vai rodar
```

| Opção | Faz |
| --- | --- |
| `-i inventarios/producao` | Escolhe o inventário |
| `-l web1`, `--limit web1` | Só estes servidores |
| `-t config`, `--tags config` | Só [estas etiquetas](/conceitos/tags-e-recortes-no-ansible) |
| `--skip-tags lento` | Tudo, menos estas |
| `-e versao=1.4` | Variável extra, que [ganha de todas](/conceitos/precedencia-de-variaveis-no-ansible) |
| `-e @valores.yml` | Variáveis de um arquivo |
| `-b` | [Virar administrador](/conceitos/become-no-ansible) |
| `-K` | Perguntar a senha do `sudo` |
| `-u chef` | Entrar com este usuário |
| `-f 20` | Vinte servidores [ao mesmo tempo](/conceitos/paralelismo-no-ansible) |
| `-v`, `-vvv` | Mais [detalhes](/conceitos/depurar-playbooks) |
| `--start-at-task "Nome"` | Começar do meio |
| `--step` | Perguntar antes de cada tarefa |
| `--force-handlers` | Rodar os handlers mesmo com falha |

## Escolher servidores

| Padrão | Quem |
| --- | --- |
| `all` | Todos |
| `web:banco` | Os dois grupos |
| `web:&recife` | Quem está nos dois |
| `web:!web2` | Web, menos um |
| `web[0]` | O primeiro |
| `web*` | Pelo começo do nome |

O `!` e o `&` têm significado no terminal: use **aspas simples**.

## Segredos

```bash
ansible-vault create segredos.yml                # criar cifrado
ansible-vault edit segredos.yml                  # editar sem deixar rastro aberto
ansible-vault view segredos.yml                  # só ler
ansible-vault encrypt segredos.yml               # cifrar um arquivo que existe
ansible-vault rekey segredos.yml                 # trocar a senha do cofre
ansible-vault encrypt_string --stdin-name senha  # cifrar um valor só
ansible-playbook site.yml --ask-vault-pass       # rodar perguntando a senha
ansible-playbook site.yml --vault-id prod@.senha # rodar com a senha de um arquivo
```

## Collections e roles

```bash
ansible-galaxy collection install -r requirements.yml   # tudo o que o projeto pede
ansible-galaxy collection install community.docker:5.4.1
ansible-galaxy collection list                          # o que tenho e onde
ansible-galaxy role init roles/nginx                    # esqueleto de role
ansible-galaxy collection init cantina.base             # esqueleto de collection
ansible-galaxy collection build                         # empacotar
```

## Documentação e ajustes

```bash
ansible-doc ansible.builtin.copy        # a ficha completa
ansible-doc -s ansible.builtin.copy     # um trecho pronto para colar
ansible-doc -l community.docker         # os módulos de uma collection
ansible-doc -t filter -l                # outros tipos: filter, lookup, callback...
ansible-config dump --only-changed      # o que você mudou, e em que arquivo
```

## Revisar e testar

```bash
ansible-lint                            # revisar o projeto
ansible-lint --fix                      # consertar o que der
molecule converge                       # criar e aplicar
molecule verify                         # conferir
molecule test                           # o ciclo inteiro
```

## Ler o resumo final

| Palavra | Quer dizer |
| --- | --- |
| `ok` | Já estava certo, ou só foi lido |
| `changed` | Foi alterado agora |
| `unreachable` | [Não cheguei](/conceitos/erros-comuns-do-ansible) ao servidor |
| `failed` | Cheguei, e a tarefa falhou |
| `skipped` | O `when` disse não |
| `rescued` | Falhou, e o [`rescue`](/conceitos/erros-no-ansible) tratou |
| `ignored` | Falhou, e alguém mandou ignorar |

> [!atencao] O comando que evita arrependimento
>
> Antes de produção, três comandos na ordem: `--list-hosts`, `--check --diff` e, enfim, sem nada. O primeiro leva dois segundos e já salvou muita gente de rodar no ambiente errado.
