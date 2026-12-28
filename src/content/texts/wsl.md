> [!definicao]
>
> **WSL** (*Windows Subsystem for Linux*) permite rodar um ambiente Linux integrado ao Windows, com shell, ferramentas, compiladores e programas Linux.

A ideia é usar as ferramentas do Linux sem abandonar o Windows como sistema principal. O WSL também não é um terminal: o Windows Terminal é só a janela, e quem fornece o Linux é o WSL.

```fluxo
Windows Terminal: mostra a janela
Shell: Bash ou Zsh
Distribuição: Ubuntu, Debian e outras
WSL 2: máquina virtual leve com kernel Linux
Windows: sistema principal
```

## WSL 1 e WSL 2

### WSL 1

Traduz as chamadas de sistema do Linux para o Windows. Não tem um kernel Linux de verdade, e por isso alguns programas não funcionam.

### WSL 2

Usa um **kernel Linux real** dentro de uma máquina virtual leve. É mais compatível, roda Docker e é a escolha padrão hoje.

---

No PowerShell, estes comandos instalam e conferem as distribuições. A coluna `VERSION` deve mostrar `2`.

```text PowerShell
wsl --install -d Ubuntu
wsl --list --online
wsl -l -v
```

Cada distribuição tem os próprios arquivos, usuários, pacotes e configurações.

## Onde guardar os projetos — o erro que mais deixa tudo lento

### Dentro do Linux

`~/code/meu-projeto`. O acesso é rápido, mesmo com milhares de arquivos pequenos, como os do `node_modules` e do Git.

### No disco do Windows

`/mnt/c/Users/...`. Funciona, mas cada acesso atravessa a fronteira entre os dois sistemas e fica bem mais lento.

---

> [!nao] Culpar o Git e o Node pela lentidão
>
> Se o `npm install` demora demais, veja primeiro onde está o projeto. Se for em `/mnt/c`, mova-o para a sua pasta pessoal no Linux.

## Integração com o Windows

```bash
explorer.exe .        # abre a pasta atual no Explorador de Arquivos
code .                # abre no VS Code, com a extensão WSL
```

No caminho contrário, o Windows enxerga os arquivos do Linux em `\\wsl.localhost\Ubuntu`. Um servidor que você sobe no WSL costuma responder no navegador do Windows em `localhost`.

As versões atuais também aceitam o **systemd**, então `systemctl` funciona como em um servidor. Para ligar, coloque isto em `/etc/wsl.conf` e rode `wsl --shutdown` no Windows:

```ini /etc/wsl.conf
[boot]
systemd=true
```

## Quando usar uma VM completa

Prefira uma VM quando precisar de snapshots, rede própria, boot isolado ou de um laboratório de servidor completo.

> [!atencao] WSL não é produção
>
> Ele é um ambiente de desenvolvimento. Valide a aplicação na plataforma em que ela vai rodar de verdade.

## Quando algo quebra

O módulo **WSL: problemas e soluções** cobre os erros mais comuns. Comece por [descobrir em que camada está o defeito](/conceitos/por-onde-comecar-quando-o-wsl-falha), ou vá direto à [tabela de erros e soluções](/conceitos/erros-do-wsl-e-solucoes).
