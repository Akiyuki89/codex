```fluxo
UEFI ou BIOS: testa o hardware e acha o disco de boot
GRUB: escolhe o kernel e os parâmetros
Kernel: assume o hardware
initramfs: traz os drivers para achar o disco raiz
systemd: vira o PID 1 e inicia os serviços
Login: a máquina está pronta
```

- **UEFI:** o modelo atual. Substituiu a BIOS na maioria das máquinas.
- **GRUB:** o *bootloader* mais comum. É o menu que lista as versões do kernel.
- **initramfs:** um sistema de arquivos temporário, carregado na memória. Tem o necessário para montar o disco de verdade, mesmo com criptografia ou LVM.
- **PID 1:** o primeiro processo do espaço de usuário. Todos os outros descendem dele.

## Investigar o boot

```bash
uname -r                     # kernel em uso
cat /proc/cmdline            # parâmetros recebidos do bootloader
journalctl -b                # tudo deste boot
journalctl -b -1 -p err      # erros do boot anterior
sudo dmesg -T                # mensagens do kernel, com horário
systemd-analyze blame        # quem mais demorou
systemctl get-default        # até onde o sistema sobe
```

Em servidores, o destino costuma ser `multi-user.target`, sem interface gráfica. Em desktops, `graphical.target`.

## Quando a máquina não sobe

1. No menu do GRUB, escolha o **kernel anterior**. Resolve a maioria dos casos depois de uma atualização.
2. Aperte `e` no GRUB e acrescente `systemd.unit=rescue.target` à linha que começa com `linux`. A mudança vale só para aquele boot.
3. Em uma VM da nuvem, use o console serial ou monte o disco em outra máquina.

> [!sim] A causa mais comum
>
> Uma linha errada no `/etc/fstab`. O boot para esperando um disco que não existe.

## Atualizar o kernel

O kernel novo só vale depois de reiniciar. Em produção, tire a máquina do balanceador, reinicie, confira e devolva. Uma por vez.

> [!atencao] Mexeu no GRUB?
>
> A configuração fica em `/etc/default/grub`, e só vale depois de `sudo update-grub`. No Fedora e no RHEL, use `grub2-mkconfig`. Guarde uma cópia do arquivo e tenha acesso ao console.
