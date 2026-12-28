> [!definicao]
>
> Testar a plataforma é testar **o que está entre os programas**: redes, permissões, ordem, quedas. Cada programa já tem os próprios testes. Aqui a pergunta é se o conjunto aguenta.

> [!analogia] A brigada do museu
>
> Antes da exposição, a equipe tenta **entrar pela porta dos fundos**, apaga a luz de uma sala e esbarra no pedestal com almofadas em volta. O quadro só é pendurado depois que o museu passou uma noite sendo cutucado.

```animacao
brigada-do-museu-docker
```

## A regra, sem ligar nada

Este roda durante a construção da imagem do avisador. Uma recusa no segundo aviso não pode atrapalhar o terceiro:

```go avisador/aviso_test.go
package main

import (
	"context"
	"errors"
	"testing"
)

type filaFalsa struct {
	avisos    []Aviso
	entregues []int64
}

func (f *filaFalsa) Pegar(context.Context, int) ([]Aviso, error) { return f.avisos, nil }
func (f *filaFalsa) Entregue(_ context.Context, id int64) error {
	f.entregues = append(f.entregues, id)
	return nil
}

type carteiroTeimoso struct{ recusa string }

func (c carteiroTeimoso) Entregar(_ context.Context, chave, _, _ string) error {
	if chave == c.recusa {
		return errors.New("porta fechada")
	}
	return nil
}

func TestUmaRecusaNaoAtrapalhaOsOutros(t *testing.T) {
	fila := &filaFalsa{avisos: []Aviso{{ID: 1}, {ID: 2}, {ID: 3}}}
	quantos, err := Rodada(context.Background(), fila, carteiroTeimoso{recusa: "encomenda-2"})
	if err != nil || quantos != 3 {
		t.Fatalf("quantos=%d err=%v", quantos, err)
	}
	if len(fila.entregues) != 2 || fila.entregues[1] != 3 {
		t.Fatalf("a 2 não podia ser marcada, e a 3 devia: %v", fila.entregues)
	}
}
```

## O vizinho de treino

O serviço de mensagens real custa dinheiro e não falha quando você quer. Este falha sempre na primeira vez:

```js treino/carteiro.mjs
// Serviço de mensagens de mentira. Recusa a primeira tentativa de cada mensagem.
import { createServer } from 'node:http'
const vistas = new Set(), caixas = {}
createServer(async (pedido, resposta) => {
  if (pedido.method === 'GET') return resposta.end(JSON.stringify(caixas))
  let corpo = ''
  for await (const parte of pedido) corpo += parte
  const chave = pedido.headers['idempotency-key']
  if (!vistas.has(chave)) { vistas.add(chave); return resposta.writeHead(500).end() }
  const { para, texto } = JSON.parse(corpo)
  ;(caixas[para] ??= []).push(texto)
  resposta.writeHead(202).end()
}).listen(9000)
```

```yaml compose.treino.yaml
# Só para treinar: docker compose -f compose.yaml -f compose.treino.yaml up
services:
  carteiro:
    image: node:24-alpine
    init: true
    user: node
    command: node /carteiro.mjs
    volumes: ["./treino/carteiro.mjs:/carteiro.mjs:ro"]
    networks: [saida]
```

## Os testes

