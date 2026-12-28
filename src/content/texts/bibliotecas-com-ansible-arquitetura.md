> [!definicao]
>
> No Ansible, **arquitetura limpa** é separar três perguntas: **onde** (inventário), **como** (roles) e **quem recebe o quê** (playbook). Cada resposta muda por um motivo diferente, então mora num lugar diferente.

> [!analogia] O roteiro e o elenco
>
> O roteiro diz “ENTRA O CARTEIRO”. Não diz qual ator, nem em que cidade. A lista do elenco diz quem faz o carteiro **hoje**. O diretor junta os dois. Trocar o ator não rasga o roteiro, e o mesmo roteiro serve para a turnê inteira.

```animacao
roteiro-e-elenco-ansible
```

## Quem pode conhecer o quê

| Parte | Responde | Não pode |
| --- | --- | --- |
| `inventarios/` | Onde, e com que valores | Ter tarefa |
| `roles/` | Como se instala | Citar um ambiente ou o nome de um servidor |
| `site.yml` | Que grupo recebe que role | Ter detalhe de instalação |
| `atualizar.yml` | Em que ordem a troca acontece | Saber instalar: ele chama a role |

O teste é uma busca: `grep -r producao roles/` só pode achar o contrato, que lista os nomes aceitos.

## Onde

```yaml inventarios/producao/hosts.yml
all:
  vars:
    ansible_user: automacao
    ansible_python_interpreter: /usr/bin/python3
  children:
    balanceador:
      hosts:
        porta-1:
    catalogo:
      hosts:
        # Vinte servidores? catalogo-[01:20]. Nada mais muda.
        catalogo-[01:08]:
```

```yaml inventarios/homologacao/hosts.yml
all:
  vars:
    ansible_user: automacao
    ansible_python_interpreter: /usr/bin/python3
  children:
    balanceador:
      hosts:
        porta-h:
    catalogo:
      hosts:
        catalogo-h[1:2]:
```

O que difere entre os dois, além dos nomes:

```yaml inventarios/producao/group_vars/all/geral.yml
catalogo_versao: 1.1.0
catalogo_ambiente: producao
catalogo_chave: "{{ cofre_catalogo_chave }}"
```

```yaml inventarios/homologacao/group_vars/all/geral.yml
catalogo_versao: 1.1.0
catalogo_ambiente: homologacao
catalogo_chave: "{{ cofre_catalogo_chave }}"
```

A versão está em **cada** ambiente. Promover uma versão é copiar o número de um arquivo para o outro, numa mudança de uma linha, que outra pessoa revisa.

## Quem recebe o quê

```yaml site.yml
# Descreve como tudo deve ficar. Pode rodar todo dia.
- name: O que todo servidor tem
  hosts: all
  become: true
  roles: [base]

- name: O catálogo
  hosts: catalogo
  become: true
  roles: [catalogo]

- name: A porta de entrada
  hosts: balanceador
  become: true
  roles: [balanceador]
```

Dá para ler em voz alta para alguém que nunca viu Ansible. Se o seu `site.yml` precisa de explicação, há detalhe demais nele.

## O contrato da role

Uma role tem parâmetros, como uma função. Este arquivo diz quais são e confere os valores **antes** da primeira tarefa:

```yaml roles/catalogo/meta/argument_specs.yml
argument_specs:
  main:
    short_description: Instala uma versão do catálogo e prova que ela responde
    options:
      catalogo_versao:
        type: str
        required: true
        description: Pasta dentro de versoes/
      catalogo_chave:
        type: str
        required: true
        no_log: true
        description: Senha que protege a edição do acervo
      catalogo_ambiente:
        type: str
        required: true
        choices: [homologacao, producao]
        description: Aparece na resposta de saúde
      catalogo_porta:
        type: int
        default: 8000
        description: Porta em que o programa escuta
```

Quem escreve `prod` em vez de `producao` recebe a resposta na hora, com as opções:

```text
value of catalogo_ambiente must be one of: homologacao, producao, got: prod
```

Sem o contrato, o erro apareceria no meio da instalação, ou nunca. Repare também nos nomes: toda variável da role começa com `catalogo_`. As variáveis do Ansible vivem **num espaço só**, e duas roles com uma variável `porta` acabariam brigando.

## A configuração

```text ansible.cfg
[defaults]
inventory = inventarios/homologacao
roles_path = roles
vault_identity_list = homologacao@cofre/homologacao, producao@cofre/producao
forks = 20
gathering = smart
fact_caching = jsonfile
fact_caching_connection = .fatos
fact_caching_timeout = 7200
inject_facts_as_vars = False
retry_files_enabled = False
callback_result_format = yaml

[connection]
pipelining = True

[ssh_connection]
ssh_args = -o ControlMaster=auto -o ControlPersist=10m
```

As quatro linhas de velocidade são medidas no [artigo de desempenho](/conceitos/bibliotecas-com-ansible-desempenho). `inject_facts_as_vars = False` obriga a escrever `ansible_facts['…']`, e assim um fato do servidor nunca se passa por uma variável sua.

> [!nao] Um if para cada ambiente
>
> `when: catalogo_ambiente == 'producao'` dentro da role parece prático. Seis meses depois, a homologação e a produção instalam coisas diferentes, e a homologação não prova mais nada. Se algo precisa variar, vire um **parâmetro**.

> [!atencao] Três roles bastam
>
> Uma role por pacote cria dezenas de pastas com três linhas cada. Crie uma role quando houver um **assunto** com começo e fim, que outra equipe poderia usar sem você por perto.
