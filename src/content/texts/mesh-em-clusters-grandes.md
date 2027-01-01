> [!definicao]
>
> Em um mesh pequeno, os padrões servem. Em um **grande**, com milhares de serviços e pods, três coisas crescem juntas: o mapa que cada proxy guarda, o número de proxies e a frequência com que o mapa muda. O produto das três é o trabalho do istiod.

> [!analogia] O grupo de mensagens da cidade
>
> Com 20 pessoas, avisar no grupo funciona. Com **vinte mil**, cada "bom dia" acorda vinte mil celulares, e quem fala muito cansa todos. Ninguém resolve isso com um celular melhor. Resolve **separando em grupos** de rua, juntando avisos em um só, e deixando a festa da rua 7 na rua 7.

```animacao
grupo-da-cidade-istio
```

## A multiplicação

```py escala.py
def envios(mudancas_por_min, proxies):
    return mudancas_por_min * proxies

for nome, servicos, proxies, mudancas in [("pequeno", 50, 200, 2), ("médio", 500, 2_000, 10), ("grande", 5_000, 20_000, 60)]:
    print(f"{nome:8} {servicos:>6} serviços  {proxies:>7} proxies  até {envios(mudancas, proxies):>10,} envios por minuto")
```

```bash
python3 escala.py
```

```text saída
pequeno      50 serviços      200 proxies  até        400 envios por minuto
médio       500 serviços     2000 proxies  até     20,000 envios por minuto
grande     5000 serviços    20000 proxies  até  1,200,000 envios por minuto
```

É a conta do pior caso, em que toda mudança vai para todos. Cem vezes mais serviços deram **três mil vezes** mais envios. O istiod não chega a tanto porque junta e filtra, e é disso que tratam os ajustes.

## Na ordem

**Do que rende mais ao que rende menos**

```fluxo
Recurso Sidecar em cada namespace -> o mapa encolhe e a mudança vai a poucos
Istio atual -> cada versão melhora o envio parcial
discoverySelectors -> namespaces fora do mesh nem entram na conta
Mais memória e mais cópias do istiod
Só então, os ajustes finos de tempo
```

## Junte os avisos

O istiod espera um pouquinho depois de cada mudança, para mandar várias de uma vez:

| Variável do istiod | Padrão | Para quê |
| --- | --- | --- |
| `PILOT_DEBOUNCE_AFTER` | 100ms | Quanto silêncio esperar antes de enviar |
| `PILOT_DEBOUNCE_MAX` | 10s | O máximo que ele segura |
| `PILOT_PUSH_THROTTLE` | Calculado pela CPU | Quantos envios ao mesmo tempo |

Aumentar o primeiro para um segundo reduz muito o trabalho em clusters agitados. O preço: um pod novo demora um pouco mais a entrar no balanceamento.

## Quem muda tanto?

Conte os motivos:

```bash
curl -s localhost:15014/metrics | grep '^pilot_push_triggers'
```

```text saída
pilot_push_triggers{type="service"} 2156
pilot_push_triggers{type="endpoint"} 1439
pilot_push_triggers{type="ambient"} 308
pilot_push_triggers{type="secret"} 92
pilot_push_triggers{type="config"} 56
pilot_push_triggers{type="global"} 4
```

`endpoint` é pod que nasceu, morreu ou mudou de saúde. Se ele domina, procure um autoscaler nervoso ou um pod que falha no teste de saúde o tempo todo. Consertar **um** serviço assim alivia o mesh inteiro.

## Fora do istiod

```ramos
O que mais sofre com o tamanho?
Prometheus -> Rótulos demais: corte com a Telemetry API
Kiali -> O grafo do cluster todo: abra um namespace por vez
Atualização de versão -> Milhares de pods para recriar: por ondas, ou ambient
O próprio Kubernetes -> Com muitos milhares de pods, ele também tem limites
```

No ambient, a multiplicação muda: há um ztunnel por **máquina**, e não um proxy por pod, e cada um recebe um mapa resumido.

## Um grande ou dois menores?

Chega um ponto em que dividir é mais barato que afinar. Alguns sinais:

- A entrega de uma regra leva mais de dez segundos, mesmo com o `Sidecar` em todo lugar.
- Uma atualização do cluster assusta, porque atinge a empresa toda.
- Equipes que nunca se falam dividem o mesmo istiod.

O módulo de [vários clusters](/conceitos/por-que-ter-varios-clusters) mostra como dividir sem perder a conversa entre eles.

> [!nao] Afinar o que não foi medido
>
> Aumentar o `PUSH_THROTTLE` sem saber qual é o gargalo troca um istiod lento por um istiod sem CPU. Antes de mexer em variável, tenha o gráfico do tempo de entrega e o dos motivos.

> [!atencao] Separe os grupos
>
> O trabalho é serviços vezes proxies vezes mudanças. Reduza os três: mapa por namespace, menos proxies com o ambient e menos agitação dos pods. Máquina maior vem depois.
