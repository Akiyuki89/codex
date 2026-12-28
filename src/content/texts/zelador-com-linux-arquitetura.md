> [!definicao]
>
> Em scripts, **arquitetura limpa** é separar **decidir** de **fazer**. A decisão (“80% já é preocupante?”) vira uma função sem efeitos. A ação (“apague”) fica num lugar conhecido, com poucas portas de entrada.

> [!analogia] O cirurgião e o instrumentador
>
> O cirurgião decide e pede: “pinça”. O instrumentador tem as pinças e sabe entregá-las. Se cada pessoa na sala pegasse o que quisesse da bandeja, **ninguém saberia o que falta** no fim. Aqui, `regras.sh` decide, `sistema.sh` entrega, e toda mudança passa pela mesma mão, que conta uma por uma.

```animacao
cirurgiao-e-instrumentador-linux
```

## Quem pode conhecer o quê

| Parte | Faz | Não pode |
| --- | --- | --- |
| `lib/regras.sh` | Decide | Ler ou mudar o servidor |
| `lib/sistema.sh` | Muda, se for diferente | Saber o que é um mural |
| `passos/` | Diz como cada parte deve ficar | Mudar sem passar pelas mãos |
| `bin/` | Trabalha todo dia no servidor | Trazer regra escondida |
| `instalar.sh` | Encaixa tudo | Nada: ele conhece todas |

Bash não obriga ninguém a respeitar isso. O que segura o desenho é o teste: `regras.sh` é testado num computador sem systemd nem root. Se alguém puser um `df` lá dentro, o teste começa a depender da máquina e reclama.

## As decisões

```bash lib/regras.sh
# shellcheck shell=bash
# Decisões puras: recebem texto, devolvem texto. Nada aqui lê ou muda o servidor.

# nivel_do_disco USADO% ATENCAO CRITICO
nivel_do_disco() {
  if (($1 >= $3)); then echo critico
  elif (($1 >= $2)); then echo atencao
  else echo normal
  fi
}

# horas_ate_encher LIVRE_KB USADO_ANTES_KB USADO_AGORA_KB SEGUNDOS
horas_ate_encher() {
  local cresceu=$(($3 - $2))
  if ((cresceu <= 0 || $4 <= 0)); then echo nunca; return; fi
  echo $(($1 * $4 / cresceu / 3600))
}

# Lê datas AAAA-MM-DD, uma por linha, e escreve as que já podem ser apagadas.
# copias_a_apagar DIAS SEMANAS MESES
copias_a_apagar() {
  local dias=$1 semanas=$2 meses=$3 dia semana mes fica
  local -A vi_semana=() vi_mes=()
  while read -r dia semana mes; do
    fica=nao
    if ((dias > 0)); then dias=$((dias - 1)); fica=sim; fi
    if [[ -z ${vi_semana[$semana]:-} ]] && ((semanas > 0)); then
      vi_semana[$semana]=1; semanas=$((semanas - 1)); fica=sim
    fi
    if [[ -z ${vi_mes[$mes]:-} ]] && ((meses > 0)); then
      vi_mes[$mes]=1; meses=$((meses - 1)); fica=sim
    fi
    if [[ $fica == nao ]]; then echo "$dia"; fi
  done < <(sort -r | date -f - '+%F %G-%V %Y-%m')
}

# quem_investigar CPU MEMORIA DISCO   (quanto tempo se passou esperando, em %)
quem_investigar() {
  if (($2 >= 10)); then echo "memória: procure quem cresceu"
  elif (($3 >= 10)); then echo "disco: procure quem lê e grava"
  elif (($1 >= 10)); then echo "processador: procure quem ocupa os núcleos"
  else echo "nenhum recurso em falta: olhe o programa e a rede"
  fi
}
```

`copias_a_apagar` é a mais delicada do projeto, porque o que ela escreve **será apagado**. Ela guarda três coleções ao mesmo tempo: os dias mais novos, a última cópia de cada semana e a última de cada mês. Uma data só vai para a saída se nenhuma das três a quiser.

## As mãos

