> [!definicao]
>
> O **doctl** (diz-se “dóctl” ou “do-control”) é o programa oficial da DigitalOcean para o **terminal**. Cada clique do painel tem um comando equivalente.

> [!analogia] O controle remoto
>
> Dá para levantar do sofá e apertar o botão da televisão. O **controle remoto** faz o mesmo sem sair do lugar, e alguns têm um botão que liga TV, som e luz **de uma vez**. O painel é o botão da TV. O doctl é o controle, e um script é aquele botão especial.

```animacao
controle-remoto-digitalocean
```

## Instalar

```bash
# macOS
brew install doctl

# Ubuntu, com snap
sudo snap install doctl

# qualquer Linux de 64 bits, direto da página oficial
curl -sSLO https://github.com/digitalocean/doctl/releases/download/v2.20.0/doctl-2.20.0-linux-amd64.tar.gz
tar xf doctl-2.20.0-linux-amd64.tar.gz
sudo mv doctl /usr/local/bin

doctl version
```

A versão 2.20.0 é a de dezembro de 2026. No **snap**, o doctl vive isolado e pede licença para usar o `kubectl` e as chaves SSH:

```bash
sudo snap connect doctl:kube-config
sudo snap connect doctl:ssh-keys :ssh-keys
```

## Entrar

Há dois caminhos:

```bash
# 1. abre o navegador e pede sua aprovação
doctl auth login

# 2. pede um token colado, bom para servidores sem tela
doctl auth init --context trabalho
```

Confira se deu certo:

```bash
doctl account get
```

## Várias contas

Cada login vira um **contexto**, com nome:

```bash
doctl auth list
doctl auth switch --context trabalho

# usar outro só neste comando
doctl compute droplet list --context pessoal
```

## Como os comandos se formam

O padrão é `doctl grupo coisa ação`:

```bash
doctl compute droplet list
doctl apps list
doctl databases list
doctl kubernetes cluster list
```

Não sabe o nome? Vá descendo com `--help`:

```bash
doctl --help
doctl compute --help
doctl compute droplet create --help
```

## Para scripts

```bash
# só as colunas que interessam, sem cabeçalho
doctl compute droplet list --format ID,Name,PublicIPv4 --no-header

# tudo, em JSON
doctl compute droplet list --output json | jq -r '.[].name'
```

> [!sim] `--wait` em quem demora
>
> Criar um Droplet leva alguns segundos. Com `--wait`, o comando só termina quando ele está pronto, e a próxima linha do script não tropeça.

> [!nao] `--force` no automático
>
> Ele pula a pergunta “tem certeza?”. Num script com a variável vazia ou o contexto errado, é assim que se apaga produção.

> [!atencao] O contexto é invisível
>
> O terminal não mostra em qual conta você está. Antes de apagar qualquer coisa, rode `doctl auth list` e veja quem está marcado como `(current)`. Melhor ainda: em script, escreva sempre `--context`.
