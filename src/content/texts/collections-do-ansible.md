> [!definicao]
>
> Uma **collection** é um **pacote** do Ansible: módulos, plugins e roles de um mesmo assunto, com nome e versão. O `ansible.builtin`, que vem com o motor, é uma delas. Docker, AWS e Windows vivem em outras.

> [!analogia] Nome e sobrenome
>
> Na escola há três Marias. A professora diz “Maria **Silva, do 5º A**”, e ninguém se confunde. `community.docker.docker_container` é isso: a família, a turma e o aluno. Chamar só “Maria” funciona até a segunda aparecer.

```animacao
tres-marias-ansible
```

## O nome completo

```text
community . docker . docker_container
namespace   collection   módulo
```

Esse nome de três partes é o **FQCN** (*fully qualified collection name*). Escreva-o sempre:

- `ansible.builtin.copy`, e não `copy`;
- `ansible.posix.authorized_key`, e não `authorized_key`.

O nome curto ainda funciona em muitos casos, mas não diz de onde vem, e duas collections podem ter módulos iguais.

| Collection | Para |
| --- | --- |
| `ansible.builtin` | O básico, sempre presente |
| `ansible.posix` | Linux: montagens, `sysctl`, chaves SSH |
| `community.general` | De tudo um pouco |
| `community.docker` | [Docker](/conceitos/docker-com-ansible) |
| `kubernetes.core` | [Kubernetes e Helm](/conceitos/kubernetes-com-ansible) |
| `amazon.aws`, `google.cloud`, `azure.azcollection` | [Nuvens](/conceitos/nuvem-com-ansible) |
| `ansible.windows` | [Windows](/conceitos/windows-com-ansible) |

## Quando falta uma

```yaml falta.yml
- name: Usar algo que não está instalado
  hosts: localhost
  gather_facts: false
  tasks:
    - name: Módulo desconhecido
      cantina.sobremesas.pudim:
        sabor: leite
```

```bash
ansible-playbook falta.yml
```

```text
[ERROR]: couldn't resolve module/action 'cantina.sobremesas.pudim'. This often indicates a
misspelling, missing collection, or incorrect module path.
```

Duas causas possíveis: o nome está errado ou a collection não está instalada. O pacote `ansible` traz dezenas. O `ansible-core` traz só a `ansible.builtin`.

## A lista do projeto

```yaml requirements.yml
collections:
  - name: ansible.posix
    version: 2.2.2
  - name: community.docker
    version: ">=5.4.0,<6.0.0"
```

```bash
ansible-galaxy collection install -r requirements.yml -p ./collections 2>&1 | grep -E "installed successfully|Installing"
ansible-galaxy collection list -p ./collections 2> /dev/null | grep -A 8 "^# /projeto"
```

A `community.docker` depende de outra collection, a `community.library_inventory_filtering_v1`, e o `ansible-galaxy` a traz junto.

| Versão | Aceita |
| --- | --- |
| `2.2.2` | Só esta |
| `">=5.4.0,<6.0.0"` | Correções e novidades, sem quebra |
| `"*"` | Qualquer uma. Evite |

Os números seguem a regra do versionamento semântico (*semver*): mudou o primeiro, algo pode quebrar.

- **`-p ./collections`** instala **dentro do projeto**. O Ansible acha a pasta sozinho, ao lado do playbook.
- **`--upgrade`** atualiza dentro do que a lista permite.
- **`ansible-galaxy install -r requirements.yml`**, sem a palavra `collection`, instala collections **e** roles do mesmo arquivo.

## De onde elas vêm

| Origem | Como escrever |
| --- | --- |
| Galaxy, a loja pública | `name` e `version` |
| Repositório Git | `name: https://…/repo.git`, `type: git` e `version` com a etiqueta |
| Arquivo | `name: ./cantina-base-1.0.0.tar.gz`, `type: file` |
| Loja da empresa | `source` com o endereço, ou uma lista no `ansible.cfg` |

## Ler antes de usar

```bash
ansible-doc -l community.docker 2> /dev/null | head -5
```

```text
community.docker.current_container_facts    Return facts about whether the ...
community.docker.docker_compose_v2          Manage multi-container Docker a...
community.docker.docker_compose_v2_exec     Run command in a container of a...
community.docker.docker_compose_v2_pull     Pull a Docker compose project
community.docker.docker_compose_v2_run      Run command in a new container ...
```

O `ansible-doc community.docker.docker_container` traz o manual com exemplos, no terminal e na **versão que você tem**. O site mostra a mais nova, que pode ser outra.

> [!sim] Guarde a lista, não a pasta
>
> O `requirements.yml` vai para o Git. A pasta `collections` vai para o `.gitignore`, como se faz com o `node_modules`. Quem precisa rodar sem internet usa `ansible-galaxy collection download`.

> [!nao] Um erro comum
>
> Instalar sem versão, no notebook e no CI, com meses de diferença. O mesmo playbook passa num e falha no outro. Fixe a versão e atualize de propósito, num commit só para isso.

> [!atencao] Módulo que mudou de casa
>
> Módulos antigos foram movidos entre collections. Um redirecionamento mantém o nome velho por um tempo, com aviso. Leve a sério: quando o prazo acaba, o nome para de funcionar.
