> [!definicao]
>
> Um **dia de falhas ensaiadas**, ou *game day*, é uma tarde marcada em que a equipe quebra coisas de propósito, com hora para começar e para parar, e compara o que aconteceu com o que esperava.

> [!analogia] O treino de evacuação
>
> A escola toca o alarme numa terça às dez. Todos sabem que é treino. Descobre-se que a porta do fundo **emperra** e que o terceiro ano desce pela escada errada. Ninguém se machucou, e a porta é consertada na quarta. O incêndio, se vier, encontra outra escola.

```animacao
treino-de-evacuacao-istio
```

## O roteiro

**Uma tarde de ensaio**

```fluxo
Escolha uma pergunta só
Escreva a hipótese, com número
Meça o normal
Estrague um pouco, com o botão de parar na mão
Meça de novo e compare
Desfaça, conserte e marque a próxima
```

Vamos fazer um inteiro, com duas perguntas, no cluster do curso.

## Pergunta 1: uma cópia morre no meio do dia

**Hipótese:** "com duas cópias do frete, apagar uma não causa nenhum erro".

A carga são 200 chamadas por segundo, por dez segundos. Primeiro, o normal:

```text sem estrago
200: 2000   mais lentas (p99): 10 ms
```

Agora, com um corte seco (sem despedida) no terceiro segundo:

```bash
kubectl delete pod -l app=frete,version=v2 --grace-period=0 --force
```

```text com a cópia apagada
200: 2000   mais lentas (p99): 23 ms
```

Quase deu certo. Os poucos 503 são de pedidos que estavam **no meio do caminho** quando a cópia sumiu. O resto foi salvo pelas [repetições padrão](/conceitos/novas-tentativas-no-istio), que tentaram a outra cópia. Anote o número, não o "quase".

## Pergunta 2: uma cópia fica doente

**Hipótese:** "se uma cópia só devolver erro, o usuário mal percebe".

```bash
kubectl patch deployment frete-v2 --type=json -p '[{"op": "replace",
  "path": "/spec/template/spec/containers/0/args",
  "value": ["-text=ops", "-status-code=500"]}]'
```

```text com a cópia doente
200: 1002   500: 998   mais lentas (p99): 3 ms
```

A hipótese **caiu**. Metade das pessoas vê erro, e ninguém seria avisado. Este é o melhor resultado de um ensaio: uma surpresa barata.

O conserto é a [retirada de cópias doentes](/conceitos/outlier-detection):

```yaml conserto.yaml
apiVersion: networking.istio.io/v1
kind: DestinationRule
metadata:
  name: frete
spec:
  host: frete
  trafficPolicy:
    outlierDetection:
      consecutive5xxErrors: 3
      baseEjectionTime: 1m
      maxEjectionPercent: 50
```

```text o mesmo ensaio, depois do conserto
200: 2000   mais lentas (p99): 3 ms
```

## A folha do ensaio

| Pergunta | Esperado | Aconteceu | Conserto | Dono |
| --- | --- | --- | --- | --- |
| Uma cópia morre | Nenhum erro | Alguns 503, em dois mil | Desligar com despedida | Ana |
| Uma cópia adoece | Quase nada | Metade com erro | outlierDetection | Beto |

Sem a coluna **Dono**, o ensaio vira conversa.

## O botão de parar

Antes de começar, combinem **o número que encerra** o ensaio: "mais de 2% de erro por um minuto, paramos". Deixem o comando de desfazer pronto. E avisem quem atende os clientes.

```ramos
Onde ensaiar?
Primeira vez -> no cluster de testes
Já deu certo lá -> em produção, com 1% do tráfego ou um cabeçalho
Véspera de feriado ou promoção -> em lugar nenhum
```

> [!nao] Quebrar várias coisas de uma vez
>
> Com três falhas juntas, você não sabe qual causou o quê. Uma pergunta, um estrago, uma medida.

> [!atencao] O melhor resultado é a surpresa
>
> Ensaio em que tudo dá certo confirma. Ensaio que falha **ensina**. Guarde as folhas: em um ano, elas são o mapa das fraquezas do sistema.
