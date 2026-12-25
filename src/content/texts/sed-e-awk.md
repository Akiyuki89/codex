`sed` edita linhas. `awk` trabalha com colunas. Você não precisa dominar as duas linguagens: um punhado de receitas resolve quase tudo.

## Trocar texto com sed

```bash
sed 's/http:/https:/' links.txt      # a primeira ocorrência de cada linha
sed 's/http:/https:/g' links.txt     # todas as ocorrências
sed 's|/var/www|/srv/app|g' site.conf # outro separador, bom para caminhos
sed '/^#/d' app.conf                 # tira as linhas de comentário
sed -n '10,20p' app.js               # mostra só as linhas 10 a 20
```

Esses comandos só mostram o resultado. Para gravar no próprio arquivo, use `-i`, de preferência com cópia:

```bash
sed -i.bak 's/3000/8080/' .env       # altera e guarda .env.bak
diff .env.bak .env
```

> [!atencao] No macOS é diferente
>
> O `sed` do macOS exige um argumento depois do `-i`. O formato `-i.bak`, sem espaço, funciona nos dois sistemas.

## Colunas com awk

O `awk` divide cada linha em campos: `$1` é o primeiro, `$2` o segundo, e `$NF` o último.

Considere um log com IP, método, rota, status e tempo em milissegundos:

```text acesso.log
10.0.0.1 GET / 200 12
10.0.0.2 GET /a 500 90
10.0.0.1 GET /b 200 30
```

```bash
# rotas que deram erro 5xx
awk '$4 >= 500 {print $3}' acesso.log          # /a

# média do tempo de resposta
awk '{soma += $5} END {print soma/NR}' acesso.log   # 44

# requisições por IP
awk '{n[$1]++} END {for (ip in n) print n[ip], ip}' acesso.log
```

O formato é sempre `condição {ação}`. O bloco `END` roda uma vez, depois da última linha, e `NR` é o número de linhas lidas. Para outro separador, use `-F`, como em `awk -F: '{print $1}' /etc/passwd`.

## JSON com jq

Para JSON, não use `sed` nem `awk`. O **jq** entende a estrutura.

```bash
curl -s https://api.github.com/repos/torvalds/linux | jq '.stargazers_count'

jq '.dependencies | keys' package.json          # nomes das dependências
jq -r '.[] | select(.ativo) | .email' users.json # e-mails dos ativos
```

O `-r` tira as aspas, o que ajuda quando o valor vai para outro comando.

> [!nao] Uma linha que ninguém entende
>
> Se o comando já tem cinco pipes e um `awk` de três linhas, escreva um script em Python ou Node. Vai ser mais fácil de manter.
