Em vez de baixar um instalador de cada site, no Linux você pede ao **gerenciador de pacotes**. Ele baixa do repositório, confere a assinatura e resolve as dependências.

| Tarefa | Debian e Ubuntu | Fedora e RHEL |
| --- | --- | --- |
| Atualizar a lista | `apt update` | automático |
| Atualizar tudo | `apt upgrade` | `dnf upgrade` |
| Instalar | `apt install nginx` | `dnf install nginx` |
| Remover | `apt remove nginx` | `dnf remove nginx` |
| Procurar | `apt search redis` | `dnf search redis` |
| Ver versões | `apt policy nginx` | `dnf info nginx` |

No Arch, o equivalente é o `pacman`, e no Alpine, o `apk`.

> [!atencao] update não atualiza os programas
>
> O `apt update` só baixa o **catálogo** novo. Quem instala as versões novas é o `apt upgrade`.

## Remover de verdade

```bash
sudo apt remove nginx    # tira o programa, mantém a configuração
sudo apt purge nginx     # tira também a configuração
sudo apt autoremove      # tira dependências que ninguém mais usa
```

## Investigar

```bash
apt policy nginx         # instalada, disponível e de qual repositório
dpkg -L nginx            # arquivos que o pacote instalou
dpkg -S /usr/bin/curl    # de qual pacote veio este arquivo
```

## Repositórios

O endereço dos repositórios fica em `/etc/apt/`. No Ubuntu atual, o arquivo é `/etc/apt/sources.list.d/ubuntu.sources`. Nas versões antigas, é `/etc/apt/sources.list`.

> [!nao] Adicionar qualquer repositório
>
> Um pacote é instalado como root e pode rodar scripts. Um repositório de terceiros passa a ter esse poder na sua máquina. Use só a fonte oficial do projeto.

Também não troque à mão um arquivo que veio de um pacote. A próxima atualização vai passar por cima dele.

## Atualizações em servidores

Nunca atualizar é tão ruim quanto atualizar sem plano. Uma política simples:

- **Segurança:** aplique logo, de preferência de forma automática. No Ubuntu, o `unattended-upgrades` faz isso.
- **Resto:** teste antes em outro ambiente e use uma janela combinada.
- **Reinício:** kernel novo só vale depois de reiniciar. O arquivo `/var/run/reboot-required` avisa.
- **Volta:** saiba como voltar à versão anterior antes de começar.

```bash
sudo apt-mark hold postgresql-18    # não atualiza este pacote
apt-mark showhold                   # lista os travados
```

Um pacote travado também deixa de receber correções. Anote o motivo e a data para rever.
