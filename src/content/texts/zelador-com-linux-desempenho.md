> [!definicao]
>
> Um servidor **lento** é um servidor em que alguém **espera**: por processador, por memória, por disco ou por outro computador. Descobrir por qual deles vem antes de qualquer ajuste.

> [!analogia] O trânsito de helicóptero
>
> Do carro, você só sabe que parou. Pode trocar de faixa, buzinar, pegar um atalho e parar de novo. Do helicóptero, dá para ver **onde está o caminhão atravessado**. O raio-x é o helicóptero: primeiro o mapa, depois o volante.

```animacao
transito-de-helicoptero-linux
```

## O raio-x

```bash bin/raio-x.sh
#!/usr/bin/env bash
# zelador-raio-x [SEGUNDOS]   quem está esperando, e por culpa de quem
set -euo pipefail
source /usr/local/lib/zelador/regras.sh
cd /sys/fs/cgroup
segundos=${1:-5}

# Tempo total de espera, em microssegundos, desde que o servidor ligou.
espera() { awk '/^some/ { sub("total=", "", $5); print $5 }' "$1.pressure"; }
uso() {
  local p
  for p in system.slice/*.service; do
    awk -v s="${p##*/}" '/^usage_usec/ { print s, $2 }' "$p/cpu.stat" 2>/dev/null
  done | sort
}

declare -A antes=(); for r in cpu memory io; do antes[$r]=$(espera $r); done
uso_antes=$(uso)
sleep "$segundos"
porcento() { echo $((($(espera "$1") - antes[$1]) / (segundos * 10000))); }
cpu=$(porcento cpu); mem=$(porcento memory); io=$(porcento io)

printf 'Tempo com alguém esperando, nos últimos %s s\n' "$segundos"
printf '  processador %3s%%\n  memória     %3s%%\n  disco       %3s%%\n' "$cpu" "$mem" "$io"
printf 'Pista: %s\n\n' "$(quem_investigar "$cpu" "$mem" "$io")"

printf '%-34s %8s %10s %12s\n' serviço núcleos memória 'espera (CPU)'
join <(echo "$uso_antes") <(uso) |
  awk -v s="$segundos" '{ printf "%s %.2f\n", $1, ($3 - $2) / s / 1000000 }' |
  sort -k2 -nr | head -5 |
  while read -r nome nucleos; do
    pasta=system.slice/$nome
    printf '%-34s %8s %8s MB %11s%%\n' "$nome" "$nucleos" $(($(<"$pasta/memory.current") / 1048576)) \
      "$(awk '/^some/ { sub("avg10=", "", $2); print int($2) }' "$pasta/cpu.pressure")"
  done
```

O systemd põe cada serviço num [cgroup](/conceitos/cgroups), um grupo de processos com contador próprio. O raio-x lê os contadores duas vezes e compara. São dois tipos de número:

| Coluna | Pergunta |
| --- | --- |
| núcleos | Quem está **usando**? |
| espera (CPU) | Quem está **sofrendo**? |

Quase sempre são serviços diferentes. O culpado tem muito uso. A vítima tem muita espera.

## Uma lentidão de propósito

Este programa finge vinte pessoas lendo o mural:

```py medir/latencia.py
"""Vinte pessoas lendo o mural sem parar. Uso: latencia.py SEGUNDOS"""
import http.client, sys, threading, time

fim, tempos, erros = time.monotonic() + float(sys.argv[1]), [], []


def pessoa():
    while time.monotonic() < fim:
        inicio = time.monotonic()
        try:
            c = http.client.HTTPConnection("127.0.0.1", 8080, timeout=5)
            c.request("GET", "/recados")
            c.getresponse().read()
            c.close()
            tempos.append((time.monotonic() - inicio) * 1000)
        except OSError:
            erros.append(1)
        time.sleep(0.01)


turma = [threading.Thread(target=pessoa) for _ in range(20)]
[p.start() for p in turma]
[p.join() for p in turma]
tempos.sort()
p = lambda x: tempos[int(len(tempos) * x)]
print(f"pedidos/s {len(tempos) / float(sys.argv[1]):5.0f}   p50 {p(0.5):6.1f} ms   p99 {p(0.99):6.1f} ms   erros {len(erros)}")
```

