> [!definicao]
>
> Uma regra de alerta é **código que decide se alguém vai dormir**. O `promtool` testa essa decisão com séries inventadas: você escreve o que aconteceu, minuto a minuto, e o que deveria tocar.

> [!analogia] O treino do goleiro
>
> Ninguém espera a final para descobrir se o goleiro pula para o lado certo. No treino, alguém chuta **sempre no mesmo canto**, dezenas de vezes. E também chuta para fora, para ele aprender a **não pular**.

```animacao
treino-do-goleiro-prometheus
```

## Séries inventadas

```yaml prometheus/testes/alertas.test.yml
# promtool test rules prometheus/testes/alertas.test.yml
rule_files: [../regras/*.yml]
evaluation_interval: 1m

tests:
  - name: um solavanco de dois minutos não acorda ninguém
    interval: 1m
    input_series:
      # 600 por minuto. Entre o minuto 180 e o 182, 5% de erro.
      - series: recargas_total{resultado="ok", motivo="nenhum", job="recarga"}
        values: 0+600x180 108570+570x1 109740+600x120
      - series: recargas_total{resultado="erro", motivo="banco", job="recarga"}
        values: 0x180 30+30x1 60x120
    alert_rule_test:
      - { eval_time: 182m, alertname: RecargaFalhandoMuito }
      - { eval_time: 185m, alertname: RecargaFalhandoMuito }
      - { eval_time: 185m, alertname: RecargaPerdendoOrcamento }

  - name: metade falhando acorda em até três minutos, com o motivo
    interval: 1m
    input_series:
      - series: recargas_total{resultado="ok", motivo="nenhum", job="recarga"}
        values: 0+600x180 108300+300x30
      - series: recargas_total{resultado="erro", motivo="banco", job="recarga"}
        values: 0x180 300+300x30
      - series: recargas_total{resultado="erro", motivo="tempo", job="recarga"}
        values: 0x211
    promql_expr_test:
      - expr: recarga:erros:proporcao_5m > bool 0.0144
        eval_time: 183m
        exp_samples: [{ labels: "{}", value: 1 }]
    alert_rule_test:
      - { eval_time: 180m, alertname: RecargaFalhandoMuito }
      - eval_time: 183m
        alertname: RecargaFalhandoMuito
        exp_alerts:
          - exp_labels: { gravidade: acordar, promessa: erros }
            exp_annotations:
              resumo: 2.501% das recargas falham por culpa nossa
              pista: "Motivo que mais aparece: banco."
              movimento: 9.2 pedidos por segundo agora.
              painel: http://localhost:3030/d/recarga?from=now-3h
              roteiro: https://exemplo.interno/roteiros/recarga#falhando

  - name: um vazamento lento vira tarefa, e não ligação
    interval: 1m
    input_series:
      # 0,25% de erro por três dias
      - series: recargas_total{resultado="ok", motivo="nenhum", job="recarga"}
        values: 0+798x4330
      - series: recargas_total{resultado="erro", motivo="tempo", job="recarga"}
        values: 0+2x4330
    alert_rule_test:
      - { eval_time: 72h, alertname: RecargaFalhandoMuito }
      - eval_time: 72h
        alertname: RecargaPerdendoOrcamento
        exp_alerts:
          - exp_labels: { gravidade: tarefa, promessa: erros }
            exp_annotations:
              resumo: 0.25% das recargas falham por culpa nossa
              pista: "Motivo que mais aparece: tempo."
              movimento: 13.3 pedidos por segundo agora.
              painel: http://localhost:3030/d/recarga?from=now-3h
              roteiro: https://exemplo.interno/roteiros/recarga#falhando

  - name: serviço mudo também é notícia
    interval: 1m
    input_series:
      - series: up{job="recarga", instance="a"}
        values: 1x10 0x10
    alert_rule_test:
      - { eval_time: 11m, alertname: RecargaSumiu }
      - eval_time: 14m
        alertname: RecargaSumiu
        exp_alerts:
          - exp_labels: { gravidade: acordar }
            exp_annotations: { resumo: Nenhuma cópia da recarga responde à coleta }
```

