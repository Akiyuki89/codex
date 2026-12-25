> [!analogia] O diário e a biblioteca
>
> O `kubectl logs` lê o **diário do funcionário**: quando ele sai da empresa, leva junto. O sistema central é a **biblioteca**: guarda a cópia de todos.

```fluxo
A aplicação escreve no stdout
O runtime grava em /var/log/pods
O agente da máquina lê e acrescenta pod e namespace
Loki, OpenSearch ou a nuvem guarda
Você pesquisa em um lugar só
```

## Escreva para a máquina ler

```json
{"nivel":"error","msg":"pagamento recusado","pedido":"81723","traceId":"4bf92f35","ms":812}
```

Uma linha por evento, com o `traceId`. Erro com várias linhas vira várias entradas soltas.

## Escolher onde guardar

| | Bom para | Cuidado |
| --- | --- | --- |
| **Loki** | Barato, junto do Grafana | Busca por texto é mais lenta |
| **OpenSearch, Elastic** | Pesquisa pesada | Consome bastante |
| **CloudWatch e afins** | Zero manutenção | Cobra por volume |

> [!atencao] O disco é da máquina
>
> Por padrão, cada container guarda até 5 arquivos de 10 MB. Uma aplicação que grita apaga o próprio histórico em minutos.

> [!nao] Senha, token e dado pessoal
>
> Log é copiado, indexado e lido por muita gente. Mascare **na aplicação**, antes de sair.
