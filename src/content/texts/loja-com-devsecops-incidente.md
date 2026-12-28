> [!definicao]
>
> **Responder a um incidente** é ter combinado antes o que fazer quando der errado. Na hora, ninguém pensa bem. Um roteiro curto e treinado vale mais do que uma pessoa brilhante acordada às três da manhã.

> [!analogia] O cartão roubado
>
> Você percebe a compra estranha. Antes de descobrir **quem** foi, liga e bloqueia o cartão. Anota a hora e o valor. Depois chega um cartão novo, com outro número. Ninguém passa a noite procurando o ladrão com o cartão velho ainda valendo.

```animacao
cartao-roubado-devsecops
```

## O que vazou

A chave que assina as sessões. Quem a tem não precisa de senha: escreve “sou a gerência”, assina, e a loja acredita. É por isso que a falha 7, a chave no código, é tão grave.

## Como perceber

Toda entrada verdadeira escreve `entrou` no diário, com o número da sessão. Uma sessão fabricada age **sem nunca ter entrado**:

```js incidente/procurar.mjs
// Lê o diário da loja e aponta sessões que agiram sem nunca ter entrado. Uso: node procurar.mjs < diario.txt
import { createInterface } from 'node:readline'

const entradas = new Set(), suspeitas = new Map()
for await (const linha of createInterface({ input: process.stdin })) {
  let e
  try { e = JSON.parse(linha) } catch { continue }
  if (e.evento === 'entrou') entradas.add(e.sessao)
  else if (e.sessao && !entradas.has(e.sessao)) suspeitas.set(e.sessao, [...(suspeitas.get(e.sessao) ?? []), e])
}
for (const [sessao, eventos] of suspeitas) {
  console.log(`sessão ${sessao}: ${eventos.length} ação(ões) sem entrada, como a pessoa ${eventos[0].pessoa}`)
  for (const e of eventos) console.log(`   ${e.hora.slice(11, 19)}  ${e.evento}  de ${e.de}`)
}
console.log(suspeitas.size ? 'Alguém tem a nossa chave de assinar sessões.' : 'Toda ação tem uma entrada.')
process.exitCode = suspeitas.size ? 1 : 0
```

## Como conter

```bash incidente/trocar-chave.sh
#!/usr/bin/env bash
# Troca a chave das sessões. "rotina" mantém a antiga por oito horas; "vazou" a derruba agora.
set -euo pipefail
cd "$(dirname "$0")/.."; arquivo=segredos/chaves; modo=${1:?rotina ou vazou}
antiga=$(cut -d, -f1 "$arquivo"); numero=${antiga%%:*}
numero=${numero#k}; nova="k$((numero + 1)):$(openssl rand -hex 32)"
umask 077
if [[ $modo == vazou ]]; then echo "$nova" >"$arquivo.nova"; else echo "$nova,$antiga" >"$arquivo.nova"; fi
cat "$arquivo.nova" >"$arquivo"; rm "$arquivo.nova"
docker compose up -d --force-recreate --wait loja >/dev/null 2>&1
echo "assinando com k$((numero + 1)). $([[ $modo == vazou ]] && echo 'Todos precisam entrar de novo.' || echo 'Quem está dentro continua.')"
```

São duas trocas com o mesmo programa. Na de **rotina**, a chave nova assina, e a antiga ainda confere: ninguém percebe. Na de **vazamento**, a antiga sai da lista no mesmo instante, e todos entram de novo.

## O simulado

