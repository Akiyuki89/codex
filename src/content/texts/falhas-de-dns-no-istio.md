> [!definicao]
>
> Antes de falar com `pagamento.parceiro`, o programa pergunta ao **DNS** qual é o endereço. Se a resposta é "não conheço", nada mais acontece: o pedido **nunca chega** ao proxy, e nenhuma regra do Istio é lida.

> [!analogia] O endereço no táxi
>
> Você entra no táxi e diz "para a casa da tia Lúcia". O motorista é ótimo, o carro também. Mas **ele não sabe onde é**, e o carro não sai do lugar. Reclamar do freio não ajuda. Alguém precisa pôr a tia Lúcia na agenda dele.

```animacao
casa-da-tia-lucia-istio
```

## O nome que ninguém conhece

Uma ServiceEntry dá a um servidor de fora um nome de dentro. Aqui, o "parceiro" é o próprio `pedidos`, para termos quem responda:

```yaml parceiro.yaml
apiVersion: networking.istio.io/v1
kind: ServiceEntry
metadata:
  name: parceiro
spec:
  hosts: [pagamento.parceiro]
  addresses: [240.240.0.10]           # um endereço de mentira, só do mesh
  ports: [{ number: 80, name: http, protocol: HTTP }]
  resolution: STATIC
  endpoints: [{ address: IP_DO_PEDIDOS, ports: { http: 8080 } }]
```

```bash
kubectl exec deploy/site -- curl -sS -o /dev/null -w '%{http_code}\n' pagamento.parceiro/get
```

```text a regra existe, o nome não
curl: (6) Could not resolve host: pagamento.parceiro
command terminated with exit code 6
000
```

A ServiceEntry ensinou o **proxy**. O DNS do cluster não leu a ServiceEntry. O programa perguntou ao DNS, ouviu "não existe" e desistiu.

## O proxy responde pelo nome

A captura de DNS faz as perguntas do pod passarem pelo sidecar. O que é do mesh ele responde; o resto segue para o DNS do cluster.

```bash
kubectl patch deployment site -p '{"spec":{"template":{"metadata":{"annotations":{
  "proxy.istio.io/config": "{\"proxyMetadata\":{\"ISTIO_META_DNS_CAPTURE\":\"true\"}}"}}}}}'
```

```bash
kubectl exec deploy/site -- nslookup pagamento.parceiro
kubectl exec deploy/site -- curl -s -o /dev/null -w '%{http_code}\n' pagamento.parceiro/get
```

```text saída
Name:	pagamento.parceiro
Address: 240.240.0.10

200
```

Para ligar no mesh inteiro, ponha a mesma opção em `meshConfig.defaultConfig.proxyMetadata`. Ganho extra: o proxy responde na hora, sem viagem, e alivia o DNS do cluster.

No [modo ambient](/conceitos/modo-ambient) o ztunnel já faz isso de fábrica.

## Os outros defeitos de nome

| Sintoma | Causa provável |
| --- | --- |
| `Could not resolve host: frete` | O serviço está em outro namespace: use `frete.loja` |
| Resolve em um pod e não em outro | Um tem a captura, o outro não |
| Lento, de vez em quando 5 segundos exatos | Uma pergunta de DNS perdida e repetida: rede ou CoreDNS cheio |
| Nome certo, endereço velho | O programa guardou a resposta para sempre |
| Resolve, e a conexão falha | Já não é DNS: siga para o [503](/conceitos/erro-503-no-istio) |

Sobre os cinco segundos: é o tempo que o sistema espera antes de repetir a pergunta. Quando você vê **esse número**, já sabe onde olhar.

## Separar DNS do resto

O `curl` mostra quanto tempo cada etapa levou:

```bash
kubectl exec deploy/site -- curl -s -o /dev/null \
  -w 'nome: %{time_namelookup}s  conexão: %{time_connect}s  total: %{time_total}s\n' pedidos/delay/0.3
```

```text saída
nome: 0.000463s  conexão: 0.000575s  total: 0.308910s
```

O tempo até `nome` é DNS. Entre `nome` e `conexão`, rede. O resto é proxy e programa.

```ramos
A mensagem de erro é qual?
Could not resolve host -> DNS: o proxy nem viu o pedido
Connection refused -> o nome funcionou; ninguém atende na porta
503 com texto do Envoy -> o proxy recebeu; a causa está depois dele
```

**Um nome que não resolve**

```fluxo
De dentro do pod: nslookup com o nome inteiro
Não resolve? Existe Service com esse nome, nesse namespace?
É ServiceEntry? A captura está ligada neste pod?
É um nome da internet? Teste em um pod sem sidecar
Nem lá? É o CoreDNS ou a rede, e não o Istio
```

> [!nao] Criar entradas em /etc/hosts nos pods
>
> Resolve em um, some no próximo deploy, e deixa um endereço fixo que ninguém lembra. Use a ServiceEntry com a captura, que valem para todos e ficam no Git.

> [!atencao] Primeiro o endereço
>
> "Could not resolve" acontece antes do proxy. ServiceEntry não cria nome no DNS: ligue a captura, que no ambient já vem. E cinco segundos exatos são sinal de DNS.
