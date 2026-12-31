> [!definicao]
>
> **Backup** é uma cópia guardada em outro lugar. **Snapshot** é uma foto rápida da máquina, para desfazer uma mudança recente.

> [!analogia] A foto do documento
>
> Guardar a foto do RG **dentro da carteira** não ajuda: a carteira some, e as duas vão juntas. A cópia precisa estar em outra gaveta, de outra casa.

```animacao
copia-em-outra-gaveta-vps
```

## O que o painel faz

| | Backup semanal | Backup diário | Snapshot |
| --- | --- | --- | --- |
| Preço | Incluído | Pago à parte | Incluído |
| Quantos ficam | 2 | 2 | 1 |
| Quanto dura | Até ser trocado | Até ser trocado | **1 dia** |
| Quando usar | Desastre | Desastre | Antes de atualizar o sistema |

Fica em **Backups & Monitoring**, **Snapshots & Backups**.

Restaurar **reescreve a máquina inteira** e não dá para cancelar no meio. Não existe "só aquele arquivo". E a documentação diz que as cópias não são cifradas em repouso.

## O seu backup do banco

```bash /home/deploy/backup.sh
#!/usr/bin/env bash
set -euo pipefail

pasta="$HOME/backups"
arquivo="$pasta/recados-$(date +%F-%H%M).sql.gz"

mkdir -p "$pasta"
cd "$HOME/recados"

docker compose exec -T banco pg_dump -U recados recados | gzip > "$arquivo.parcial"
mv "$arquivo.parcial" "$arquivo"

find "$pasta" -name 'recados-*.sql.gz' -mtime +14 -delete
echo "$(date -Is) $arquivo $(stat -c %s "$arquivo") bytes"
```

O nome só fica definitivo no fim. Se o `pg_dump` falhar no meio, sobra um `.parcial`, e você não confunde com um backup bom.

Todo dia às 3h:

```bash
crontab -e
```

```text
0 3 * * * /bin/bash /home/deploy/backup.sh >> /home/deploy/backup.log 2>&1
```

## Trazer para fora

No **seu** computador, ou em outra máquina:

```bash
rsync -av deploy@203.0.113.10:backups/ ~/backups-recados/
```

## Testar a volta

Um backup que ninguém restaurou é um palpite. Em um banco **vazio**:

```bash
docker compose exec -T banco createdb -U recados ensaio
gunzip -c ~/backups/recados-2026-12-31-0300.sql.gz | docker compose exec -T banco psql -U recados -v ON_ERROR_STOP=1 ensaio
docker compose exec -T banco psql -U recados ensaio -c 'SELECT count(*) FROM recados'
docker compose exec -T banco dropdb -U recados ensaio
```

A contagem tem de bater com a do banco de verdade.

> [!sim] Marque um dia do mês para o ensaio
>
> Dez minutos agora contra uma madrugada depois.

> [!nao] Copiar a pasta do volume com o banco ligado
>
> Os arquivos mudam durante a cópia, e ela pode não abrir. Use `pg_dump`.

> [!atencao] Guarde também o `.env`
>
> Ele não está no Git. Sem ele, o backup volta e a aplicação não. O lugar dele é o gerenciador de senhas.
