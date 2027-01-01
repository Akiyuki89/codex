> [!definicao]
>
> Quando um serviço do mesh chama um endereço **de fora**, a chamada também passa pelo proxy. Se o destino não está cadastrado, o proxy a deixa passar sem mexer. O nome disso é **passthrough**.

> [!analogia] A telefonista do hotel
>
> Você pede uma linha externa e disca. A telefonista **completa** a ligação e anota na conta: "chamada externa, 4 minutos". Para quem foi, ela não sabe. Se o número estivesse na **agenda do hotel**, ela saberia o nome, tentaria de novo quando desse ocupado e avisaria se a linha estivesse ruim.

```animacao
telefonista-do-hotel-istio
```

## Uma chamada para fora

`api.parceiro.exemplo.com.br` é um servidor nosso que roda **fora** do cluster. Ele responde contando o que recebeu:

```bash
kubectl exec deploy/site -- curl -s http://api.parceiro.exemplo.com.br/precos
kubectl exec deploy/site -- curl -sk https://api.parceiro.exemplo.com.br/precos
```

```text saída
{"recebi":"GET /precos","host":"api.parceiro.exemplo.com.br","chegou":"http, aberto"}
{"recebi":"GET /precos","host":"api.parceiro.exemplo.com.br","chegou":"https"}
```

Funcionou, sem cadastro nenhum. É o padrão do Istio, chamado **ALLOW_ANY**: quem instala o mesh não quer descobrir na segunda-feira que o pagamento parou.

## O que o proxy anotou

Com os [registros de acesso](/conceitos/logs-de-acesso-do-envoy) ligados:

```bash
kubectl logs deploy/site -c istio-proxy --tail=2
```

```text saída
"GET /precos HTTP/1.1" 200 - via_upstream - "-" 0 86 57 56 "-" "curl/8.16.0" "0460997a-a9bf-4983-9a8e-73bd3320aeaf" "api.parceiro.exemplo.com.br" "192.168.240.3:80" PassthroughCluster 10.244.0.253:54234 192.168.240.3:80 10.244.0.253:54230 - allow_any
"- - -" 0 - - - "-" 1801 3483 18 - "-" "-" "-" "-" "192.168.240.3:443" PassthroughCluster 10.244.0.253:49468 192.168.240.3:443 10.244.0.253:49462 - -
```

Compare as duas linhas:

| | HTTP, porta 80 | HTTPS, porta 443 |
| --- | --- | --- |
| O proxy leu | Método, caminho e código | Só bytes |
| Destino nos registros | `PassthroughCluster` | `PassthroughCluster` |

O HTTPS sai cifrado do próprio programa, e o proxy não abre. Nos dois casos ele escreve o mesmo nome genérico: **PassthroughCluster**, "o que não conheço".

## O que você perde sem cadastro

```ramos
Destino desconhecido. O que não funciona?
Métrica por destino -> Tudo cai no mesmo balde
Prazo e nova tentativa -> O proxy não tem regra para ele
Trocar HTTP por HTTPS na saída -> Só com cadastro
Passar por um portão de saída -> Só com cadastro
```

## Sidecar e ambient

No ambient, a chamada externa passa pelo ztunnel, que a deixa seguir. Para ter regra de saída lá, usa-se um waypoint de saída, em [saída controlada no ambient](/conceitos/saida-controlada-no-ambient).

## Três posturas

| Postura | Como | Para quem |
| --- | --- | --- |
| Tudo passa | Padrão | Começo, e ambientes de teste |
| Passa, e eu sei com quem | [ServiceEntry](/conceitos/serviceentry) para os destinos conhecidos | A maioria |
| Só o cadastrado passa | [REGISTRY_ONLY](/conceitos/bloquear-destinos-desconhecidos-no-istio) e, se preciso, [egress gateway](/conceitos/egress-gateway) | Dados sensíveis, auditoria |

**Um bom caminho**

```fluxo
Ligue os registros e deixe rodar uma semana
Liste os destinos que caíram no PassthroughCluster
Cadastre os que você reconhece
Investigue os que ninguém reconhece
Feche o resto, um namespace por vez
```

> [!nao] Achar que o mTLS do mesh protege a saída
>
> O mTLS vale entre serviços do mesh. O site de fora não tem documento do Istio. Se o programa chama `http://`, os dados vão **abertos** pela internet, com mesh e tudo.

> [!atencao] A telefonista completa
>
> De fábrica, toda saída funciona e aparece como PassthroughCluster. Isso evita sustos no primeiro dia. No segundo mês, já é hora de saber para quem se liga.
