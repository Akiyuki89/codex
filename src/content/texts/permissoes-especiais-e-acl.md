Além de `rwx`, existem três bits especiais. Eles resolvem casos que as permissões comuns não cobrem.

## Os três bits

- **SUID:** o programa roda com o poder do **dono** do arquivo. É assim que o `passwd` consegue gravar em `/etc/shadow`.
- **SGID:** em uma pasta, tudo o que nasce nela herda o **grupo** da pasta.
- **Sticky:** em uma pasta, cada um só apaga o que é seu. O `/tmp` funciona assim.

```bash
ls -ld /tmp /usr/bin/passwd
# drwxrwxrwt ... /tmp              → t é o sticky
# -rwsr-xr-x ... /usr/bin/passwd   → s é o SUID
```

> [!nao] SUID em script ou em programa seu
>
> Um programa SUID do root com uma falha entrega a máquina inteira. O kernel até ignora o SUID em scripts. Para listar os que existem: `sudo find / -perm -4000 -type f 2>/dev/null`.

## Uma pasta de equipe

O problema: a Ana cria um arquivo na pasta comum, e ele nasce com o grupo dela. A Bia não consegue editar. O SGID resolve.

```bash
sudo mkdir /srv/equipe
sudo chgrp devs /srv/equipe
sudo chmod 2770 /srv/equipe    # o 2 na frente é o SGID
```

```text O que a Ana cria lá dentro
-rw-rw-r-- 1 ana devs 0 plano.md
```

O grupo do arquivo é `devs`, e não `ana`. A escrita do grupo ainda depende da `umask`: precisa ser `002`.

## ACL — quando um grupo não basta

As permissões comuns aceitam um dono e um grupo. Com **ACL** (*Access Control List*), você libera pessoas específicas sem mexer no resto.

```bash
setfacl -m u:bia:r relatorio.csv    # a bia pode ler
getfacl relatorio.csv               # mostra todas as regras
setfacl -x u:bia relatorio.csv      # tira a regra
setfacl -d -m g:devs:rwX pasta/     # regra padrão para arquivos novos
```

No `ls -l`, um `+` no fim avisa que existe ACL:

```text ls -l
-rw-r-----+ 1 ana ana 120 relatorio.csv
```

> [!atencao] ACL esconde complexidade
>
> Quem olha só o `ls -l` não vê a regra inteira. Tente primeiro com um grupo, e use ACL para a exceção.

## Capabilities — um pedaço do poder do root

O poder do root é dividido em partes. Dá para entregar só uma. Exemplo: abrir portas abaixo de 1024 sem rodar como root.

```bash
sudo setcap cap_net_bind_service=+ep /opt/app/servidor
getcap /opt/app/servidor
```
