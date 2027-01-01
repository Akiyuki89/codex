> [!definicao]
>
> Um SonarQube reúne o **código** de todos os sistemas e a **lista dos defeitos** de cada um, com arquivo e linha. Para quem ataca, é um presente. Protegê-lo é tão importante quanto proteger o Git.

> [!analogia] O mapa das rachaduras
>
> O engenheiro fez um mapa com **todas as rachaduras** do prédio, para consertá-las. É um ótimo trabalho. Esse mapa, colado no portão da rua, vira **instrução** para quem quer entrar. O mapa não é ruim: ele só precisa ficar na **sala do engenheiro**.

```animacao
mapa-das-rachaduras-sonar
```

## A lista

| Confira | Por quê |
| --- | --- |
| A senha `admin` foi trocada | É a primeira tentativa de qualquer um |
| Login obrigatório ligado | Sem ele, projeto público é público mesmo |
| Novos projetos nascem privados | Ninguém lembra de fechar depois |
| HTTPS na frente | Tokens e senhas passam pela rede |
| A porta 9000 só é alcançada pelo proxy | Senão, o cadeado da frente não vale |
| O banco não tem porta aberta | Só o SonarQube precisa dele |
| Versão em dia | Falhas conhecidas têm receita pronta |
| Dois ou três administradores | Cada um a mais é uma porta a mais |
| Poucos plugins, com origem conhecida | Eles rodam com os poderes do servidor |
| Backup cifrado, em outra máquina | O backup é o servidor inteiro em um arquivo |

## Confira por fora

Três perguntas, feitas **sem** login:

```bash confere.sh
# uso: bash confere.sh https://sonar.exemplo.com
ok() { [ "$1" = "$2" ] && echo "ok     $3" || echo "ATENÇÃO $3"; }
codigo() { curl -s -o /dev/null -w '%{http_code}' "$@"; }
ok "$(curl -s -u admin:admin "$1/api/authentication/validate" | jq -r .valid)" false "admin/admin não entra"
ok "$(codigo "$1/api/projects/search")" 401 "sem conta, não lista projetos"
ok "$(codigo "$1/api/issues/search")"   401 "sem conta, não lista problemas"
```

```bash
bash confere.sh http://localhost:9000
```

```text saída
ok     admin/admin não entra
ok     sem conta, não lista projetos
ok     sem conta, não lista problemas
```

Rode isto só no **seu** servidor, e deixe na rotina do mês.

## Precisa mesmo estar na internet?

```ramos
Quem precisa alcançar?
Só as pessoas da empresa -> Rede interna, ou VPN
O CI, que roda na nuvem -> Um executor dentro da rede, ou liberar só os endereços dele
Clientes ou parceiros -> Mande um relatório, e não uma conta
O login com GitHub -> Não exige servidor aberto: quem viaja é o navegador da pessoa
```

## Revise quem tem acesso

A cada três meses, uma lista com três perguntas: esta pessoa ainda trabalha aqui? Este token ainda é usado? Este administrador precisa ser administrador?

```bash
curl -s -u "$SONAR_TOKEN:" "$SONAR/api/user_tokens/search?login=admin" |
  jq -r '.userTokens[] | "\(.name)  último uso: \(.lastConnectionDate // "nunca")  vence: \(.expirationDate // "NUNCA")"'
```

Token que nunca vence e não é usado há meses: cancele.

> [!nao] Um servidor de teste esquecido
>
> O SonarQube "só para ver como é", que alguém subiu há dois anos em uma máquina da nuvem, tem o código daquela época e a senha de fábrica. Procure por ele antes que outra pessoa o ache.

> [!atencao] O mapa fica na sala
>
> Saber onde estão as rachaduras é ótimo. Porta fechada, poucas chaves, e o mapa nunca no portão.
