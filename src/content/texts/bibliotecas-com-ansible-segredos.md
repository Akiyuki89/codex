> [!definicao]
>
> O **Ansible Vault** cifra arquivos de variáveis. O projeto inteiro, com os segredos, pode ficar no Git: sem a senha do cofre, o que se vê é um bloco de números.

> [!analogia] O cofre na vitrine
>
> A joalheria põe o cofre **bem na vitrine**, à vista da rua. Ladrão nenhum ganha nada olhando: falta a combinação, que está na cabeça da dona. A filial da outra rua tem um cofre igual, com **outra combinação**. Descobrir uma não abre as duas.

```animacao
cofre-na-vitrine-ansible
```

## Criar os cofres

```bash preparar.sh
#!/usr/bin/env bash
# Uma vez: cria a senha de cada cofre e guarda, cifrada, a chave de cada ambiente.
set -euo pipefail
cd "$(dirname "$0")"
umask 077
mkdir -p cofre
for ambiente in homologacao producao; do
  [[ -s cofre/$ambiente ]] || openssl rand -hex 32 >"cofre/$ambiente"
done
for ambiente in homologacao producao; do
  arquivo=inventarios/$ambiente/group_vars/all/cofre.yml
  [[ -s $arquivo ]] && continue
  echo "cofre_catalogo_chave: $(openssl rand -hex 24)" |
    ansible-vault encrypt --encrypt-vault-id "$ambiente" --output "$arquivo" -
done
```

```text .gitignore
cofre/
.fatos/
laboratorio/chave
laboratorio/.obra/
```

O que vai para o Git é `cofre.yml`, e o começo dele é assim:

```text
$ANSIBLE_VAULT;1.2;AES256;producao
```

O nome no fim da linha é a **etiqueta** do cofre. O `ansible.cfg` diz onde está a senha de cada etiqueta, em `vault_identity_list`. Num time, no lugar do arquivo de texto entra um programa que busca a senha no cofre da empresa.

## Ver e trocar

```bash
ansible-vault view inventarios/producao/group_vars/all/cofre.yml
ansible-vault edit inventarios/producao/group_vars/all/cofre.yml
ansible-vault rekey --new-vault-id producao@cofre/producao-nova \
  inventarios/producao/group_vars/all/cofre.yml
```

`rekey` troca a senha do cofre. Se alguém saiu do time, isso **não basta**: a pessoa pode ter anotado o conteúdo. Troque também o segredo guardado lá dentro.

## A ponte entre o público e o secreto

Volte ao `geral.yml` do inventário:

```yaml
catalogo_chave: "{{ cofre_catalogo_chave }}"
```

Parece um passo a mais. Ele existe porque ninguém consegue **buscar** dentro de um arquivo cifrado. Com a ponte, `grep -r catalogo_chave` mostra onde o valor é usado, e o prefixo `cofre_` avisa que o conteúdo é secreto.

## Do cofre ao servidor

```jinja roles/catalogo/templates/catalogo.env.j2
AMBIENTE={{ catalogo_ambiente }}
PORTA={{ catalogo_porta }}
CHAVE={{ catalogo_chave }}
```

O arquivo chega com `mode: "0600"` e dono `root`. O systemd o lê antes de ligar o programa, e o programa roda como `catalogo`, que não consegue abrir o arquivo.

A tarefa tem `no_log: true`. Sem isso, uma execução com `--diff` poderia mostrar o conteúdo na tela e no registro da esteira.

## A prova

O teste apaga o arquivo num servidor, roda o playbook com `-vv --diff` e procura a chave na saída:

```text
ok    o segredo não aparece na saída, nem com -vv --diff
ok    e chegou ao servidor
ok    a senha de um ambiente não abre o outro
```

Para saber se ele chegou, comparamos o `sha256sum` do servidor com o esperado. O motivo foi uma surpresa boa: quando mandamos mostrar o arquivo, o ansible-core 2.22 escreveu `$REDACTED$` no lugar do valor. É uma rede de proteção a mais. Não conte só com ela: versões antigas não fazem isso, e um valor transformado no caminho pode escapar.

> [!nao] Cifrar o arquivo de variáveis inteiro
>
> Com tudo cifrado, a mudança de uma porta aparece na revisão como um bloco de números. Ninguém consegue revisar. Cifre só os segredos.

> [!atencao] O segredo ainda está no servidor
>
> O Vault protege o repositório. Na máquina, quem for root lê o arquivo. Quando isso não puder acontecer, o programa busca o segredo num serviço próprio, como o HashiCorp Vault, com credencial que vence sozinha.
