> [!definicao]
>
> No modo **REGISTRY_ONLY**, o proxy só deixa sair para destinos que ele conhece: serviços do cluster e o que tem [ServiceEntry](/conceitos/serviceentry). O resto é recusado ali mesmo.

> [!analogia] O tablet da criança
>
> Os pais ligam o **modo infantil**: só abrem os aplicativos da lista. A criança toca em outro e aparece um aviso. Quer um jogo novo? Pede, os pais olham e **acrescentam**. Ninguém precisou prever todos os perigos da internet. Bastou listar o que presta.

```animacao
tablet-da-crianca-istio
```

## Comece por um namespace

O recurso `Sidecar` muda a política só onde ele está:

```yaml cerca.yaml
apiVersion: networking.istio.io/v1
kind: Sidecar
metadata: { name: default, namespace: default }
spec:
  outboundTrafficPolicy: { mode: REGISTRY_ONLY }
---
apiVersion: networking.istio.io/v1
kind: ServiceEntry
metadata: { name: parceiro }
spec:
  hosts: [api.parceiro.exemplo.com.br]
  resolution: DNS
  ports:
    - { number: 80, name: http, protocol: HTTP }
    - { number: 443, name: https, protocol: TLS }
```

O parceiro tem cadastro. O `cep.exemplo.com.br` existe e está no ar, sem cadastro:

```bash ligar.sh
for url in http://api.parceiro.exemplo.com.br https://api.parceiro.exemplo.com.br \
           http://cep.exemplo.com.br https://cep.exemplo.com.br; do
  kubectl exec deploy/site -- curl -sk -o /dev/null -w "$url  %{http_code}  %{errormsg}\n" $url 2>/dev/null
done
```

Aplique a cerca e rode:

```bash
kubectl apply -f cerca.yaml
bash ligar.sh
```

```text saída
http://api.parceiro.exemplo.com.br  200  
https://api.parceiro.exemplo.com.br  200  
http://cep.exemplo.com.br  502  
https://cep.exemplo.com.br  000  Recv failure: Connection reset by peer
```

## Dois jeitos de ser recusado

| O programa chamou | Recebe | Por quê |
| --- | --- | --- |
| `http://` | **502** | O proxy leu o pedido e respondeu ele mesmo |
| `https://` | Conexão cortada | Está cifrado: ele só pode desligar |

O segundo confunde. No registro do programa aparece "SSL error" ou "connection reset", e a pessoa vai procurar problema de **certificado**. A resposta está no proxy:

```bash
kubectl logs deploy/site -c istio-proxy --tail=2
```

```text saída
"GET / HTTP/1.1" 502 - direct_response - "-" 0 0 0 - "-" "curl/8.16.0" "cf3e89e1-0fb2-4040-86ab-921237070ff6" "cep.exemplo.com.br" "-" - - 192.168.240.3:80 10.244.0.192:46976 - block_all
"- - -" 0 UH - - "-" 0 0 1 - "-" "-" "-" "-" "-" BlackHoleCluster - 192.168.240.3:443 10.244.0.192:37436 cep.exemplo.com.br -
```

**BlackHoleCluster** é o "buraco negro": o destino de quem não tem destino. A métrica `istio_tcp_connections_opened_total` com esse nome serve de alerta.

## O mesh inteiro

Quando os namespaces estiverem prontos, ponha no arquivo de instalação:

```yaml trecho
spec:
  meshConfig:
    outboundTrafficPolicy: { mode: REGISTRY_ONLY }
```

**Fechar sem parar ninguém**

```fluxo
Uma semana de registros, para achar os destinos em uso
Cadastre os conhecidos
Ligue em um namespace de teste
Ligue nos outros, um por dia
Vire o padrão do mesh
```

## O que isto não faz

O Istio diz isto com clareza na documentação: a política de saída **não é uma barreira de segurança**. Ela depende de o tráfego passar pelo proxy, e há como um programa evitar o próprio sidecar. A cerca da rede é outra:

```ramos
O que você quer evitar?
Um programa que chama o endereço errado -> REGISTRY_ONLY basta
Uma biblioteca que manda dados para fora sem avisar -> REGISTRY_ONLY mais NetworkPolicy
Alguém que invadiu um pod -> NetworkPolicy, firewall da nuvem e egress gateway
```

A dupla que se usa: **NetworkPolicy** permite sair só para o [egress gateway](/conceitos/egress-gateway), e ele só conhece os destinos cadastrados.

> [!nao] Fechar na sexta-feira
>
> Todo mundo lembra da API de pagamento. Ninguém lembra do servidor de horário, do envio de e-mail e daquele relatório mensal que só roda no dia 1º. Deixe os registros ligados por um ciclo **completo** antes de fechar.

> [!atencao] Modo infantil
>
> Só abre o que está na lista. Comece por um namespace com o recurso `Sidecar`, procure `BlackHoleCluster` nos registros e deixe a segurança de verdade para a rede.
