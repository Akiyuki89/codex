> [!definicao]
>
> O recurso **Sidecar** (mesmo nome da caixa, outra coisa) diz a um grupo de pods **quais serviços eles precisam conhecer**. O istiod deixa de mandar o resto.

> [!analogia] A agenda do celular da empresa
>
> No primeiro dia, instalam no seu telefone os contatos dos **dez mil** funcionários do mundo. Você fala com doze. O telefone fica lento, e cada contratação em outro país faz a sua agenda **sincronizar**. Pedir só os contatos do seu setor resolve os dois.

```animacao
agenda-com-dez-mil-contatos-istio
```

## O tamanho do problema

Vamos criar 60 serviços em outro namespace, dos quais o site não usa nenhum:

```bash
kubectl create namespace vizinhos
for i in $(seq 60); do
  kubectl create service clusterip s$i -n vizinhos --tcp=80 --dry-run=client -o yaml
  echo ---
done | kubectl apply -f - > /dev/null
```

```bash
mede() {
  echo "destinos: $(istioctl proxy-config clusters deploy/site | tail -n +2 | wc -l)"
  echo "configuração: $(istioctl proxy-config all deploy/site -o json | wc -c | awk '{print int($1/1024)}') KB"
}
mede
```

```text saída
destinos: 82
configuração: 1319 KB
```

## Diga o que interessa

```yaml escopo.yaml
apiVersion: networking.istio.io/v1
kind: Sidecar
metadata: { name: default } # vale para o namespace inteiro
spec:
  egress:
    - hosts:
        - "./*"            # tudo do meu namespace
        - "istio-system/*" # o que é do próprio Istio
```

```bash
kubectl apply -f escopo.yaml
mede
```

```text saída
sidecar.networking.istio.io/default created
destinos: 20
configuração: 833 KB
```

O site continua funcionando, com um quarto dos destinos. A parte que não diminuiu é a configuração fixa do proxy. Com milhares de serviços, é a lista de destinos que manda, e a economia se repete em **cada pod**.

## Como escrever a lista

| Escreva | Quer dizer |
| --- | --- |
| `./*` | Tudo do namespace do recurso |
| `pagamentos/*` | Tudo do namespace pagamentos |
| `*/frete.loja.svc.cluster.local` | Um serviço, onde estiver |
| `~/*` | Nada |

## O outro lado: exportTo

Quem **oferece** também pode limitar. Uma regra, ou um Service com a anotação `networking.istio.io/exportTo: "."`, fica visível só no próprio namespace.

```ramos
Por onde começar?
Quero o padrão do mesh inteiro -> Um Sidecar em istio-system, sem seletor
Só um namespace é grande -> Um Sidecar chamado default nele
Um serviço não deve ser visto por ninguém -> exportTo com um ponto
Uso só ambient -> Não precisa: o ztunnel já carrega bem menos
```

> [!nao] Restringir e quebrar uma chamada que ninguém lembrava
>
> Um destino fora da lista vira "desconhecido": a chamada pode sair sem mTLS, ou ser recusada se a saída for bloqueada. Antes, veja no [Kiali](/conceitos/kiali-mapa-do-trafego) com quem o namespace fala de verdade.

> [!atencao] Só os contatos do seu setor
>
> Um recurso Sidecar por namespace corta memória e tráfego do istiod. Olhe o mapa antes de restringir, e comece pelos namespaces maiores.