```bash lib/sistema.sh
# shellcheck shell=bash
# As mãos do zelador: os poucos jeitos permitidos de mudar o servidor.
MUDANCAS=0

mudou() { MUDANCAS=$((MUDANCAS + 1)); echo "  mudou: $*"; }

# colocar MODO ORIGEM DESTINO   Só grava se for diferente. Responde se mudou.
colocar() {
  if cmp -s "$2" "$3" && [[ $(stat -c %a "$3") == "$1" ]]; then return 1; fi
  # Trocar o nome é instantâneo: ninguém lê o arquivo pela metade.
  if ! { install -D -m "$1" "$2" "$3.novo" && mv "$3.novo" "$3"; }; then
    echo "Não consegui gravar $3" >&2; exit 1
  fi
  mudou "$3"
}

pacotes() {
  local p falta=()
  for p in "$@"; do
    [[ $(dpkg-query -W -f '${db:Status-Status}' "$p" 2>/dev/null) == installed ]] || falta+=("$p")
  done
  ((${#falta[@]})) || return 0
  apt-get update -qq
  DEBIAN_FRONTEND=noninteractive apt-get install -y -qq --no-install-recommends "${falta[@]}" >/dev/null
  mudou "pacotes ${falta[*]}"
}

ligar() {
  systemctl is-enabled -q "$1" && systemctl is-active -q "$1" && return 0
  systemctl enable -q --now "$1"
  mudou "$1 ligado"
}
```

`colocar` é a peça que torna o script repetível. Ela compara conteúdo e permissão. Se nada mudou, responde “não” e **não toca** no arquivo. Quem chamou usa essa resposta para decidir se precisa reiniciar um serviço.

Repare também no `mv` do final. Gravar direto por cima do arquivo deixa um instante em que ele está pela metade. Gravar ao lado e trocar o nome não tem esse instante.

## O primeiro passo

```bash passos/10-base.sh
# shellcheck shell=bash
pacotes python3 sqlite3 rsync curl openssh-server unattended-upgrades

if ! id recados &>/dev/null; then
  useradd --system --home-dir "$DADOS" --shell /usr/sbin/nologin recados
  mudou "usuário recados, que não entra no servidor"
fi

colocar 644 base/20auto-upgrades /etc/apt/apt.conf.d/20auto-upgrades || true
if colocar 644 base/diario.conf /etc/systemd/journald.conf.d/zelador.conf; then
  systemctl restart systemd-journald
fi

colocar 644 servidor.conf /etc/zelador/servidor.conf || true
colocar 644 lib/regras.sh /usr/local/lib/zelador/regras.sh || true
for programa in avisar copiar restaurar vigiar raio-x; do
  colocar 755 "bin/$programa.sh" "/usr/local/sbin/zelador-$programa" || true
done
install -d -m 700 "$COPIAS"
```

```text base/20auto-upgrades
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
```

```text base/diario.conf
[Journal]
SystemMaxUse=200M
MaxRetentionSec=1month
```

O usuário `recados` existe só para rodar o programa: não tem senha nem terminal. As correções de segurança entram sozinhas, e o diário do sistema tem um teto de 200 MB.

## A montagem

```bash instalar.sh
#!/usr/bin/env bash
# O único arquivo que conhece todas as peças e a ordem delas.
set -euo pipefail
cd "$(dirname "$0")"
((EUID == 0)) || { echo "Rode como root."; exit 1; }

source ./servidor.conf
source lib/sistema.sh

for passo in passos/*.sh; do
  echo "${passo#passos/}"
  # shellcheck source=/dev/null
  source "$passo"
done

if ((MUDANCAS)); then echo "Pronto: $MUDANCAS mudanças."
else echo "Pronto: nada mudou."
fi
```

Para acrescentar uma parte, crie um arquivo em `passos/`. O número do nome dá a ordem.

> [!nao] Confiar no set -e de olhos fechados
>
> O `set -e` para o script no primeiro erro, **menos** dentro de `if`, `&&` e `||`. Como `colocar` é chamada desses jeitos, uma falha no `install` seguiria em frente e o script diria “mudou”. Por isso ela trata o próprio erro e sai com `exit 1`. Procure esse caso nos seus scripts.

> [!atencao] ShellCheck é obrigatório
>
> O programa `shellcheck` lê bash e aponta aspas faltando, variável esquecida e armadilhas como essa. Todos os scripts deste projeto passam nele. Onde discordamos, há um comentário `# shellcheck disable=` ao lado, à vista de quem revisar.
