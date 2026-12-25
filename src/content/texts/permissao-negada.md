A resposta errada é `chmod 777`. A certa é descobrir **quem** está tentando, **o quê** e **em qual ponto** do caminho.

## 1. Quem é o processo?

Não é você, e sim o usuário do serviço.

```bash
ps -o user,group,cmd -p 920
id app                        # em quais grupos ele está?
```

## 2. O caminho inteiro permite?

A causa mais comum: o arquivo está certo, mas falta `x` em uma pasta **acima** dele.

```bash
namei -l /srv/dados/relatorio.csv
```

```text Resultado
drwxr-xr-x root root /
drwxr-xr-x root root srv
drwxr-x--- root root dados
                     relatorio.csv - Permission denied
```

O arquivo pode até ser `644`. O usuário `app` não atravessa a pasta `dados`.

## 3. Teste como ele

```bash
sudo -u app cat /srv/dados/relatorio.csv
sudo -u app test -w /srv/dados && echo grava
```

## 4. As permissões estão certas, e ainda falha

- **ACL:** um `+` no `ls -l`. Veja com `getfacl`.
- **AppArmor ou SELinux:** procure `DENIED` ou `avc` no `journalctl -k`.
- **systemd:** o `ProtectSystem` deixa o disco só para leitura. O erro é *Read-only file system*.
- **Montagem:** `noexec` impede executar, e `ro` impede gravar. Veja com `findmnt -T /srv/dados`.
- **Atributo:** `lsattr` mostra um `i` em arquivos imutáveis, que nem o root altera.

## Os dois erros parecidos

- **`Permission denied` (`EACCES`):** as permissões não deixam.
- **`Operation not permitted` (`EPERM`):** a operação é proibida para você, mesmo com `rwx`. Exemplos: trocar o dono sem ser root ou alterar um arquivo imutável.

## Corrigir do jeito certo

Dê acesso a **quem** precisa, e só ao necessário:

```bash
sudo chgrp app /srv/dados
sudo chmod 750 /srv/dados          # o grupo entra e lista
```

> [!sim] Script que não executa
>
> `./deploy.sh: Permission denied` costuma ser falta do `x`: `chmod +x deploy.sh`. Se já tem, veja se o disco está montado com `noexec`.
