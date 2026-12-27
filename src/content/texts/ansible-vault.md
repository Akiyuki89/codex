> [!definicao]
>
> O **Ansible Vault** (cofre) **cifra** arquivos do seu projeto: embaralha o conteúdo de um jeito que só a senha certa desfaz. Assim, a senha do banco pode morar no Git, ao lado da receita, sem que ninguém a leia.

> [!analogia] O diário com cadeado
>
> O diário fica na estante, à vista de todos. Qualquer um pode pegá-lo, e ninguém consegue ler. A **chave** é que não pode ficar pendurada na estante ao lado dele.

```animacao
diario-com-cadeado-ansible
```

## Cifrar um arquivo

Primeiro, uma senha para o cofre, num arquivo que **não vai** para o Git:

```bash
openssl rand -base64 32 > .vault-senha
chmod 600 .vault-senha
```

E avise o Ansible, para não repetir a opção a cada comando:

```ini ansible.cfg
[defaults]
inventory = inventario.yml
remote_user = chef
interpreter_python = auto_silent
callback_result_format = yaml
vault_password_file = .vault-senha
```

Agora, os segredos:

```yaml group_vars/web/vault.yml
vault_banco_senha: moqueca-com-dende
```

```bash
ansible-vault encrypt group_vars/web/vault.yml
cat group_vars/web/vault.yml
```

```text
Encryption successful
$ANSIBLE_VAULT;1.1;AES256
30643034313230653339623064376162616437663538343562323862373566353063306133333466
3164333033656562383538376236313130346165646536360a363038636532356638623462306435
62313937306164396234313739313638643663626138306233626536333932383263626364303030
6530323131303432300a383062333766313834643432376138616433376337313062653135393132
35353936626465386337396433336363346262636334313436353430666263323534323437636330
3036343934363766386636343038356638363164353732666366
```

A primeira linha diz o formato. O resto é o seu segredo, cifrado com **AES-256**.

## Usar

Dá para usar `vault_banco_senha` direto. O costume, porém, é apontar para ela num arquivo **aberto**, na mesma pasta:

```yaml group_vars/web/vars.yml
banco_usuario: loja
banco_senha: "{{ vault_banco_senha }}"
```

```yaml loja.yml
- name: Configurar a loja
  hosts: web1
  become: true
  gather_facts: false
  tasks:
    - name: O arquivo de acesso ao banco está pronto
      ansible.builtin.copy:
        content: |
          usuario={{ banco_usuario }}
          senha={{ banco_senha }}
        dest: /etc/loja.env
        owner: root
        group: root
        mode: "0600"
```

```bash
ansible-playbook loja.yml | grep ok=
ansible web1 -b -a "wc -l /etc/loja.env"
```

```text
web1                       : ok=1    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
web1 | CHANGED | rc=0 >>
2 /etc/loja.env
```

Por que dois arquivos? Porque um `grep banco_senha` acha o `vars.yml` e mostra **de onde vem** o valor. Dentro do arquivo cifrado, busca nenhuma acha nada.

```arvore
group_vars
└── web
    ├── vars.yml
    └── vault.yml
```

## Os comandos

| Comando | Faz |
| --- | --- |
| `ansible-vault create arquivo` | Abre o editor e já grava cifrado |
| `ansible-vault view arquivo` | Mostra na tela, sem gravar |
| `ansible-vault edit arquivo` | Abre no editor e cifra de novo ao salvar |
| `ansible-vault encrypt arquivo` | Cifra um arquivo que já existe |
| `ansible-vault decrypt arquivo` | Deixa aberto **no disco**. Evite |
| `ansible-vault rekey arquivo` | [Troca a senha](/conceitos/vault-ids-e-rotacao) do cofre |

Para mudar um valor, use `edit`, e não `decrypt` seguido de `encrypt`. No meio do caminho, o arquivo aberto pode ir parar num commit.

## Cifrar um valor só

```bash
printf 'abc123' | ansible-vault encrypt_string --stdin-name api_token 2> /dev/null
```

```text
api_token: !vault |
          $ANSIBLE_VAULT;1.1;AES256
          30356239363464396535316363316131623064383263633433333563393865333934336562376461
          6531666639663830616137363835363239303637643266660a393763346264333166333033626639
          62343165373763393535626632633332633061383536623835656339303430313331313631633239
          6131396131303561650a653439353663353664326265366337326233366261616264393565626334
          3838
```

Cole o resultado num arquivo de variáveis comum. O resto do arquivo continua legível. A desvantagem é que o `rekey` não troca a senha desses valores soltos.

Passe o segredo pela entrada, com `--stdin-name`, e não como argumento. O que se digita como argumento fica no histórico do terminal.

## Sem a senha

```bash
ANSIBLE_VAULT_PASSWORD_FILE= ansible-playbook loja.yml
```

```text
[ERROR]: The vault password file provided '/projeto' can not be a directory
```

Esse é o erro de quem clonou o projeto e ainda não recebeu a senha. Ela se entrega por um gerenciador de senhas, e não por mensagem.

Prefere digitar a cada vez? Use `--ask-vault-pass`.

> [!sim] Barre o acidente
>
> Ponha `.vault-senha` no `.gitignore` e um [detector de segredos](/conceitos/segredos-no-repositorio) no commit. O engano clássico é gravar um `vault.yml` ainda aberto.

> [!nao] Já foi aberto para o Git?
>
> Cifrar agora não apaga o passado: o texto continua no histórico. **Troque a senha** no sistema de verdade, e só depois limpe o histórico.

> [!atencao] O Vault protege o arquivo parado
>
> Depois de aberto, o valor existe na memória, pode cair numa saída e é gravado no servidor. O Vault não cuida dessas partes. Quem cuida é o `mode: "0600"`, o `no_log` e o cuidado com os [logs](/conceitos/segredos-fora-dos-logs).
