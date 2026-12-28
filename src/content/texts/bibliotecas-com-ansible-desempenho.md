> [!definicao]
>
> Numa frota, há dois desempenhos. O de quem **opera**: quanto demora conferir tudo. E o de quem **usa**: quantos erros apareceram enquanto você trabalhava. O segundo vale mais.

> [!analogia] Os correios de bicicleta
>
> Um carteiro só visita nove casas, uma por uma, e volta à agência depois de cada carta. Três coisas o aceleram: **mais carteiros**, levar **todas as cartas da casa de uma vez** e anotar o endereço para não perguntar de novo amanhã.

```animacao
correios-de-bicicleta-ansible
```

## A conferência

```bash medir/velocidade.sh
#!/usr/bin/env bash
# A mesma conferência, que não muda nada, com o Ansible de fábrica e com cada ajuste.
set -euo pipefail
cd "$(dirname "$0")/.."
export ANSIBLE_FORKS=5 ANSIBLE_PIPELINING=False ANSIBLE_GATHERING=implicit ANSIBLE_CACHE_PLUGIN=memory
medir() { # NOME VARIAVEL=VALOR…
  local nome=$1 tempos=(); shift
  export "$@"
  ansible-playbook -i inventarios/producao site.yml >/dev/null # aquece
  for _ in 1 2 3; do
    local t=$EPOCHREALTIME
    ansible-playbook -i inventarios/producao site.yml >/dev/null
    tempos+=($(((${EPOCHREALTIME/./} - ${t/./}) / 1000)))
  done
  printf '%-34s %6s ms\n' "$nome" "$(printf '%s\n' "${tempos[@]}" | sort -n | sed -n 2p)"
}
medir 'de fábrica' ANSIBLE_FORKS=5
medir '+ 20 servidores por vez' ANSIBLE_FORKS=20
medir '+ pipelining' ANSIBLE_PIPELINING=True
medir '+ memória dos fatos' ANSIBLE_GATHERING=smart ANSIBLE_CACHE_PLUGIN=jsonfile
```

```text
de fábrica                          17861 ms
+ 20 servidores por vez             13338 ms
+ pipelining                        11464 ms
+ memória dos fatos                 10043 ms
```

É o tempo do meio de três rodadas de `site.yml` que não mudam nada, em nove servidores, com ansible-core 2.22, num computador de 16 processadores lógicos.

| Ajuste | O que faz | Ganho |
| --- | --- | --- |
| `forks = 20` | Fala com vinte servidores por vez, no lugar de cinco | 4,5 s |
| `pipelining` | Manda o módulo pela conexão aberta, sem gravar arquivo antes | 1,9 s |
| `fact_caching` | Guarda as características do servidor por duas horas | 1,4 s |

São ganhos honestos e **modestos**: juntos, cortaram 44% do tempo. Muito texto promete dez vezes. Aqui, os servidores estão na mesma máquina, e a rede não custa nada. O `pipelining` evita idas e voltas, e o ganho dele cresce com a distância.

Com vinte servidores, o ajuste de `forks` pesaria mais. De fábrica, seriam quatro turnos de cinco. Isso é conta, e não medição.

Deixamos de fora a estratégia `free`, em que cada servidor segue no próprio ritmo. O trabalho em ondas **precisa** que os servidores andem juntos.

## O que o leitor viu

Vinte leitores consultam o catálogo pela porta de entrada, sem parar:

```py medir/leitores.py
"""Vinte leitores consultando o catálogo enquanto um comando roda.  leitores.py URL comando..."""
import http.client, subprocess, sys, threading, time
from collections import Counter
from urllib.parse import urlsplit

endereco, ligado = urlsplit(sys.argv[1]), True
certos, falhas, ultimo, silencio = Counter(), 0, time.monotonic(), 0.0
trava = threading.Lock()


def leitor():
    global falhas, ultimo, silencio
    # Uma conexão por leitor. Abrir uma por pedido esgotaria as portas de quem mede.
    c = http.client.HTTPConnection(endereco.hostname, endereco.port, timeout=3)
    while ligado:
        try:
            c.request("GET", "/livros")
            r = c.getresponse()
            r.read()
            if r.status != 200:
                raise OSError(r.status)
            with trava:
                agora = time.monotonic()
                silencio, ultimo = max(silencio, agora - ultimo), agora
                certos[r.headers["x-versao"]] += 1
        except (OSError, http.client.HTTPException):
            c.close()
            with trava:
                falhas += 1
        time.sleep(0.02)


turma = [threading.Thread(target=leitor) for _ in range(20)]
[p.start() for p in turma]
time.sleep(2)
saida = subprocess.run(sys.argv[2:], capture_output=True, text=True)
time.sleep(3)
ligado = False
[p.join() for p in turma]
silencio = max(silencio, time.monotonic() - ultimo)
print(f"falhas {falhas}   certos {dict(certos)}   maior silêncio {silencio * 1000:.0f} ms   saída {saida.returncode}")
```

