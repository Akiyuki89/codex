> [!definicao]
>
> O **systemd** é o gerenciador de sistema da maioria das distribuições. É o primeiro processo, o **PID 1**, e cuida de iniciar, vigiar e encerrar os serviços.

Um **serviço** é um programa que roda em segundo plano, sem depender de alguém conectado: nginx, PostgreSQL, SSH ou a sua API.

## O dia a dia

```bash
systemctl status nginx         # está rodando? últimos logs
sudo systemctl start nginx     # inicia
sudo systemctl stop nginx      # para
sudo systemctl restart nginx   # para e inicia de novo
sudo systemctl reload nginx    # relê a configuração sem derrubar
```

Nem todo serviço aceita `reload`. Quando aceita, prefira: as conexões abertas continuam de pé.

## start e enable não são a mesma coisa

### start

Inicia **agora**. Se a máquina reiniciar, o serviço não volta sozinho.

### enable

Faz iniciar **junto com o sistema**. Não inicia nada agora.

---

```bash
sudo systemctl enable --now nginx    # as duas coisas
sudo systemctl disable --now nginx   # para e não inicia mais no boot
```

> [!atencao] O clássico do servidor reiniciado
>
> O serviço funcionava, a máquina reiniciou e ele não voltou. Faltou o `enable`. Confira com `systemctl is-enabled nginx`.

## Visão geral da máquina

```bash
systemctl --failed                     # o que falhou
systemctl list-units --type=service    # o que está carregado
systemctl cat nginx                    # a configuração do serviço
systemd-analyze blame                  # quem mais demorou no boot
```

## Units

Cada coisa que o systemd gerencia é uma **unit**. O final do nome diz o tipo.

- **`.service`:** um programa.
- **`.timer`:** um agendamento.
- **`.socket`:** uma porta que inicia o serviço quando chega uma conexão.
- **`.mount`:** um disco montado.
- **`.target`:** um grupo de units, como `multi-user.target`.

As units dos pacotes ficam em `/usr/lib/systemd/system`. As suas ficam em `/etc/systemd/system`, que tem prioridade.

> [!sim] Mudar um serviço que veio de um pacote
>
> Use `sudo systemctl edit nginx`. Ele cria um arquivo só com a sua mudança, que não se perde na próxima atualização.