A escrita `0+600x180` quer dizer: comece em 0, some 600, repita 180 vezes. É um contador que cresce 600 por minuto durante três horas.

São quatro histórias, e duas delas terminam em **silêncio**:

| O que aconteceu | Telefone | Tarefa |
| --- | --- | --- |
| Solavanco de dois minutos, 5% de erro | Quieto | Quieta |
| Metade falhando | Toca em três minutos | |
| 0,25% por três dias | Quieto | Aparece |
| Serviço mudo | Toca depois de dois minutos | |

A segunda história confere também o **texto** do aviso. Se alguém renomear o rótulo `motivo`, a pista some, e o teste reclama antes da madrugada.

```bash
docker run --rm -v "$PWD/prometheus:/p:ro" --entrypoint promtool \
  prom/prometheus:v3.17.0 test rules /p/testes/alertas.test.yml
```

```text
Processing test file: /p/testes/alertas.test.yml
  SUCCESS
```

O mesmo programa confere a sintaxe de tudo, com `promtool check config`. Os dois rodam na esteira em segundos, sem servidor nenhum.

## A regra do serviço

```ts servico/testes/recarga.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { medidorPrometheus } from '../src/medidor-prometheus.ts'
import { BancoFora, caixa, type Desfecho } from '../src/recarga.ts'

function cena(cobrar: () => Promise<'aprovado' | 'negado'>) {
  const visto: [Desfecho, number][] = []
  let hora = 0
  const recarregar = caixa({ cobrar }, { terminou: (d, s) => visto.push([d, s]) }, () => (hora += 250))
  return { recarregar, visto }
}

test('cartão negado não é erro nosso', async () => {
  const { recarregar, visto } = cena(async () => 'negado')
  await recarregar('1', 1000)
  assert.deepEqual(visto, [[{ resultado: 'recusada', motivo: 'cartao' }, 0.25]])
})
test('banco fora é erro nosso, e entra na conta', async () => {
  const { recarregar, visto } = cena(async () => { throw new BancoFora() })
  await recarregar('1', 1000)
  assert.equal(visto[0][0].resultado, 'erro')
})
test('todo desfecho aparece com zero antes do primeiro pedido', async () => {
  const texto = await medidorPrometheus().registro.metrics()
  assert.equal(texto.match(/^recargas_total\{.*\} 0$/gm)?.length, 6)
})
```

O terceiro teste guarda o “nascer em zero”. É o tipo de cuidado que alguém apaga numa limpeza de código, por parecer inútil.

## A ligação de verdade