E este liga ao lado um “relatório” que usa todo o processador que encontrar:

```bash medir/vizinho.sh
#!/usr/bin/env bash
# O mural com um vizinho barulhento: solto, e depois posto em segundo plano.
set -euo pipefail
cd "$(dirname "$0")/.."
barulho() { # NOME PROPRIEDADES...
  local nome=$1; shift
  systemd-run -q --unit="$nome" "$@" /bin/sh -c 'for i in 1 2 3 4 5 6 7 8; do sha256sum /dev/zero & done; wait'
  sleep 2
}
# Quem mede tem prioridade nos três casos, para medir o mural e não a si mesmo.
medir() { systemd-run -q --pipe --wait -p CPUWeight=10000 --working-directory="$PWD" python3 medir/latencia.py 12; }

curl -s -d 'um recado' http://127.0.0.1:8080/recados >/dev/null
echo "sozinho:"; medir
barulho relatorio -p CPUWeight=200
echo "vizinho solto:"; medir & sleep 4
zelador-raio-x 5 >/tmp/raio-x; wait; cat /tmp/raio-x
systemctl stop relatorio
barulho relatorio -p CPUWeight=idle
echo "vizinho em segundo plano:"; medir
systemctl stop relatorio
```

Resultado num Debian 13 com dois processadores, num contêiner:

```text
sozinho:
pedidos/s  1707   p50    1.3 ms   p99    6.3 ms   erros 0
vizinho solto:
pedidos/s  1019   p50    8.9 ms   p99   25.6 ms   erros 0
Tempo com alguém esperando, nos últimos 5 s
  processador  92%
  memória       0%
  disco         0%
Pista: processador: procure quem ocupa os núcleos

serviço                           núcleos   memória espera (CPU)
relatorio.service                      1.24        6 MB          55%
recados.service                        0.54       11 MB          34%
run-p21710-i2023604.service            0.21       10 MB           1%
systemd-logind.service                 0.00        1 MB           0%
systemd-journald.service               0.00        1 MB           0%
vizinho em segundo plano:
pedidos/s  1688   p50    1.2 ms   p99    6.9 ms   erros 0
```

Em cinco segundos, o raio-x conta a história: o recurso é o processador, `relatorio` ocupa mais de um núcleo, e `recados` passa um terço do tempo na fila. O serviço `run-…` é o próprio medidor.

A solução foi uma linha, `CPUWeight=idle`. O relatório **não perdeu** o direito ao processador: ele fica com tudo o que o mural não usar. A cópia de segurança da madrugada tem a mesma linha.

## O segundo que não era do servidor

Na primeira medição, com o vizinho solto, o p99 deu **1000,7 ms**. Redondo demais para ser trabalho.

Tempo redondo cheira a **prazo vencendo**. O servidor HTTP do Python aceita só 5 conexões na fila de entrada. As outras batiam na porta e não ouviam resposta. O TCP espera um segundo e bate de novo: era esse o segundo. Aumentamos a fila para 128 em `request_queue_size`, e o p99 caiu para 25,6 ms, com o mesmo vizinho. Nenhum processador novo teria resolvido.

## A cópia, medida