```bash incidente/exercicio.sh
#!/usr/bin/env bash
# Simulado: a chave das sessões vazou. Usa só a nossa loja, com a nossa chave de treino.
set -euo pipefail
cd "$(dirname "$0")/.."
base=http://127.0.0.1:${PORTA_LOJA:-8080}; zero=$SECONDS
anote() { printf '%3d s  %s\n' $((SECONDS - zero)) "$1"; }
vendas() { curl -s -o /dev/null -w '%{http_code}' -H "cookie: sessao=$1" "$base/gerencia/vendas"; }
entrar() { curl -s -D - -o /dev/null -H "origin: $base" -d '{"email":"gil@exemplo.com","senha":"senha-de-gil"}' "$base/entrar" | sed -nE 's/^set-cookie: sessao=([^;]+).*/\1/Ip'; }

mkdir -p segredos; umask 077; echo "k1:$(openssl rand -hex 32)" >segredos/chaves
docker compose up -d --force-recreate --wait >/dev/null 2>&1
gil=$(entrar); anote "o Gil entra e vê as vendas: $(vendas "$gil")"
# O que faria quem achou a chave: assinar a própria sessão, sem passar pela senha.
falsa=$(node --input-type=module -e "import { sessoes } from './src/sessao.ts'
  import { readFileSync } from 'node:fs'
  console.log(sessoes(readFileSync('segredos/chaves', 'utf8').trim()).abrir({ id: 3, papel: 'gerente' }).texto)")
anote "alguém com a chave vê as vendas: $(vendas "$falsa")"

mkdir -p saida; docker compose logs --no-log-prefix loja >saida/diario.txt # 1. guardar a prova antes de mexer
node incidente/procurar.mjs <saida/diario.txt || true                         # 2. entender
bash incidente/trocar-chave.sh vazou                                          # 3. conter
anote "a sessão falsa agora: $(vendas "$falsa")"
anote "a sessão antiga do Gil: $(vendas "$gil")"
gil=$(entrar); anote "o Gil entra de novo e vê as vendas: $(vendas "$gil")"
docker compose logs --no-log-prefix loja | node incidente/procurar.mjs
bash incidente/trocar-chave.sh rotina
anote "depois de uma troca de rotina, o Gil continua dentro: $(vendas "$gil")"
```

```text
  6 s  o Gil entra e vê as vendas: 200
  6 s  alguém com a chave vê as vendas: 200
sessão 18b74011: 1 ação(ões) sem entrada, como a pessoa 3
   11:38:41  viu-vendas  de ::ffff:10.231.70.1
Alguém tem a nossa chave de assinar sessões.
assinando com k2. Todos precisam entrar de novo.
 12 s  a sessão falsa agora: 401
 12 s  a sessão antiga do Gil: 401
 12 s  o Gil entra de novo e vê as vendas: 200
Toda ação tem uma entrada.
assinando com k3. Quem está dentro continua.
 19 s  depois de uma troca de rotina, o Gil continua dentro: 200
```

Os segundos são de um roteiro ensaiado, com quem já sabia a resposta. Num dia real, quase todo o tempo vai em **perceber**. Por isso `procurar.mjs` deveria rodar sozinho, a cada poucos minutos.

## O roteiro no papel

| Passo | O que fazer | Quem |
| --- | --- | --- |
| 1. Guardar | Copiar o diário para fora do servidor, antes de reiniciar qualquer coisa | Quem percebeu |
| 2. Entender | `procurar.mjs`: quais sessões, o que viram, desde quando | Quem conhece a loja |
| 3. Conter | `trocar-chave.sh vazou` | Quem tem acesso ao servidor |
| 4. Procurar a origem | De onde a chave saiu? Código, cópia, tela compartilhada? | Dupla |
| 5. Avisar | Se dado pessoal foi visto, a LGPD pede aviso à ANPD e às pessoas quando houver risco relevante | Quem responde pela empresa |
| 6. Aprender | Conversa sem culpados, com mudança, dono e data | Todos |

O passo 1 vem primeiro por um motivo prático. A contenção **recria** o contêiner, e o diário dele some junto.

> [!nao] Apagar tudo e reinstalar
>
> Dá alívio e destrói a prova. Sem saber por onde a chave saiu, a nova sai pelo mesmo lugar na semana seguinte.

> [!atencao] Treine com data marcada
>
> Uma vez por trimestre, alguém sorteia um cartão: “a chave vazou”, “o fornecedor foi invadido”. A equipe segue o roteiro por meia hora. O roteiro **sempre** tem um passo que não funciona mais, e é melhor descobrir com café.
