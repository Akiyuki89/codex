> [!definicao]
>
> O veredito sai **depois** que a fila do servidor processa a análise. Um script que pergunta logo em seguida recebe o veredito **da análise anterior**. Nada está quebrado: é pressa.

> [!analogia] O resultado do exame
>
> Você tira sangue às oito e abre o site às oito e cinco. Lá está um resultado: o do **ano passado**. Quem não olha a data acha que já saiu. O certo é usar o **número do protocolo** deste exame.

```animacao
protocolo-do-exame-sonar
```

## O jeito pronto

```properties sonar-project.properties
sonar.qualitygate.wait=true
sonar.qualitygate.timeout=300
```

O scanner acompanha o protocolo por você. Passou, sai com 0. Reprovou, ou estourou os 300 segundos, sai com erro.

## O jeito à mão, entendendo cada passo

Ao terminar, o scanner deixa um arquivo com o protocolo:

```text .scannerwork/report-task.txt
projectKey=oficina
serverUrl=http://localhost:9000
serverVersion=26.12.0.136340
dashboardUrl=http://localhost:9000/dashboard?id=oficina
ceTaskId=a121624c-264d-4e00-805f-12cb806913cc
ceTaskUrl=http://localhost:9000/api/ce/task?id=a121624c-264d-4e00-805f-12cb806913cc
```

```bash veredito.sh
#!/usr/bin/env bash
set -euo pipefail
tarefa=$(sed -n 's/^ceTaskId=//p' .scannerwork/report-task.txt)

for _ in $(seq 60); do
  resposta=$(curl -fsS -u "$SONAR_TOKEN:" "$SONAR/api/ce/task?id=$tarefa")
  estado=$(jq -r .task.status <<<"$resposta")
  [[ $estado == PENDING || $estado == IN_PROGRESS ]] || break
  sleep 5
done
[[ $estado == SUCCESS ]] || { echo "a tarefa terminou como $estado"; exit 2; }

analise=$(jq -r .task.analysisId <<<"$resposta")
portao=$(curl -fsS -u "$SONAR_TOKEN:" \
  "$SONAR/api/qualitygates/project_status?analysisId=$analise" | jq -r .projectStatus.status)
echo "quality gate: $portao"
[[ $portao == OK ]]
```

```text saída
quality gate: OK
```

Repare no último pedido: ele usa `analysisId`, e não a chave do projeto. Assim a resposta é **desta** análise, mesmo que outra chegue no meio.

## Os sintomas

```ramos
O que acontece no seu CI?
Verde, e o painel vermelho -> Ninguém está esperando: ligue o wait
Vermelho logo depois do conserto -> Você leu o veredito antigo: use o analysisId
Estoura o prazo toda vez -> Fila cheia, ou servidor apertado
No Jenkins, espera sem fim -> Falta o webhook
Diz NONE -> O projeto não tem portão, ou é a primeira análise
```

## Vermelho e verde trocados

| CI | Painel | Explicação provável |
| --- | --- | --- |
| Verde | Vermelho | Sem `wait`, ou com `\|\| true` no comando |
| Vermelho | Verde | O prazo estourou, e a análise passou depois |
| Verde | Nada mudou | Está analisando outro projeto: confira a chave |
| Vermelho | Vermelho | Tudo certo. Agora leia o motivo |

> [!nao] Aumentar o prazo é o último remédio
>
> Cinco minutos bastam para quase todo projeto. Se não bastam, descubra por que a fila está lenta antes de mandar o time esperar quinze.

> [!atencao] Use o protocolo
>
> Espere a tarefa certa, pergunte pela análise certa, e saia com erro quando reprovar.