```bash testes/plataforma.sh
#!/usr/bin/env bash
# Com a plataforma de treino no ar: confere os muros e provoca as falhas.
set -uo pipefail
cd "$(dirname "$0")/.." || exit 1
export COMPOSE_FILE=${COMPOSE_FILE:-compose.yaml:compose.treino.yaml}
source .env; portaria=portaria-$COR; site=http://${ENDERECO:-127.0.0.1:8080}; falhas=0
confere() { if [[ $2 == "$3" ]]; then echo "ok    $1"; else echo "ERRO  $1: esperava [$3], veio [$2]"; falhas=$((falhas + 1)); fi; }
dc() { docker compose "$@" 2>/dev/null; }
pedir() { curl -s -m 8 -o /dev/null -w '%{http_code}' "$@"; }
ate() { local fim=$((SECONDS + $1)); shift; until "$@"; do ((SECONDS < fim)) || return 1; sleep 0.5; done; }
receber() { curl -s -d "{\"apto\":\"$1\",\"descricao\":\"$2\"}" "$site/encomendas" | tr -dc 0-9; }
caixa() { dc exec -T carteiro wget -qO- http://127.0.0.1:9000; }
chegou() { caixa | grep -q "$1"; }

echo "— muros"
confere "o proxy enxerga a portaria" "$(dc exec -T proxy nc -z -w 2 "$portaria" 3000 && echo sim || echo nao)" sim
confere "o proxy não enxerga o banco" "$(dc exec -T proxy nc -z -w 2 banco 5432 && echo sim || echo nao)" nao
confere "a portaria não sai para a internet" "$(dc exec -T "$portaria" wget -q -T 3 -O /dev/null http://1.1.1.1 && echo sai || echo presa)" presa
confere "a portaria não é administradora" "$(dc exec -T "$portaria" id -u)" 1000
confere "nem consegue gravar no próprio disco" "$(dc exec -T "$portaria" touch /app/x && echo grava || echo so-leitura)" so-leitura
confere "a senha não aparece no inspect" "$(docker inspect "$(dc ps -q "$portaria")" | grep -c "$(cat segredos/senha_portaria)")" 0
confere "nem nas camadas da imagem" "$(docker history --no-trunc "$(docker inspect -f '{{.Image}}' "$(dc ps -q "$portaria")")" | grep -c "$(cat segredos/senha_portaria)")" 0
confere "a portaria não pode apagar encomendas" \
  "$(docker compose exec -T -e PGPASSWORD="$(cat segredos/senha_portaria)" banco psql -h banco -U portaria condominio -c 'DELETE FROM encomendas' 2>&1 | grep -c 'permission denied')" 1

echo "— caminho da encomenda"
id=$(receber 12 "caixa-$RANDOM")
confere "o aviso chega, mesmo com o carteiro recusando a primeira vez" "$(ate 30 chegou '"12"' && echo sim)" sim
codigo=$(dc exec -T banco psql -U dono condominio -Atc "SELECT codigo FROM encomendas WHERE id = $id")
confere "código errado" "$(pedir -d '{"codigo":"x"}' "$site/encomendas/$id/retirada")" 403
confere "código certo" "$(pedir -d "{\"codigo\":\"$codigo\"}" "$site/encomendas/$id/retirada")" 200
confere "de novo" "$(pedir -d "{\"codigo\":\"$codigo\"}" "$site/encomendas/$id/retirada")" 409

echo "— avisador some no meio do trabalho"
marca=tapete-$RANDOM; receber 34 "$marca" >/dev/null
docker kill "$(dc ps -q avisador)" >/dev/null; dc up -d --no-deps avisador
confere "o aviso chega mesmo assim" "$(ate 40 chegou "$marca" && echo sim)" sim
confere "e chega uma vez só" "$(caixa | grep -o "$marca" | wc -l)" 1

echo "— banco fora do ar"
dc stop banco
confere "a portaria responde 503, sem travar" "$(pedir -d '{"apto":"1","descricao":"x"}' "$site/encomendas")" 503
dc start banco
confere "e volta sozinha" "$(ate 40 eval '[[ $(pedir "$site/pronto") == 200 ]]' && echo sim)" sim

echo "— versão quebrada"
cp portaria/src/main.ts /tmp/main.bom; echo 'throw new Error("esqueci a configuração")' >portaria/src/main.ts
PRAZO=15 ./atualizar.sh quebrada >/dev/null; saida=$?
cp /tmp/main.bom portaria/src/main.ts
confere "a atualização é recusada" "$saida" 1
confere "e a versão antiga nem percebe" "$(pedir "$site/pronto")" 200
exit $((falhas > 0))
```

```text
— muros
ok    o proxy enxerga a portaria
ok    o proxy não enxerga o banco
ok    a portaria não sai para a internet
ok    a portaria não é administradora
ok    nem consegue gravar no próprio disco
ok    a senha não aparece no inspect
ok    nem nas camadas da imagem
ok    a portaria não pode apagar encomendas
— avisador some no meio do trabalho
ok    o aviso chega mesmo assim
ok    e chega uma vez só
— versão quebrada
ok    a atualização é recusada
ok    e a versão antiga nem percebe
```

São 18 verificações, e o trecho acima mostra 12. Elas levam cerca de meio minuto.

Repare na primeira linha. “O proxy **não** enxerga o banco” passaria também se o comando `nc` não existisse na imagem. Por isso há um teste do caminho **permitido**, com a mesma ferramenta. Todo teste de proibição precisa desse par.

## Levar ao servidor

1. Instale o Docker e copie o projeto, sem `.env` nem `segredos/`.
2. Rode `./preparar.sh`. As senhas nascem no servidor e não saem dele.
3. Troque `MENSAGENS_URL` pelo endereço do serviço real.
4. Suba sem o arquivo de treino: `docker compose up -d --wait`.
5. Ponha HTTPS na frente. O proxy escuta só em `127.0.0.1`.

Construir no próprio servidor funciona para começar. O passo seguinte é construir uma vez, na [esteira](/conceitos/pipeline-de-imagens), e o servidor só baixar a imagem pronta.

## Antes de abrir a portaria

- [ ] HTTPS e login do porteiro na frente da portaria
- [ ] Cópia diária do volume `dados`, com a **volta** testada
- [ ] Bases fixadas por digest, com data marcada para atualizar
- [ ] Alerta para contêiner `unhealthy` e para aviso com muitas tentativas
- [ ] Limite de tentativas de código: seis dígitos se adivinham com paciência
- [ ] `testes/plataforma.sh` e `medir/troca.sh` rodados no servidor novo

## Para ir além

1. **Freio no código.** Depois de cinco erros, bloqueie a encomenda por uma hora. A regra vai em `encomenda.ts`, e só ela.
2. **Troca aos poucos.** Faça o Nginx mandar 10% dos moradores para a versão nova, com `weight`, antes de virar tudo.
3. **Dois avisadores.** Rode `docker compose up -d --scale avisador=2` e prove que ninguém recebe aviso repetido.

> [!atencao] O que ficou de fora
>
> A portaria acredita em quem chega: não há login. Não há HTTPS, réplica do banco nem painel de métricas. O código sorteado fica legível no banco, para o avisador poder enviá-lo. Num sistema com algo mais valioso que uma caixa, ele teria prazo de validade e seria guardado embaralhado.
