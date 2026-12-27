> [!definicao]
>
> Um segredo bem guardado ainda pode **vazar pela saída**: um `-v`, um erro, um `debug` esquecido, o log do CI. O Ansible tem duas defesas: a **máscara automática**, que troca valores conhecidos por `$REDACTED$`, e o **`no_log`**, que esconde o resultado inteiro de uma tarefa.

> [!analogia] A tarja preta no jornal
>
> O jornal publica o documento, mas passa uma **tarja preta** sobre o nome da testemunha. O editor só cobre os nomes que **conhece**. Se ninguém avisou que “o vizinho do 12” também é segredo, o apelido sai impresso.

```animacao
tarja-preta-ansible
```

## A máscara automática

```yaml mascara.yml
- name: Ver a tarja em ação
  hosts: web1
  gather_facts: false
  vars_prompt:
    - name: senha
      prompt: Senha
      private: true
  vars:
    apelido: vizinho-do-12
  tasks:
    - name: Segredo que o Ansible conhece
      ansible.builtin.debug:
        msg: "a senha é {{ senha_cofre }}"

    - name: Segredo que ele não conhece
      ansible.builtin.debug:
        msg: "o token é {{ apelido }}"

    - name: Apresentar o segredo a ele
      ansible.builtin.set_fact:
        token: "{{ apelido | register_secret }}"

    - name: Agora ele conhece
      ansible.builtin.debug:
        msg: "o token é {{ apelido }}"
```

```bash
ansible-playbook mascara.yml -e @cofre.yml --ask-vault-pass
```

```text
TASK [Segredo que o Ansible conhece] ***
ok: [web1] =>
    msg: a senha é $REDACTED$
TASK [Segredo que ele não conhece] ***
ok: [web1] =>
    msg: o token é vizinho-do-12
TASK [Apresentar o segredo a ele] ***
ok: [web1]
TASK [Agora ele conhece] ***
ok: [web1] =>
    msg: o token é $REDACTED$
```

A `senha_cofre` veio de um arquivo do [Vault](/conceitos/ansible-vault), e o Ansible a cobriu sozinho. O `apelido` estava em texto aberto, então passou, até ser registrado com **`register_secret`**.

O que ele registra sozinho:

- valores vindos do **Vault**;
- senhas **digitadas**, em `-K`, `-k` e `vars_prompt` privado;
- opções que o módulo declara como secretas, como a `password` de um banco.

> [!nao] A máscara não faz milagre
>
> Ela cobre só o texto **exato**. Codificado em base64, cortado ao meio ou embaralhado, o segredo passa. E, com um segredo muito curto, como `1234`, ela cobre pedaços de textos que não têm nada a ver.

## no_log: a tarefa inteira

```yaml token.yml
- name: Uma tarefa que não conta nada
  hosts: web1
  gather_facts: false
  tasks:
    - name: Buscar um token
      ansible.builtin.command: echo abc123
      register: resposta
      changed_when: false
      no_log: true
```

```bash
ansible-playbook token.yml -v
```

```text
Using /projeto/ansible.cfg as config file
TASK [Buscar um token] ***
ok: [web1] =>
    censored: 'the output has been hidden due to the fact that ''no_log: true'' was specified
        for this result'
    changed: false
```

Use o `no_log` quando a **resposta** traz segredos que o Ansible não tem como adivinhar. O preço é o silêncio: se a tarefa falhar, você também não verá por quê. Um truque é ligá-lo por variável:

```yaml
no_log: "{{ esconder | default(true) }}"
```

Em teste, com dados falsos, rode com `-e '{"esconder": false}'`.

## Os outros vazamentos

| Por onde escapa | Defesa |
| --- | --- |
| `--diff` mostrando o `.env` | `diff: false` na tarefa |
| Item do `loop` na tela | `loop_control: label` |
| Senha no comando, visível no `ps` | Passe por arquivo ou variável de ambiente |
| Arquivo legível no servidor | `mode: "0600"` |
| [Cache de facts](/conceitos/facts-do-ansible) no disco | Não ponha segredo em `set_fact` com `cacheable` |
| `register` gravado num relatório | Escolha os campos, não grave tudo |

## Cofres externos

Em vez de guardar o segredo no projeto, o Ansible pode **buscá-lo na hora**. Quem faz isso é um ***lookup***, um plugin que lê de fora:

```yaml cofre-externo.yml
- name: Ler do cofre na hora de usar
  hosts: web1
  become: true
  gather_facts: false
  vars:
    segredo: "{{ lookup('community.hashi_vault.vault_kv2_get', 'loja/banco', url='http://cofre:8200') }}"
    banco_senha: "{{ segredo.secret.senha | register_secret }}"
  tasks:
    - name: O arquivo de acesso está pronto
      ansible.builtin.copy:
        content: "SENHA={{ banco_senha }}\n"
        dest: /etc/loja.env
        mode: "0600"
      diff: false
```

```bash
ansible-playbook cofre-externo.yml | grep ok=
ansible web1 -b -a "stat -c '%a %U %s bytes' /etc/loja.env"
```

```text
web1                       : ok=1    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
web1 | CHANGED | rc=0 >>
600 root 23 bytes
```

O mesmo código serve ao **OpenBao**, a versão de código aberto do HashiCorp Vault, que tem a mesma API. O token de acesso vem de uma variável de ambiente.

| Cofre | Como ler |
| --- | --- |
| HashiCorp Vault, OpenBao | `community.hashi_vault.vault_kv2_get` |
| AWS Secrets Manager | `amazon.aws.secretsmanager_secret` |
| Azure Key Vault | `azure.azcollection.azure_keyvault_secret` |
| Google Secret Manager | `google.cloud.gcp_secret_manager` |
| 1Password, Bitwarden | `community.general.onepassword`, `community.general.bitwarden` |

A vantagem vai além de esconder: o cofre **registra** quem leu, dá prazo de validade e troca a senha sem um commit.

> [!atencao] O lookup roda de novo a cada uso
>
> A variável é calculada **toda vez** que aparece. Dez tarefas usando `banco_senha` são dez consultas ao cofre. Se isso pesar, leia uma vez com `set_fact` e `no_log: true`, no começo do play.