O rival faz o que quase todo mundo escreve primeiro:

```yaml de-uma-vez.yml
# O que quase todo mundo escreve primeiro: a mesma role, em todos de uma vez.
- name: Trocar a versão de uma vez
  hosts: catalogo
  become: true
  roles: [catalogo]
```

```bash medir/ondas.sh
#!/usr/bin/env bash
# De uma vez contra em ondas, com leitores consultando. Rode na mesa de trabalho.
set -uo pipefail
cd "$(dirname "$0")/.."
site=http://porta-1:8080
tocar() { ansible-playbook -i inventarios/producao "$@"; }
versoes() { ansible -i inventarios/producao catalogo -m command -a 'readlink /opt/catalogo/atual' | grep -o 'versoes/.*' | sort | uniq -c | xargs; }
base() { tocar de-uma-vez.yml -e catalogo_versao=1.0.0 >/dev/null; sleep 3; }

for versao in 1.1.0 1.2.0; do
  echo "== de 1.0.0 para $versao"
  base
  echo "de uma vez: $(python3 medir/leitores.py $site ansible-playbook -i inventarios/producao de-uma-vez.yml -e catalogo_versao=$versao)"
  echo "            ficou: $(versoes)"
  base
  echo "em ondas:   $(python3 medir/leitores.py $site ansible-playbook -i inventarios/producao atualizar.yml -e catalogo_versao=$versao)"
  echo "            ficou: $(versoes)"
done
tocar site.yml >/dev/null
```

```text
== de 1.0.0 para 1.1.0
de uma vez: falhas 61   certos {'1.0.0': 2536, '1.1.0': 1392}   maior silêncio 23 ms   saída 0
            ficou: 8 versoes/1.1.0
em ondas:   falhas 0   certos {'1.0.0': 4065, '1.1.0': 3783}   maior silêncio 20 ms   saída 0
            ficou: 8 versoes/1.1.0
== de 1.0.0 para 1.2.0
de uma vez: falhas 14057   certos {'1.0.0': 2631}   maior silêncio 16770 ms   saída 2
            ficou: 8 versoes/1.2.0
em ondas:   falhas 0   certos {'1.0.0': 8812}   maior silêncio 20 ms   saída 2
            ficou: 8 versoes/1.0.0
```

Leia os dois últimos pares. A mesma role, a mesma versão ruim, o mesmo comando de um segundo para digitar. De um jeito, o site ficou **fora do ar até alguém consertar**: o silêncio de 17 segundos é só o tempo em que ficamos olhando. Do outro, ninguém percebeu.

A troca em ondas é mais lenta para quem opera: 14 segundos. É o preço, e ele é pago por uma pessoa só.

## O erro que era do medidor

Na primeira medição, a troca em ondas apareceu com **3.680 falhas**. Pior que a de uma vez!

O registro do HAProxy dizia o contrário: em momento nenhum faltou servidor. O culpado era o próprio medidor. Ele abria uma conexão nova por pedido, perto de mil por segundo, e **esgotou as portas** da máquina de onde media. Cada leitor passou a manter a conexão aberta, e as falhas falsas sumiram.

> [!nao] Acreditar no primeiro número
>
> Um resultado que contraria o desenho pede uma segunda testemunha, antes de uma mudança no sistema. Aqui foi o registro da porta de entrada. Guarde sempre duas visões do mesmo momento.

> [!atencao] Rápido demais também estraga
>
> Com `forks = 100`, uma tarefa que baixa pacotes atinge o repositório interno com cem pedidos juntos. Para essas, use `throttle` na tarefa, que limita só ela.
