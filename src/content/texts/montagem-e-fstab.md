> [!definicao]
>
> **Montar** é ligar um filesystem a uma pasta. A partir daí, o que está no disco aparece dentro dela.

## Montar agora

```bash
sudo mkdir -p /data
sudo mount /dev/sdb1 /data
findmnt /data             # confere
sudo umount /data         # desmonta
```

Se a pasta já tinha arquivos, eles ficam **escondidos** enquanto o disco está montado. Não são apagados: voltam a aparecer depois do `umount`.

> [!atencao] target is busy
>
> O `umount` falha quando algum programa usa a pasta. Descubra qual é com `sudo lsof +f -- /data`. Às vezes é o seu próprio terminal, parado dentro dela.

## Montar sempre

O `mount` vale até reiniciar. Para ser permanente, a montagem vai no `/etc/fstab`:

```text /etc/fstab
UUID=a1b2c3d4-... /data ext4 defaults,nofail 0 2
```

- **1º campo:** o disco, de preferência pelo UUID.
- **2º campo:** a pasta.
- **3º campo:** o tipo do filesystem.
- **4º campo:** as opções.
- **5º campo:** uso do antigo `dump`. Deixe `0`.
- **6º campo:** a ordem de verificação no boot. `1` para a raiz, `2` para os outros e `0` para não verificar.

Descubra o UUID com `sudo blkid /dev/sdb1`. Nomes como `sdb` podem mudar quando você adiciona ou remove um disco. O UUID não muda.

## Teste antes de reiniciar

Um erro no `fstab` pode impedir o servidor de iniciar.

```bash
sudo findmnt --verify            # procura erros no fstab
sudo systemctl daemon-reload     # avisa o systemd da mudança
sudo mount -a                    # monta tudo o que está no arquivo
findmnt /data
```

> [!sim] nofail em discos extras
>
> Sem ele, um volume que não aparece trava o boot, e você perde o acesso por SSH. Com `nofail`, a máquina sobe sem o disco. Nesse caso, monitore a montagem, para a aplicação não gravar na pasta vazia.

## Um disco novo, do começo ao fim

```bash
lsblk -f                                  # 1. ache o disco novo
sudo parted /dev/sdb --script mklabel gpt mkpart dados ext4 1MiB 100%  # 2.
sudo mkfs.ext4 /dev/sdb1                  # 3. formate
sudo blkid /dev/sdb1                      # 4. copie o UUID
sudoedit /etc/fstab                       # 5. acrescente a linha
sudo mount -a                             # 6. monte e confira
```
