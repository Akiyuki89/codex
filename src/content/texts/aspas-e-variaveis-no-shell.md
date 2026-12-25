Antes de rodar um comando, o shell troca variáveis, curingas e aspas pelos valores. Entender isso evita a maior parte dos erros estranhos.

## Aspas duplas ou simples

```bash
echo "$HOME"    # /home/ana   → aspas duplas permitem a troca
echo '$HOME'    # $HOME       → aspas simples mantêm o texto
```

Sem aspas, o valor ainda é **cortado nos espaços**. Este é o erro mais comum em scripts:

```bash
arquivo="meu arquivo.txt"

ls $arquivo      # procura "meu" e "arquivo.txt"
ls "$arquivo"    # procura "meu arquivo.txt"
```

> [!sim] Regra simples
>
> Coloque aspas duplas em toda variável: `"$arquivo"`. Use aspas simples quando quiser o texto exato.

## Variáveis

```bash
nome="api"               # sem espaços em volta do =
echo "${nome}-prod"      # api-prod; as chaves marcam o fim do nome

export NODE_ENV=production   # os programas filhos também recebem
PORT=4000 node server.js     # vale só para este comando

hoje="$(date +%F)"       # guarda a saída de um comando
echo "$((2 + 3))"        # 5; conta com inteiros
```

Sem o `export`, a variável existe só no shell atual. Use `env` para ver as que são passadas aos programas.

## PATH — onde o shell procura os comandos

Quando você digita `node`, o shell procura o programa nas pastas do `PATH`, na ordem, e usa o **primeiro** que achar.

```bash
echo "$PATH"
type -a node        # todos os "node" encontrados, em ordem

export PATH="$HOME/.local/bin:$PATH"   # acrescenta uma pasta no começo
```

> [!atencao] "Funciona no terminal, mas não no cron"
>
> Quase sempre é o `PATH`. O cron e o systemd não leem o seu `.bashrc`. Neles, use o caminho completo do programa.

A pasta atual não faz parte do `PATH`. Por isso um programa local precisa de `./script.sh`.

## Deixar permanente

O que você define no terminal some ao fechá-lo. Para manter, escreva no arquivo do seu shell:

```bash
# ~/.bashrc ou ~/.zshrc
export EDITOR=vim
alias ll='ls -lah'
```

Depois, rode `source ~/.bashrc` ou abra outro terminal.
