> [!definicao]
>
> Cada distribuição guarda tudo em **um arquivo do Windows**, o `ext4.vhdx`. Ele começa pequeno e **cresce** conforme você grava. Quando você apaga, o Linux ganha espaço livre lá dentro, mas o arquivo **continua do mesmo tamanho** por fora. O `C:` não sente a faxina.

> [!analogia] O elástico da calça
>
> Você comeu demais nas festas, e o elástico da calça esticou. Em fevereiro a barriga já foi embora, e a cintura continua larga: **sobra pano por dentro**, e a calça ocupa a mesma gaveta. Emagrecer não encolhe o elástico. É preciso levar à costureira, e para isso você tira a calça.

```animacao
elastico-da-calca-wsl
```

## O número que engana

```bash
df -h /
```

Uma medição real, em um computador com um disco de 476 GB:

```text
Filesystem      Size  Used Avail Use%
/dev/sdd       1007G   70G  886G   8%
```

Sobram 886 GB? Não. O `1007G` é só o **teto** até onde o arquivo pode crescer. No mesmo minuto, o disco de verdade tinha 9 GB livres. Pergunte por ele:

```bash
df -h /mnt/c
```

É **essa** linha que decide se a próxima gravação cabe.

## Achar o que ocupa

```bash
du -xh --max-depth=2 ~ 2>/dev/null | sort -rh | head -20
```

Os suspeitos de sempre em uma máquina de programador:

| O que é | Como olhar | Como limpar |
| --- | --- | --- |
| `node_modules` de projetos parados | `du -sh ~/projetos/*/node_modules` | Apague a pasta. `npm ci` a refaz |
| Cache do npm | `du -sh ~/.npm` | `npm cache clean --force` |
| Pacotes baixados pelo apt | `du -sh /var/cache/apt` | `sudo apt clean` |
| Registros do sistema | `journalctl --disk-usage` | `sudo journalctl --vacuum-size=200M` |
| Pastas de compilação | `target`, `dist`, `.next`, `build` | Apague. A próxima compilação refaz |

## O Docker tem outro disco

Com o Docker Desktop, as imagens e os volumes não ficam no Ubuntu. Ficam em outro arquivo, o `docker_data.vhdx`, que costuma ser o maior de todos. Quem mostra é o próprio Docker:

```bash
docker system df
```

```text
TYPE            TOTAL     ACTIVE    SIZE      RECLAIMABLE
Images          143       84        111.8GB   18.55GB (16%)
Containers      129       14        11.4GB    11.39GB (99%)
Local Volumes   248       69        52.22GB   35.73GB (68%)
Build Cache     643       0         52.3GB    21.15GB
```

O *Build Cache* é o começo mais seguro: `docker builder prune` só apaga o que a próxima construção refaz.

> [!nao] Limpar volumes sem ler os nomes
>
> `docker system prune --volumes` parece uma faxina. **Volume é onde moram os bancos de dados.** Liste com `docker volume ls` e apague um por um, sabendo de quem é.

## Devolver o espaço ao Windows

Terminada a faxina, leve a calça à costureira. A distribuição precisa estar **parada**, então salve tudo antes. No PowerShell:

```text PowerShell
wsl --terminate Ubuntu
wsl --manage Ubuntu --compact
```

O `--compact` é novo, da linha 3.0 do WSL. Ele não existe na sua? `wsl --update`. Se não puder atualizar, o caminho antigo é o `diskpart`, como administrador e com o WSL desligado:

```text PowerShell (administrador)
wsl --shutdown
diskpart
select vdisk file="C:\caminho\do\ext4.vhdx"
attach vdisk readonly
compact vdisk
detach vdisk
exit
```

O caminho de cada distribuição está no registro do Windows. Este comando só lê:

```text PowerShell
Get-ChildItem HKCU:\Software\Microsoft\Windows\CurrentVersion\Lxss | Get-ItemProperty | Select DistributionName, BasePath
```

> [!atencao] E o modo esparso?
>
> Muito tutorial manda usar `--set-sparse true`, para o arquivo encolher sozinho. Desde a versão 2.5.6, o WSL só aceita com `--allow-unsafe`, por risco de **corromper os dados**. O nome da opção já responde.

## Mudar de disco

Falta espaço no `C:` e sobra no `D:`? Mude a distribuição inteira, em vez de limpar toda semana:

```text PowerShell
wsl --terminate Ubuntu
wsl --manage Ubuntu --move D:\wsl\ubuntu
```

No Docker Desktop, é em *Settings > Resources > Advanced*, no local do disco.

## “Read-only file system”

Quando o `C:` chega a zero, o arquivo não consegue crescer, e o Linux perde uma gravação no meio. Para não estragar mais nada, ele se tranca: tudo abre, e nada grava. A ordem é esta:

1. **Libere espaço no Windows**: a lixeira e os downloads já bastam para respirar.
2. Copie para fora o que você não pode perder.
3. `wsl --shutdown`, e abra de novo. Muitas vezes, ele volta normal.
4. Voltou trancado, com a mensagem de “somente leitura como fallback”? Siga o [reparo da Microsoft](https://aka.ms/wsldiskmountrecovery), que usa o `e2fsck`.

> [!sim] Deixe folga
>
> Pense no `C:` com uns 10% livres como o normal, e não como sobra. O Windows, a memória de troca do WSL e os dois discos virtuais bebem do mesmo copo.