```bash testes/plantao.sh
#!/usr/bin/env bash
# Com o conjunto no ar: provoca uma falha e espera o telefone tocar. Leva uns quatro minutos.
set -uo pipefail
cd "$(dirname "$0")/.." || exit 1
prom=http://127.0.0.1:${PORTA_PROMETHEUS:-9090}; graf=http://127.0.0.1:${PORTA_GRAFANA:-3030}; falhas=0
confere() { if [[ $2 == "$3" ]]; then echo "ok    $1"; else echo "ERRO  $1: esperava [$3], veio [$2]"; falhas=$((falhas + 1)); fi; }
ate() { local fim=$((SECONDS + $1)); shift; until "$@"; do ((SECONDS < fim)) || return 1; sleep 2; done; }
pergunta() { curl -s "$prom/api/v1/query" --data-urlencode "query=$1" | jq -r '.data.result[0].value[1] // "vazio"'; }
defeito() { docker compose exec -T recarga node -e "fetch('http://127.0.0.1:3000/defeito?$1',{method:'POST'}).then(()=>process.exit())"; }
telefone() { docker compose logs --no-log-prefix telefone; }
tocando() { telefone | grep -q "$1"; }
tudo_coletado() { [[ $(pergunta 'count(up == 1)') == 3 ]]; }

confere "os três serviços são coletados" "$(ate 60 tudo_coletado && echo sim)" sim
confere "as regras chegaram" "$(curl -s "$prom/api/v1/rules" | jq '[.data.groups[].rules[]] | length')" 16
confere "o caminho dos alertas está vivo" "$(ate 90 eval "docker compose exec -T telefone wget -qO- http://127.0.0.1:8000 | grep -q '\"batimento\":[1-9]'" && echo sim)" sim

sem_dado() {  # gráficos que voltam vazios
  jq -r '.panels[].targets[].expr' grafana/paineis/recarga.json |
    while read -r expr; do [[ $(pergunta "$expr") != vazio ]] || echo "$expr"; done
}
todos_com_dado() { [[ -z $(sem_dado) ]]; }
ate 120 todos_com_dado
confere "todo gráfico do painel encontra dados" "$(sem_dado)" ""
confere "o Grafana carregou o painel do arquivo" "$(curl -s "$graf/api/dashboards/uid/recarga" | jq -r '.meta.provisioned')" true

defeito 'fora=0.4&lento=0'; inicio=$SECONDS
confere "40% de falhas fazem o telefone tocar" "$(ate 240 tocando 'TOCANDO' && echo sim)" sim
echo "      tocou $((SECONDS - inicio)) s depois do início da falha"
confere "a ligação diz o motivo" "$(telefone | grep -c 'Motivo que mais aparece: banco')" 1
confere "a tarefa sobre o mesmo assunto foi calada" "$(telefone | grep -c '^\[tarefa\] TOCANDO')" 0
defeito 'fora=0&lento=0'
exit $((falhas > 0))
```

```text
ok    os três serviços são coletados
ok    as regras chegaram
ok    o caminho dos alertas está vivo
ok    todo gráfico do painel encontra dados
ok    o Grafana carregou o painel do arquivo
ok    40% de falhas fazem o telefone tocar
      tocou 64 s depois do início da falha
ok    a ligação diz o motivo
ok    a tarefa sobre o mesmo assunto foi calada
```

Em três rodadas, o telefone tocou depois de 47, 64 e 66 segundos.

## Mudar uma regra sem reiniciar

```bash
promtool check config prometheus/prometheus.yml
curl -X POST http://localhost:9090/-/reload
```

Se o arquivo tiver erro, o Prometheus **mantém o antigo** e avisa na resposta. A opção `--web.enable-lifecycle` libera esse endereço, e por isso a porta 9090 só atende na própria máquina.

## Antes do primeiro plantão

- [ ] O receptor `telefone` trocado pelo serviço real, e uma ligação de teste recebida
- [ ] O `PlantaoVivo` batendo num vigia fora da sua rede
- [ ] Um roteiro escrito para cada alerta com `gravidade: acordar`
- [ ] A combinação sobre o orçamento assinada por quem pede novidades
- [ ] Endereços de `painel` e `roteiro` trocados pelos seus
- [ ] Grafana com login, e `/metrics` fechado para a internet
- [ ] Uma reunião mensal que **apaga** alertas: os que tocaram sem ninguém precisar agir

## Para ir além

1. **Duas cópias.** Ligue outro Prometheus com a mesma configuração. O Alertmanager reconhece o aviso repetido e liga uma vez só. Prove.
2. **Outra promessa.** Crie “99% das recargas respondem em até 1 segundo” e descubra o que muda se não houver degrau em 1.
3. **Logs e rastros.** Faça o `painel` do aviso levar também a um pedido que falhou, como no projeto de [OpenTelemetry](/tecnologias/opentelemetry).

> [!atencao] O que ficou de fora
>
> Há um Prometheus só, e se a máquina dele cair, resta o vigia de fora. A lentidão do banco não tem promessa própria. O Grafana aceita visita sem senha, porque é treino. E usamos o Grafana 12.4: o 13 já saiu, e o painel usa só gráficos básicos, mas não o testamos lá.
