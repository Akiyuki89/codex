> [!definicao]
>
> Um **script de criação** faz, em ordem, o que alguém faria nas telas: criar o projeto, etiquetar, escolher o portão e gerar um token. Todo projeto nasce **igual**, e ninguém esquece um passo.

> [!analogia] A ficha de entrada
>
> Sem ficha, cada atendente recebe o carro de um jeito: um anota a placa, outro o telefone, um terceiro nada. Com a **ficha de entrada**, os campos são os mesmos para todos, e falta de placa **não passa do portão**. O carro entra em dois minutos, e não falta nada na hora de devolver.

```animacao
ficha-de-entrada-sonar
```

## O roteiro

```bash novo-projeto.sh
#!/usr/bin/env bash
# uso: bash novo-projeto.sh <area-sistema-parte> <time>
set -euo pipefail
chave=$1; time=$2
api() { curl -sS -u "$SONAR_TOKEN:" "$SONAR/api/$1" "${@:2}"; }

if ! [[ $chave =~ ^[a-z]+-[a-z]+-[a-z]+$ ]]; then
  echo "nome fora do padrão: use area-sistema-parte"; exit 1
fi

if [ "$(api "projects/search?projects=$chave" | jq .paging.total)" -eq 0 ]; then
  api projects/create -X POST -d project="$chave" -d name="$chave" -d visibility=private > /dev/null
  echo "criado: $chave"
else
  echo "já existe: $chave"
fi

api project_tags/set -X POST -d project="$chave" -d tags="time-$time"
api qualitygates/select -X POST -d projectKey="$chave" --data-urlencode "gateName=Sonar way"
echo "dono: time-$time"
```

```bash
bash novo-projeto.sh vendas-caixa-api vendas
bash novo-projeto.sh vendas-caixa-api vendas
bash novo-projeto.sh Teste vendas
```

```text saída
criado: vendas-caixa-api
dono: time-vendas
já existe: vendas-caixa-api
dono: time-vendas
nome fora do padrão: use area-sistema-parte
```

Na segunda vez ele **não** quebrou, e na terceira barrou o nome. Um script que pode rodar de novo sem medo se chama **idempotente**.

## O token do projeto

Cada CI recebe um token que só serve para **analisar aquele projeto**. Se vazar, o estrago é pequeno:

```bash
curl -s -u "$SONAR_TOKEN:" -X POST "$SONAR/api/user_tokens/generate" \
  -d name="ci vendas-caixa-api" -d type=PROJECT_ANALYSIS_TOKEN \
  -d projectKey=vendas-caixa-api -d expirationDate=2027-12-31 | jq -r .token
```

O valor aparece **uma vez só**. Mande direto para o cofre do CI, sem passar por mensagem ou e-mail.

```ramos
Script, ou deixar o scanner criar sozinho?
Poucos projetos, um time -> O scanner cria na primeira análise, se o token puder
Vários times -> Script, com nome conferido
Já usa Terraform -> Existe um provedor da comunidade para o SonarQube
```

> [!nao] O scanner também cria
>
> Se o token tiver a permissão **Create Projects**, a primeira análise cria o projeto com qualquer chave, inclusive a digitada errada. Em servidor de muitos times, tire essa permissão e deixe só o script.

> [!atencao] Ficha para todo mundo
>
> Os mesmos campos, na mesma ordem, e nome errado não passa do portão.
