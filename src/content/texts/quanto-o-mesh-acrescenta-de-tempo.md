> [!definicao]
>
> Todo proxy no caminho gasta um pouco de tempo. O **acréscimo do mesh** é a diferença entre a mesma chamada com e sem ele. Costuma ser uma fração de milissegundo por passo, e o que decide se isso pesa é **quantos passos** a sua página tem.

> [!analogia] O pedágio na estrada
>
> Uma praça de pedágio toma alguns segundos. Em uma viagem de quatro horas, ninguém nota. Já o entregador que atravessa a **mesma ponte quarenta vezes por dia** sente cada parada. O pedágio é igual para os dois. O que muda é quantas vezes se passa por ele.

```animacao
pedagio-na-estrada-istio
```

## Quantas paradas há em cada jeito

| Jeito | Quem está no caminho |
| --- | --- |
| Sem mesh | Ninguém |
| Ambient, só camada 4 | ztunnel na saída e na chegada |
| Ambient com waypoint | ztunnel, waypoint, ztunnel |
| Sidecar | Envoy na saída e na chegada |

O ztunnel só cifra e carrega. O Envoy abre o HTTP, aplica regras e anota. Ler custa mais que carregar.

## Medindo

Quatro namespaces iguais, um para cada jeito. Em cada um, o Fortio faz 200 pedidos por segundo, com 4 conexões e 1 KB por pedido:

```bash medir.sh
echo "jeito     p50     p90     p99   (milissegundos)"
for jeito in nada ambient waypoint sidecar; do
  kubectl exec -n $jeito deploy/medidor -c fortio -- \
    fortio load -qps 200 -c 4 -t 20s -quiet -json - "http://alvo/echo?size=1024" 2>/dev/null |
  jq -r '[.DurationHistogram.Percentiles[] | select(.Percentile | IN(50, 90, 99)) | .Value * 1000] | @tsv' |
  while read a b c; do printf "%-8s %5.2f   %5.2f   %5.2f\n" $jeito $a $b $c; done
done
```

Rodando:

```bash
bash medir.sh
```

```text saída
jeito     p50     p90     p99   (milissegundos)
nada      0.54    0.91    0.99
ambient   0.64    0.94    1.47
waypoint  1.53    1.95    2.64
sidecar   1.43    1.89    1.99
```

**p99** quer dizer: 99 de cada 100 pedidos foram mais rápidos que isso.

Leia a **ordem e a proporção**, e não os números. Esta é uma máquina de estudo, com tudo no mesmo nó e outros programas rodando. No seu cluster, eles serão outros. Meça.

O ztunnel sozinho quase não aparece: cerca de **um décimo de milésimo de segundo** no pedido do meio. O sidecar e o waypoint somam perto de **um milésimo de segundo** cada. Os dois ficaram parecidos, porque o trabalho caro é o mesmo: abrir o HTTP.

## A conta que importa

**Do passo à página**

```fluxo
Uma chamada com sidecar soma, por exemplo, 1 ms
A página faz 5 chamadas, uma depois da outra: 5 ms
Cada uma dessas faz mais 4 em fila: 25 ms
As mesmas 25, feitas ao mesmo tempo: perto de 2 ms
```

Os números acima são um exemplo para a conta. A lição é real: fila de chamadas dói mais que proxy. Fazer em paralelo o que pode ser paralelo rende mais que trocar de modo.

## Quando isso pesa

```ramos
Quanto leva a sua chamada hoje?
100 ms, com consulta a banco -> O mesh desaparece no meio
10 ms, com dez passos em fila -> Meça, e considere o ambient
Menos de 1 ms, milhares por segundo -> Deixe esse par de serviços fora da camada 7
```

E lembre do outro lado da balança. Sem o mesh, a cifra, a conferência de identidade e a nova tentativa estariam **dentro do programa**, e também custariam tempo.

> [!nao] Medir o mesh com o app frio
>
> Os primeiros segundos incluem abrir conexões, trocar certificados e aquecer o programa. Descarte o começo, repita três vezes e compare as medianas. Uma medida só é um palpite.

> [!atencao] Conte os pedágios
>
> Ambient só com cifra soma menos, sidecar e waypoint somam mais, e nenhum deles explica uma página de três segundos. Antes de culpar o proxy, conte quantas chamadas a página faz em fila.
