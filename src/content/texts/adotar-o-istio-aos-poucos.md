> [!definicao]
>
> Adotar **aos poucos** é pôr o mesh em produção em etapas pequenas. Cada etapa tem um **ganho** próprio, um **sinal** de que deu certo e um **caminho de volta**. Se a adoção parar no meio, o que já foi feito continua valendo.

> [!analogia] Entrar na piscina gelada
>
> Uns pulam, e às vezes dá certo. O caminho sensato é **pé, joelho, cintura**, esperando o corpo se acostumar em cada degrau. E em qualquer um deles dá para sair pela escada, seco da cintura para cima.

```animacao
piscina-gelada-istio
```

## Os seis passos

| Passo | O que muda | Ganho | Volta |
| --- | --- | --- | --- |
| 1. Preparar | Nada em produção | Um problema escrito e uma medida de hoje | Nada a desfazer |
| 2. Instalar | O istiod, sem ninguém | Equipe aprende a operar | `istioctl uninstall` |
| 3. Primeiro namespace | Proxies em um serviço pequeno | Métricas e cifra | Tirar a etiqueta e reiniciar |
| 4. Todos, um por vez | O resto dos namespaces | Mapa completo do tráfego | A mesma, por namespace |
| 5. Fechar | mTLS estrito e permissões | Segurança de verdade | `PERMISSIVE` de volta |
| 6. Usar | Canário, limites, repetições | Entregas mais seguras | Apagar a regra |

## Passo 1: o problema e a régua

Escreva **uma** frase: "queremos cifrar o tráfego entre serviços até março", "queremos canário sem mexer no código". Se nenhuma frase sai, volte a [Preciso de um service mesh?](/conceitos/preciso-de-um-service-mesh).

Depois anote os números de hoje: erros, p50, p99, CPU. Sem eles, em maio ninguém saberá dizer se piorou.

## Passos 2 e 3: um namespace

Antes de etiquetar, pergunte se os serviços estão prontos:

```bash
istioctl analyze -n piloto
```

```text saída
Info [IST0102] (Namespace piloto) The namespace is not enabled for Istio injection. Run 'kubectl label 
namespace piloto istio-injection=enabled' to enable it, or 'kubectl label namespace piloto 
istio-injection=disabled' to explicitly mark it as not needing injection.
```

Um **mapa** do progresso ajuda a equipe inteira a ver onde está:

```bash mapa.sh
# mapa.sh : quantos pods de cada namespace já estão no mesh
kubectl get pods -A -o json | jq -r '
  [.items[] | select(.metadata.namespace | test("^(kube-|istio-system|local-path)") | not)]
  | group_by(.metadata.namespace)[]
  | { ns: .[0].metadata.namespace, total: length,
      no_mesh: map(select(([.spec.containers[].name, .spec.initContainers[]?.name] | index("istio-proxy"))
        or .metadata.annotations["ambient.istio.io/redirection"] == "enabled")) | length }
  | "\(.ns) \(.no_mesh)/\(.total) \(if .no_mesh == .total then "no mesh" elif .no_mesh == 0 then "fora" else "PELA METADE" end)"
' | column -t
```

```bash
kubectl label namespace piloto istio-injection=enabled
bash mapa.sh
```

```text a etiqueta sozinha ainda não mudou nenhum pod
namespace/piloto labeled
pagamentos  0/4  fora
piloto      0/4  fora
vendas      0/4  fora
```

```bash
kubectl rollout restart deployment -n piloto
bash mapa.sh
```

```text agora sim
pagamentos  0/4  fora  
piloto      4/4  no    mesh
vendas      0/4  fora  
```

E quem está fora continua conversando com quem entrou:

```bash
kubectl exec -n vendas deploy/site -- curl -s -o /dev/null -w '%{http_code}\n' frete.piloto
```

```text saída
200
```

Funciona porque o modo padrão, `PERMISSIVE`, aceita os dois jeitos. É ele que torna o "aos poucos" possível.

Espere **duas semanas**. Um ciclo inteiro de entrega, um fim de mês, um pico.

## Passo 4: a ordem dos outros

**Quem entra quando**

```fluxo
Ferramentas internas, que ninguém de fora usa
Serviços que só leem
Serviços que gravam
A entrada do site
Por último: pagamentos, bancos, filas
```

## Passo 5: fechar, com prova

Só quando o mapa estiver inteiro em "no mesh". O roteiro, com a métrica que mostra quem ainda chega sem cifra, está em [Ligar o mTLS estrito sem derrubar](/conceitos/ligar-o-mtls-estrito-sem-derrubar).

## Passo 6: as funções, uma por vez

```ramos
Qual função primeiro?
As entregas assustam -> canário com pesos
Um serviço lento derruba os outros -> prazos e limite de conexões
Ninguém sabe quem chama quem -> permissões por serviço
Nenhuma dor específica -> pare aqui, e está ótimo
```

## O critério para avançar

Decida **antes** o que faria você parar: "p99 subiu mais de 10 ms", "erros acima da semana passada", "a equipe não soube responder ao alerta". Escrito antes, é critério. Decidido na hora, é discussão.

> [!nao] Ligar tudo no fim de semana
>
> Na segunda, dez coisas mudaram ao mesmo tempo e uma quebrou. A equipe desliga o mesh inteiro, e ele ganha fama de culpado por anos. Um namespace por semana chega mais longe.

> [!atencao] Um degrau, um ganho, uma volta
>
> Problema, instalação vazia, um namespace, todos, segurança, funções. Meça antes, espere em cada passo e saiba como sair.
