> [!definicao]
>
> Provocar um **incidente** de propósito é a melhor forma de treinar a investigação. Você conhece a causa e pode conferir se os seus gráficos levariam alguém até ela. Fazemos numa cópia, com hora para acabar.

> [!analogia] Os caixas ao telefone
>
> Cada caixa do mercado liga para um amigo **antes** de liberar o cliente. O amigo sempre atende rápido, e ninguém liga para isso. Um dia ele demora. Os dez caixas ficam com o telefone na orelha, e até quem só queria saber o preço do leite não consegue.

```animacao
caixa-com-telefone-observabilidade
```

## O defeito que passou por todos

Lembra da última linha da tabela? É esta versão da agenda:

```text medir/versao-antiga.diff
         if (!rows[0]) return await desistir('ja-marcou')
+        if (process.env.SMS) { // em teste, não manda
+          await fetch(process.env.SMS, { method: 'POST', body: JSON.stringify({ cartao }), signal: AbortSignal.timeout(5_000) })
+          await conexao.query('UPDATE marcacoes SET avisada_em = now() WHERE id = $1', [rows[0].id])
+        }
         await conexao.query('COMMIT')
```

O `if` diz “em teste, não manda”. Parece cuidado, e é ele que **esconde** o defeito da camada que poderia pegá-lo.

## A provocação

```bash medir/incidente.sh
#!/usr/bin/env bash
# Provoca o incidente e anota a linha do tempo. Uso: medir/incidente.sh antiga|atual
set -euo pipefail
cd "$(dirname "$0")/.."
prom=http://127.0.0.1:${PORTA_PROMETHEUS:-9090}; versao=${1:-antiga}
if [[ $versao == antiga ]]; then
  patch -sp1 <medir/versao-antiga.diff; trap 'patch -sRp1 <medir/versao-antiga.diff' EXIT
fi
humor() { docker compose exec -T sms wget -qO- "http://127.0.0.1:3000/humor?ms=$1" >/dev/null; }
um() { curl -s "$prom/api/v1/query" --data-urlencode "query=$1" | jq -r '.data.result[0].value[1] // "0"'; }
relogio() { printf '%3d s  %s\n' $((SECONDS - zero)) "$1"; }

docker compose up -d --build --wait --force-recreate -V >/dev/null 2>&1
k6 run -q -e BASE="${AGENDA:-http://127.0.0.1:8080}" -e RITMO=100 -e TEMPO=200s medir/carga.js >/tmp/k6-incidente.txt 2>&1 & carga=$!
sleep 45; zero=$SECONDS
humor 3000; relogio 'a empresa de mensagens passa a demorar 3 s'
avisou=''; voltou=''
while ((SECONDS - zero < 140)); do
  ruins=$(um agenda:ruins:proporcao_1m)
  if [[ ! $avisou && $(um 'ALERTS{alertstate="firing"}') == 1 ]]; then avisou=1; relogio 'o alerta toca'; fi
  if [[ ! $voltou ]] && ((SECONDS - zero > 75)); then
    voltou=1; humor 40; relogio 'a empresa volta ao normal'
  fi
  if (((SECONDS - zero) % 10 < 5)); then
    printf '%3d s     ruins %5.1f%%   conexões em uso %2s   na fila %3s   avisos pendentes %s\n' $((SECONDS - zero)) "$(jq -n "$ruins*100")" \
      "$(um 'banco_conexoes{estado="em-uso"}')" "$(um 'banco_conexoes{estado="fila"}')" \
      "$(docker compose exec -T banco psql -U postgres -tAc 'SELECT count(*) FROM marcacoes WHERE avisada_em IS NULL')"
  fi
  sleep 5
done
wait $carga || true
grep -E 'http_req_duration\.|http_req_failed\.' /tmp/k6-incidente.txt
```

São 100 pedidos por segundo. No segundo zero, o SMS passa de 40 ms para 3 segundos:

```text
  0 s  a empresa de mensagens passa a demorar 3 s
 11 s     ruins   8.3%   conexões em uso 10   na fila 194
 16 s  o alerta toca
 21 s     ruins  24.1%   conexões em uso 10   na fila 201
 42 s     ruins  63.0%   conexões em uso 10   na fila 201
 62 s     ruins  96.9%   conexões em uso 10   na fila 201
 72 s     ruins 100.0%   conexões em uso 10   na fila 201
 78 s  a empresa volta ao normal
 83 s     ruins 100.0%   conexões em uso  1   na fila   0
114 s     ruins  55.1%   conexões em uso  2   na fila   0
```

A coluna “ruins” olha o último minuto. Por isso ela demora a subir e a descer, embora o serviço tenha voltado na hora.

## A investigação, em quatro perguntas

**1. O que o cliente sente?** Quase tudo falha: ver vagas, listar e marcar. Se só marcar falhasse, a suspeita seria outra. Quando **tudo** falha junto, procure o que tudo usa.

**2. O que dizem os erros?**

```text
3878  GET /vagas        timeout exceeded when trying to connect
1288  GET /marcacoes    timeout exceeded when trying to connect
1243  POST /marcacoes   timeout exceeded when trying to connect
```

Não é o banco recusando. É a agenda sem **conexão livre** para falar com ele.

**3. O banco está ocupado?** As dez conexões estão em uso, e há duzentos pedidos na fila. Mas o PostgreSQL está quase parado. Alguém segura as conexões **sem trabalhar**.

**4. Quem segura?** Só uma rota abre transação. E no meio dela há uma espera pela internet.

A conta fecha: 10 conexões, 3 segundos cada uma, dão pouco mais de 3 marcações por segundo. Chegavam 20.

## A correção

Marcar grava e solta. Um laço separado envia as mensagens que faltam. É o `avisar` do `banco.ts`. A mesma provocação, com a versão atual:

```text
  0 s  a empresa de mensagens passa a demorar 3 s
 31 s     ruins   0.0%   conexões em uso  0   na fila   0   avisos pendentes 526
 73 s     ruins   0.0%   conexões em uso  0   na fila   0   avisos pendentes 1218
 78 s  a empresa volta ao normal
 83 s     ruins   0.0%   conexões em uso  3   na fila   0   avisos pendentes 545
 93 s     ruins   0.0%   conexões em uso  0   na fila   0   avisos pendentes 7
```

| Os 200 segundos inteiros | Antes | Depois |
| --- | --- | --- |
| Pedidos com erro | 6.409 (32%) | **0** |
| Resposta, p99 | 4.750 ms | **7,7 ms** |

O problema não sumiu: virou uma fila de mensagens atrasadas, que se esvaziou em quinze segundos. Quem marcou recebeu o SMS um pouco depois, e **ninguém ficou sem vaga**.

> [!nao] Aumentar o número de conexões
>
> Com 60 conexões, a agenda aguentaria este caso. Com um SMS de 10 segundos, pararia do mesmo jeito, e o banco teria mais peso para carregar. O remédio é **não esperar ninguém** com a conexão na mão.

> [!atencao] A regra que ficou
>
> Nada de rede dentro de transação. Procure no seu projeto: um `fetch`, um envio de e-mail ou uma fila entre o `BEGIN` e o `COMMIT`. Costuma haver um, e ele funciona há **anos**, porque o outro lado sempre respondeu rápido.
