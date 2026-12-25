As permissões comuns são definidas pelo dono do arquivo. O **MAC** (*Mandatory Access Control*) acrescenta uma regra acima delas, que nem o dono nem o root do serviço contornam.

> [!analogia]
>
> A permissão é a chave da sala. O MAC é o segurança do prédio: mesmo com a chave, você só entra nos andares que o seu crachá permite.

Se o nginx for invadido, ele continua podendo ler só o que a política do nginx permite, ainda que o arquivo tenha permissão `644`.

## Os dois principais

### AppArmor

Padrão no Ubuntu e no Debian. Trabalha com **caminhos**: um perfil lista o que o programa pode acessar.

### SELinux

Padrão no Fedora e no RHEL. Trabalha com **rótulos**: cada processo e cada arquivo tem um contexto, e a política diz quais combinam.

---

## Modos

- **Aplicando:** bloqueia e registra. É o *enforcing*.
- **Só avisando:** registra, mas deixa passar. É o *permissive*, ou *complain* no AppArmor.
- **Desligado:** não faz nada.

```bash
# AppArmor
sudo aa-status                        # perfis e modos
sudo aa-complain /usr/sbin/mysqld     # só avisa

# SELinux
getenforce                            # modo atual
sudo setenforce 0                     # permissivo até reiniciar
```

Os comandos `aa-complain` e `aa-enforce` vêm no pacote `apparmor-utils`.

## Permissão negada, mas o chmod está certo

Esse é o sinal clássico. Procure o bloqueio no log:

```bash
journalctl -k | grep -i 'apparmor="DENIED"'     # AppArmor
sudo ausearch -m avc -ts recent                 # SELinux
```

No SELinux, a causa mais comum é um arquivo com o rótulo errado, por ter sido **movido** de outro lugar:

```bash
ls -Z /var/www/html                         # mostra os rótulos
sudo restorecon -Rv /var/www/html           # volta ao rótulo correto
sudo setsebool -P httpd_can_network_connect on  # deixa o nginx falar com a API
```

> [!nao] Desligar porque "deu problema"
>
> O bloqueio está contando algo: um caminho fora do padrão ou um acesso que não deveria existir. Coloque **aquele** serviço em modo de aviso, leia o log e ajuste a regra.
