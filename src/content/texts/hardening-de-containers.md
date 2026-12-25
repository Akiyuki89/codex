```bash
docker run -d \
  --user 1000:1000 \
  --cap-drop ALL \
  --security-opt no-new-privileges \
  --read-only --tmpfs /tmp \
  --memory 512m --pids-limit 200 \
  minha-api
```

```yaml compose.yaml
services:
  api:
    image: minha-api
    user: "1000:1000"
    cap_drop: [ALL]
    security_opt: ["no-new-privileges:true"]
    read_only: true
    tmpfs: [/tmp]
    mem_limit: 512m
    pids_limit: 200
```

- **`--cap-drop ALL`:** o poder do root é dividido em pedaços, as *capabilities*. Uma API não precisa de nenhum.
- **`no-new-privileges`:** barra programas como o `sudo`, que sobem de permissão.
- **`--read-only`:** quem invadir não grava um programa novo no disco.
- **`--tmpfs /tmp`:** a aplicação ainda tem onde pôr temporários.
- **`--pids-limit`:** segura um programa que se multiplica.

## Quando algo falha

```text
Read-only file system
```

A aplicação quer gravar. Descubra **onde** e dê só aquela pasta:

```bash
docker diff api     # rode sem --read-only e veja o que ela gravou
```

```text
Operation not permitted
```

Falta uma capability. As mais comuns, em imagens que começam como root e trocam de usuário: `CHOWN`, `SETUID`, `SETGID`. Devolva com `--cap-add CHOWN`.

> [!sim] O que já vem ligado
>
> O perfil **seccomp** padrão bloqueia cerca de 44 chamadas do kernel, e o **AppArmor** ou o **SELinux** protege arquivos da máquina.

> [!nao] `seccomp=unconfined` porque um tutorial mandou
>
> Você desliga a proteção inteira para resolver um caso. Se precisar mesmo, faça um perfil com a chamada que falta.
