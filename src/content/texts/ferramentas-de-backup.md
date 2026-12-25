O `rsync` copia muito bem, mas não guarda versões nem criptografa. Para backup de arquivos, o **restic** já resolve o conjunto.

- **Snapshots:** cada execução é uma versão completa para quem restaura.
- **Deduplicação:** partes repetidas são guardadas uma vez só.
- **Criptografia:** sempre ligada, antes de sair da máquina.
- **Destinos:** pasta, SFTP, S3 e vários outros.

O **BorgBackup** é uma alternativa parecida.

## Do primeiro backup à restauração

```bash
export RESTIC_REPOSITORY=/mnt/backup/loja     # ou s3:https://...
export RESTIC_PASSWORD_FILE=/root/.restic-senha

restic init                                   # cria o repositório, uma vez
restic backup /srv /etc --tag diario          # cria um snapshot
restic snapshots                              # lista as versões
restic restore latest --target /tmp/volta     # restaura a última
```

> [!nao] Perder a senha do repositório
>
> Sem ela, os dados **não voltam**. Não existe recuperação. Guarde uma cópia em um cofre fora do servidor.

## Um arquivo só

```bash
restic ls latest /etc/nginx                  # o que há no snapshot
restic restore latest --target /tmp/volta --include /etc/nginx/nginx.conf
restic diff ID1 ID2                          # o que mudou entre dois
```

## Retenção e verificação

```bash
# mantém 7 diários, 4 semanais e 6 mensais, e libera o espaço
restic forget --keep-daily 7 --keep-weekly 4 --keep-monthly 6 --prune

restic check                          # confere a estrutura
restic check --read-data-subset=5%    # lê de verdade 5% dos dados
```

Rode o `forget` com `--dry-run` na primeira vez.

## Automático e com o banco junto

```bash /opt/scripts/backup.sh
#!/usr/bin/env bash
set -euo pipefail

pasta="$(mktemp -d)"
trap 'rm -rf -- "$pasta"' EXIT

runuser -u postgres -- pg_dump -Fc loja > "$pasta/loja.dump"
restic backup "$pasta/loja.dump" /srv /etc --tag diario
restic forget --keep-daily 7 --keep-weekly 4 --keep-monthly 6 --prune
```

Agende com um **timer** do systemd, com `Persistent=true`. Se a máquina estava desligada, o backup roda assim que ela voltar.

> [!sim] Avise que deu certo
>
> Termine o script chamando um serviço que espera um sinal por dia, como o Healthchecks.io. Se o sinal **não** chegar, você recebe o alerta. Assim, até um servidor morto é notado.

> [!atencao] Separe quem grava de quem apaga
>
> Se o servidor consegue apagar os backups, quem o invadir também consegue. Dê a ele só a permissão de acrescentar e rode o `forget` de outra máquina.
