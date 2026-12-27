> [!definicao]
>
> O Ansible também cuida de servidores **Windows**. Mudam duas coisas: a **porta de entrada**, que costuma ser o **WinRM** (gerência remota do Windows) no lugar do SSH, e os **módulos**, escritos em PowerShell.

> [!analogia] O mesmo eletricista, outra tomada
>
> O eletricista sabe o ofício. Ao chegar a outro país, a **tomada** é diferente e os parafusos também. Ele leva um **adaptador** e uma caixa com as chaves daquele padrão. O projeto da casa continua sendo lido do mesmo jeito.

```animacao
tomada-de-outro-pais-ansible
```

## A porta de entrada

| Conexão | Como é | Quando |
| --- | --- | --- |
| `psrp` | PowerShell remoto, pela mesma porta do WinRM | Boa escolha para começar |
| `winrm` | A forma clássica | Ambientes que já a usam |
| `ssh` | O OpenSSH do próprio Windows | Windows Server 2022 em diante, com chaves |

No inventário:

```yaml inventario-windows.yml
windows:
  hosts:
    win1:
      ansible_host: 203.0.113.40
  vars:
    ansible_connection: psrp
    ansible_port: 5986
    ansible_psrp_protocol: https
    ansible_psrp_auth: negotiate
    ansible_user: automacao@cantina.local
    ansible_password: "{{ vault_windows_senha }}"
```

- **5986** é a porta com cifra. A **5985**, sem TLS, só se aceita dentro de um domínio com Kerberos, que cifra a mensagem por conta própria.
- **`negotiate`** tenta Kerberos e, se não der, NTLM. Prefira o Kerberos num domínio.
- A biblioteca `pypsrp`, ou `pywinrm`, precisa estar no mesmo ambiente do Ansible.

O primeiro teste não é o `ping` comum:

```bash
ansible windows -i inventario-windows.yml -m ansible.windows.win_ping
```

## Uma receita

```yaml windows.yml
- name: Preparar o servidor Windows
  hosts: windows
  tasks:
    - name: O IIS está instalado
      ansible.windows.win_feature:
        name: Web-Server
        state: present
        include_management_tools: true

    - name: A pasta do site existe
      ansible.windows.win_file:
        path: C:\sites\cantina
        state: directory

    - name: A página está escrita
      ansible.windows.win_copy:
        content: "<h1>Cantina da Ana</h1>"
        dest: C:\sites\cantina\index.html

    - name: O serviço está ligado e volta no boot
      ansible.windows.win_service:
        name: W3SVC
        state: started
        start_mode: auto

    - name: O programa da loja está instalado
      ansible.windows.win_package:
        path: https://exemplo.com/loja-2.4.0.msi
        checksum: "{{ loja_msi_sha256 }}"
        checksum_algorithm: sha256
        state: present

    - name: O plano de energia é o de alto desempenho
      ansible.windows.win_powershell:
        script: |
          $alvo = '8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c'
          $atual = (powercfg /getactivescheme) -join ''
          if ($atual -match $alvo) {
              $Ansible.Changed = $false
          } else {
              powercfg /setactive $alvo
          }
```

No `win_powershell`, a variável **`$Ansible.Changed`** diz se houve mudança. É o `changed_when` de dentro do script. Sem ela, a tarefa sempre aparece como `changed`.

## Os módulos parentes

| Linux | Windows |
| --- | --- |
| `apt`, `dnf` | `win_package`, `win_feature`, `chocolatey.chocolatey.win_chocolatey` |
| `systemd_service` | `win_service` |
| `copy`, `file`, `template` | `win_copy`, `win_file`, `win_template` |
| `command`, `shell` | `win_command`, `win_shell`, `win_powershell` |
| `cron` | `community.windows.win_scheduled_task` |
| `reboot` | `win_reboot` |
| `user` | `win_user`, ou `microsoft.ad.user` no domínio |

As partes que rodam na máquina de controle são as **mesmas**: `debug`, `assert`, `set_fact`, `when`, `loop`, roles e Vault.

## Atualizações

```yaml atualizacoes-windows.yml
- name: Atualizar o Windows, um por vez
  hosts: windows
  serial: 1
  tasks:
    - name: Instalar as correções
      ansible.windows.win_updates:
        category_names:
          - SecurityUpdates
          - CriticalUpdates
        state: installed
        reboot: true
        reboot_timeout: 1800
      register: correcoes

    - name: Contar o que houve
      ansible.builtin.debug:
        msg: "{{ correcoes.installed_update_count }} instaladas, falharam {{ correcoes.failed_update_count }}"
```

O módulo reinicia, espera e **continua** até não haver mais nada. Com `state: searched`, ele só lista.

## As barras invertidas

No YAML, escreva caminhos do Windows **sem aspas** ou com aspas **simples**: `C:\sites\nova`. Entre aspas **duplas**, o `\n` vira quebra de linha, e o caminho fica `C:\sites` mais uma linha com “ova”.

> [!nao] Um erro comum
>
> Ligar o WinRM com autenticação básica e sem cifra, porque um tutorial antigo mandou. A senha viaja quase aberta pela rede. Use HTTPS com certificado, ou Kerberos.

> [!atencao] O segundo salto
>
> Um comando no servidor A que precisa abrir uma pasta do servidor B costuma falhar por permissão, mesmo com o usuário certo. O Windows não repassa a sua identidade adiante, e isso se chama *double hop*. A saída usual é `become` com `become_method: runas`, que faz um login completo.