```bash medir/copias.sh
#!/usr/bin/env bash
# Compara a cópia ingênua (cp e tar todo dia) com a do zelador. Só no servidor de treino.
set -euo pipefail
source /etc/zelador/servidor.conf
export TZ=UTC
pasta=/var/tmp/medir; rm -rf "$pasta"; mkdir -p "$pasta"
cronometro() { local t=$EPOCHREALTIME; "$@" >/dev/null; echo "$(((${EPOCHREALTIME/./} - ${t/./}) / 1000)) ms"; }

systemctl stop recados; umount "$DADOS" 2>/dev/null || true # sai do disco pequeno dos testes
mkdir -p "$DADOS/anexos"
sqlite3 "$DADOS/recados.db" 'PRAGMA journal_mode = WAL; CREATE TABLE IF NOT EXISTS recados (id INTEGER PRIMARY KEY, texto TEXT NOT NULL)' >/dev/null

echo "1. Copiar o banco enquanto alguém grava"
gravar() { while :; do
  sqlite3 -cmd '.timeout 5000' "$DADOS/recados.db" "BEGIN; INSERT INTO recados(texto) SELECT hex(randomblob(400)) FROM generate_series(1,50); DELETE FROM recados WHERE id < (SELECT max(id) - 3000 FROM recados); COMMIT; PRAGMA wal_checkpoint;" >/dev/null
done; }
gravar & gravador=$!; trap 'kill $gravador 2>/dev/null || true' EXIT; sleep 1
ruins_cp=0; ruins_sqlite=0
for i in {1..100}; do
  cp "$DADOS/recados.db" "$pasta/cp.db"
  [[ $(sqlite3 "$pasta/cp.db" 'PRAGMA integrity_check' 2>&1 | head -1) == ok ]] || ruins_cp=$((ruins_cp + 1))
  rm -f "$pasta/bom.db"; sqlite3 -cmd '.timeout 10000' "$DADOS/recados.db" "VACUUM INTO '$pasta/bom.db'"
  [[ $(sqlite3 "$pasta/bom.db" 'PRAGMA integrity_check' 2>&1 | head -1) == ok ]] || ruins_sqlite=$((ruins_sqlite + 1))
done
kill $gravador
echo "   cp: $ruins_cp de 100 estragadas    VACUUM INTO: $ruins_sqlite de 100"

echo "2. Sete dias de cópia: 4.000 fotos de 10 KB, 20 novas por dia"
for i in {1..4000}; do head -c 10240 /dev/urandom >"$DADOS/anexos/$i.jpg"; done
rm -rf "${COPIAS:?}"/*
for dia in {1..7}; do
  for i in {1..20}; do head -c 10240 /dev/urandom >"$DADOS/anexos/novo-$dia-$i.jpg"; done
  t1=$(cronometro tar czf "$pasta/dia-$dia.tar.gz" -C "$DADOS" .)
  t2=$(HOJE=2026-12-0$dia cronometro zelador-copiar)
  echo "   dia $dia   tar: $t1    zelador: $t2"
done
echo "   ocupado   tar: $(du -cm "$pasta"/dia-*.gz | tail -1 | cut -f1) MB    zelador: $(du -sm "$COPIAS" | cut -f1) MB"
rm -rf "$pasta"
```

```text
1. Copiar o banco enquanto alguém grava
   cp: 14 de 100 estragadas    VACUUM INTO: 0 de 100
2. Sete dias de cópia: 4.000 fotos de 10 KB, 20 novas por dia
   dia 1   tar: 923 ms    zelador: 322 ms
   dia 2   tar: 940 ms    zelador: 240 ms
   dia 7   tar: 971 ms    zelador: 233 ms
   ocupado   tar: 290 MB    zelador: 69 MB
```

Tiramos daqui as linhas dos dias 3 a 6, parecidas com a do dia 2. Em outras rodadas, o `cp` estragou de 7 a 18 cópias em cada 100. É a pior espécie de defeito: funciona quase sempre.

O espaço caiu para um quarto. O tempo também caiu, e aí cabe um aviso: com a máquina ocupada, uma das rodadas do nosso programa levou de 0,3 a 2,3 segundos. O ganho de **espaço** é garantido pelo desenho. O de **tempo** depende do dia.

> [!nao] Mexer no kernel como primeiro passo
>
> Listas de `sysctl` copiadas da internet raramente tocam no recurso que falta. Meça a espera, mude **uma** coisa e meça de novo, com o mesmo programa.

> [!atencao] O raio-x não vê tudo
>
> Se os três números derem zero e o site continuar lento, o servidor está **esperando alguém de fora**: um banco em outra máquina, uma API, o DNS. Aí a investigação continua com [`strace`, `lsof` e `tcpdump`](/conceitos/strace-lsof-e-tcpdump).
