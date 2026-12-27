> [!definicao]
>
> O **ansible-lint** é um **revisor automático**. Ele lê os seus playbooks e roles e compara com uma lista de regras: nome faltando, permissão frouxa, comando no lugar de módulo. Não executa nada e não precisa de servidor.

> [!analogia] A professora de caneta vermelha
>
> Ela lê a redação e circula: “falta vírgula”, “palavra repetida”. Não julga se a história é boa. Mas uma redação cheia de círculos vermelhos quase sempre tem outros problemas, e corrigir **antes** de entregar custa um minuto.

```animacao
caneta-vermelha-ansible
```

## Uma redação para corrigir

```yaml site.yml
- hosts: web
  tasks:
    - name: instala nginx
      apt: name=nginx state=latest

    - name: Limpar a pasta temporária
      ansible.builtin.shell: rm -rf /tmp/pedidos

    - name: Copiar a configuração
      ansible.builtin.copy:
        src: nginx.conf
        dest: /etc/nginx/nginx.conf
```

```bash
ansible-lint --offline -f pep8 site.yml
```

```text
site.yml:1:3: name[play][/]: All plays should be named.
site.yml:3:13: name[casing][/]: All names should start with an uppercase letter.
site.yml:3: no-free-form: Avoid using free-form when calling module actions. (apt)
site.yml:3: package-latest: Package installs should not use latest.
site.yml:4:7: fqcn[action-core]: Use FQCN for builtin module actions (apt).
site.yml:6: command-instead-of-shell: Use shell only when shell functionality is required.
site.yml:6: no-changed-when: Commands should not change things if nothing needs doing.
site.yml:9: risky-file-permissions: File permissions unset or incorrect.
```

Cada linha diz o arquivo, a posição e a **regra**. Lendo as principais:

| Regra | O que ela quer |
| --- | --- |
| `name[play]`, `name[casing]` | Play com nome, e nome começando com maiúscula |
| `fqcn` | O nome completo do módulo, como `ansible.builtin.apt` |
| `no-free-form` | Parâmetros em linhas, e não `chave=valor` |
| `package-latest` | `present`, ou uma versão fixa: `latest` muda sozinho |
| `command-instead-of-shell` | `command` quando não há recurso de shell em uso |
| `no-changed-when` | Dizer quando o [comando mudou algo](/conceitos/command-ou-shell-no-ansible) |
| `risky-file-permissions` | Um `mode` explícito no arquivo |

## Deixar que ele conserte

```bash
cp site.yml antes.yml
ansible-lint --offline --fix -q site.yml > /dev/null 2>&1 || true
diff antes.yml site.yml || true
```

```text
0a1
> ---
3,4c4,5
<     - name: instala nginx
<       apt: name=nginx state=latest
---
>     - name: Instala nginx
>       ansible.builtin.apt:
5a7,8
>         name: nginx
>         state: latest
7,8c10
<       ansible.builtin.shell: rm -rf /tmp/pedidos
<
---
>       ansible.builtin.command: rm -rf /tmp/pedidos
```

O `--fix` arruma a **forma**. O que depende de decisão continua com você: qual versão instalar, que permissão dar, quando um comando mudou algo. Rode com o Git em dia e leia o `git diff`.

## Os perfis

As regras vêm em **perfis**, e cada um soma as do anterior:

| Perfil | Acrescenta |
| --- | --- |
| `min` | O Ansible consegue ler o arquivo |
| `basic` | Erros comuns e formato |
| `moderate` | Leitura: nomes bem escritos |
| `safety` | Resultado incerto ou inseguro, como `latest` e permissão frouxa |
| `shared` | O necessário para publicar uma role |
| `production` | O nível exigido para conteúdo certificado |

Num projeto antigo, começar em `production` rende centenas de avisos e desânimo. Comece em `basic`, zere, e **suba um degrau por vez**.

## A configuração do projeto

```yaml .ansible-lint
profile: safety
exclude_paths:
  - .cache/
warn_list:
  - experimental
```

- **`profile`** — o degrau atual do time.
- **`warn_list`** — aparece, mas não reprova.
- **`skip_list`** — nem aparece. Use pouco.

Para um caso isolado, a exceção mora **na própria linha**, com o motivo:

```yaml
- name: Recarregar as regras do roteador
  # O equipamento só aceita este comando antigo, sem módulo próprio.
  ansible.builtin.command: /opt/roteador/recarrega  # noqa: no-changed-when
```

## Os vizinhos dele

- **`yamllint`** — confere só o YAML: espaços, linhas longas, chaves repetidas. O `ansible-lint` já o usa por dentro e lê o seu `.yamllint`.
- **`ansible-playbook --syntax-check`** — a peneira mais grossa: o arquivo abre? O `ansible-lint` também faz esse teste.

> [!sim] Rode em três lugares
>
> No **editor**, com a extensão do Ansible, para ver o erro ao digitar. No **pre-commit**, antes de gravar. E no [pipeline](/conceitos/pipeline-do-ansible), que é o único que ninguém esquece.

> [!nao] Um erro comum
>
> Tratar a nota limpa como prova de que funciona. O revisor lê o **texto**. Um playbook impecável pode instalar o pacote errado. Quem prova o resultado é o [Molecule](/conceitos/molecule).

> [!atencao] Fixe a versão
>
> Versão nova traz regra nova, e o pipeline que estava verde fica vermelho sem você ter mudado uma linha. Escreva `ansible-lint==26.11.1` no `requirements.txt` e atualize quando **você** decidir.
