```text
write error: No space left on device
```

Há três causas possíveis, e só uma delas aparece no `df -h`.

## 1. Acabou o espaço

```bash
df -h                               # qual filesystem?
sudo du -xhd1 /var | sort -h        # desça pasta por pasta
sudo find / -xdev -type f -size +500M -exec ls -lh {} +
```

O `-x` e o `-xdev` impedem a busca de entrar em outros discos.

Os suspeitos de sempre: logs sem rotação, imagens do Docker, backups antigos e pacotes em cache.

```bash
sudo journalctl --vacuum-size=500M   # encolhe o journal
sudo apt clean                       # apaga os pacotes baixados
docker system df                     # quanto o Docker ocupa
docker image prune                   # imagens sem nome e sem uso
```

> [!atencao] Cuidado com docker system prune --volumes
>
> Ele apaga volumes sem uso, e "sem uso" inclui o do banco cujo contêiner está parado agora.

## 2. Acabaram os inodes

```bash
df -i
```

Se o uso está em 100%, há arquivos pequenos demais. Descubra em qual pasta:

```bash
sudo du --inodes -xd1 /var | sort -n | tail
```

Costumam ser sessões, cache ou e-mails acumulados.

## 3. O arquivo foi apagado, mas continua aberto

O `du` soma 20 GB, e o `df` diz 70 GB. A diferença está em arquivos apagados que um processo ainda usa.

```bash
sudo lsof +L1
```

```text Resultado
sleep  1551 root  3w  REG  52428800  /var/tmp/grande (deleted)
```

Reinicie ou recarregue o serviço dono, e o espaço volta.

> [!sim] Log gigante ainda em uso
>
> Em vez de apagar, esvazie: `sudo truncate -s 0 /var/log/app.log`. O processo continua escrevendo no mesmo arquivo, e o espaço volta na hora. Se ele ainda for útil, copie-o antes para outro lugar.

> [!nao] Apagar dentro de /var/lib
>
> Os maiores arquivos dali costumam ser o banco de dados. Tamanho grande não quer dizer lixo.

## Para não repetir

- Rotação de logs em **todo** serviço.
- Alerta por tendência, e não só por porcentagem.
- Dados e logs em um volume separado do sistema.
