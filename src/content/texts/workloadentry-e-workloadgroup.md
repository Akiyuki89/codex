> [!definicao]
>
> Um Service do Kubernetes só enxerga **pods**. O **WorkloadEntry** é a ficha que descreve um servidor que não é pod: endereço, portas e rótulos. Para o Istio, ficha e pod valem igual. Se os rótulos batem com os do Service, o servidor **entra na lista** junto com os pods.

> [!analogia] O reforço da banda de baile
>
> A banda tem músicos fixos e, na festa grande, chama um **de fora**. O nome dele entra na mesma **folha de escala**, com telefone. O maestro só lê a folha: chama "trompete" e responde quem estiver nela. Quando o fixo novo aprende a tocar tudo, risca-se o de fora, e a música **não para**.

```animacao
reforco-da-banda-istio
```

## O servidor antigo entra na lista

O `frete` do curso tem duas versões em pods. Uma terceira cópia roda em um **servidor de fora** do cluster, sem Istio nenhum:

```yaml servidor.yaml
apiVersion: networking.istio.io/v1
kind: WorkloadEntry
metadata: { name: frete-antigo }
spec:
  address: IP-DO-SERVIDOR
  ports: { http: 8080 }               # a porta http do Service, aqui, é a 8080
  labels: { app: frete, version: antigo }
```

O rótulo `app: frete` é o mesmo que o Service procura. Aplique e chame doze vezes:

```bash doze.sh
for i in $(seq 12); do
  kubectl exec deploy/site -- curl -s http://frete
done | sort | uniq -c
```

```bash
kubectl apply -f servidor.yaml
bash doze.sh
```

```text saída
workloadentry.networking.istio.io/frete-antigo created
      6 frete do servidor antigo
      5 frete v1
      1 frete v2
```

Três origens, um nome só. Quem chama não sabe que uma delas é um servidor antigo.

## Leve o tráfego aos poucos

Com os rótulos, dá para dizer quanto vai para cada lado. É a migração sem dia marcado:

```yaml migracao.yaml
apiVersion: networking.istio.io/v1
kind: DestinationRule
metadata: { name: frete }
spec:
  host: frete
  subsets:
    - { name: antigo, labels: { version: antigo } }
    - { name: novo, labels: { version: v2 } }
---
apiVersion: networking.istio.io/v1
kind: VirtualService
metadata: { name: frete }
spec:
  hosts: [frete]
  http:
    - route:
        - { destination: { host: frete, subset: antigo }, weight: 90 }
        - { destination: { host: frete, subset: novo }, weight: 10 }
```

```bash
kubectl apply -f migracao.yaml
for i in $(seq 100); do kubectl exec deploy/site -- curl -s http://frete; done | sort | uniq -c
```

```text saída
destinationrule.networking.istio.io/frete created
virtualservice.networking.istio.io/frete created
     92 frete do servidor antigo
      8 frete v2
```

**Do servidor para o pod, sem parar**

```fluxo
O servidor antigo recebe tudo
Os pods novos entram com 10%
Os números de erro e tempo ficam iguais: 50%, depois 100%
Apague o WorkloadEntry
Só então desligue o servidor
```

## A cifra até lá

Na ficha acima não há proxy do outro lado, e o Istio sabe: manda **texto puro** naquele trecho. Em rede sua e fechada, pode ser aceitável por um tempo. Em rede dos outros, não. As saídas:

- [instalar o proxy na máquina](/conceitos/maquinas-virtuais-no-mesh), e aí a ficha ganha `serviceAccount`;
- ligar HTTPS no servidor e cifrar com um `DestinationRule`.

## Ficha ou molde?

| | WorkloadEntry | WorkloadGroup |
| --- | --- | --- |
| Descreve | Um servidor | Um tipo de servidor |
| Compare com | Pod | Deployment |
| Quem escreve | Você, ou o registro automático | Você |
| Tem verificação de saúde | Não | Sim, e exige o proxy na máquina |

```ramos
O que uso para o endereço de fora?
É um servidor meu, e quero que divida o tráfego com pods -> WorkloadEntry
São muitos iguais, com o proxy instalado -> WorkloadGroup
É um serviço de outra empresa, com domínio -> ServiceEntry
É um endereço só, sem pods junto -> ServiceEntry também resolve
```

O WorkloadEntry também completa um [ServiceEntry](/conceitos/serviceentry): em vez de `endpoints` escritos dentro dele, um seletor de rótulos escolhe as fichas.

> [!nao] Ninguém apaga a ficha por você
>
> Se o servidor cai, a ficha continua, e parte dos pedidos vai para um endereço morto. Junte um [outlier detection](/conceitos/outlier-detection), que tira da lista quem falha, e apague a ficha **antes** de desligar a máquina.

> [!atencao] O nome na folha de escala
>
> A ficha põe um servidor comum na mesma lista dos pods, pelo rótulo. Com pesos, o sistema antigo se aposenta aos poucos.
