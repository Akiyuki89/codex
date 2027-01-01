> [!definicao]
>
> **503** quer dizer "serviço indisponível". No mesh, quem costuma dizer isso é o **proxy**, porque não conseguiu entregar o pedido. A frase que acompanha o erro conta o motivo.

> [!analogia] "A pessoa não pode atender"
>
> Você liga e ouve isso. Pode ser que **não haja ninguém** no escritório. Que o **ramal** esteja errado. Que o setor **não exista mais**. Ou que atendam e desliguem porque você **fala outra língua**. A frase é uma; o que fazer, não.

```animacao
nao-pode-atender-istio
```

## Os cinco, de propósito

Montamos quatro defeitos e um serviço que devolve 503 por conta própria. O pedido é igual em todos:

```bash
for alvo in sem-copia porta-errada frete sem-mtls pedidos/status/503; do
  echo "== $alvo"; kubectl exec deploy/site -- curl -s $alvo
done
```

```text o que o cliente lê
== sem-copia
no healthy upstream (503)
== porta-errada
upstream connect error or disconnect/reset before headers. retried and the latest reset reason: remote 
connection failure (503)
== frete
 (503)
== sem-mtls
upstream connect error or disconnect/reset before headers. reset reason: connection termination (503)
== pedidos/status/503
 (503)
```

```bash
kubectl logs deploy/site -c istio-proxy | grep ' 503 '
```

```text o que o proxy de quem chamou anotou: destino, flags e detalhes
sem-copia     503  UH  no_healthy_upstream
porta-errada  503  -   via_upstream
frete         503  NC  cluster_not_found
sem-mtls      503  UC  upstream_reset_before_response_started{connection_termination}
pedidos       503  -   via_upstream
```

O `porta-errada` aparece com um traço porque, para o proxy de quem **chamou**, a conversa com o outro proxy deu certo. Quem descobriu a porta fechada foi o proxy do destino, e no log **dele** está escrito `UF`.

## Do sintoma ao conserto

| Flag | O que há | Conserto |
| --- | --- | --- |
| `UH` | O Service não tem cópia pronta | Confira a etiqueta do `selector` e a prontidão dos pods |
| `UF` e `delayed_connect_error` | A cópia existe, a porta não atende | Corrija o `targetPort`, ou veja se o programa escuta em `0.0.0.0` |
| `NC` | A rota aponta para um subset que não existe | Crie o subset no [DestinationRule](/conceitos/subsets-no-istio) |
| `UF` ou `UC` com `reset` | Um lado fala mTLS, o outro não | [Falha de mTLS](/conceitos/falha-de-mtls-no-istio) |
| `-` e `via_upstream` | Veio pronto do outro lado | Olhe o log do proxy do destino; se lá também for traço, foi o **programa** |

```ramos
Por onde começar?
O texto é "no healthy upstream" -> kubectl get endpointslices: está vazio?
O texto é "upstream connect error" -> porta ou mTLS: leia o fim da frase
Não há texto nenhum -> rota sem destino, ou resposta do próprio programa
```

## Os 503 que vêm e vão

Se o erro aparece **de vez em quando**, os suspeitos mudam:

- **Durante um deploy.** O pod velho sai antes de o recado chegar a todos os proxies. Dê ao programa uns segundos de despedida, com `preStop`, e uma [sonda de prontidão](/conceitos/probes) honesta.
- **Depois de um tempo parado.** O programa fecha conexões ociosas antes do proxy, e o próximo pedido cai em uma conexão morta. A flag é `UC`. Aumente o prazo de conexão ociosa no programa, ou diminua `idleTimeout` no DestinationRule.
- **No pico.** `UO`, o [limite de conexões](/conceitos/limite-de-conexoes-e-filas-no-istio) fazendo o trabalho dele.

## Trocar regras sem 503

Na ordem errada, uma mudança de subset causa um `NC` de alguns segundos:

**Para criar uma versão nova**

```fluxo
Primeiro o DestinationRule, com o subset novo
Espere alguns segundos
Depois o VirtualService que aponta para ele
Para apagar, a ordem inversa
```

> [!nao] Reiniciar o serviço que "está fora"
>
> Em quatro dos cinco casos acima o `pedidos` estava saudável, sem saber de nada. Reiniciar troca o endereço das cópias, bagunça as pistas e não conserta. Leia a flag antes.

> [!atencao] Texto, flag, conserto
>
> `UH` é falta de cópia, `UF` é porta ou mTLS, `NC` é subset, traço é o programa. Um minuto lendo o log de **quem chamou** poupa uma hora no lugar errado.
