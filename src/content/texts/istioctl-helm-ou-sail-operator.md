> [!definicao]
>
> O Istio instalado é o mesmo nos três casos. Muda **quem aplica os arquivos**: você, com um comando (**istioctl**); um gerenciador de pacotes (**Helm**); ou um robô que mora no cluster (**Sail Operator**).

> [!analogia] Montar o guarda-roupa
>
> Dá para chamar o **montador da loja**, que traz tudo e confere no fim. Dá para seguir o **manual por módulos**, montando um de cada vez, do seu jeito. Ou contratar uma **manutenção**, que monta e volta sozinha quando algo sai do lugar.

```animacao
montar-o-guarda-roupa-istio
```

## Lado a lado

| | istioctl | Helm | Sail Operator |
| --- | --- | --- | --- |
| O que você entrega | Um arquivo `IstioOperator` | Um `values.yaml` por pacote | Um recurso `Istio` |
| Confere antes | Sim | O básico | Sim |
| Guarda histórico | Não | Sim, com volta atrás | No próprio cluster |
| Combina com GitOps | Mais ou menos | Muito bem | Bem |
| Bom para | Aprender, testar | Produção | OpenShift, muitas instalações |

O antigo "operador" que vinha dentro do istioctl foi aposentado na versão 1.24. O arquivo `kind: IstioOperator` ficou só como formato de configuração do istioctl.

## Com Helm, na prática

O Istio vem em **quatro pacotes**, e a ordem importa:

**A ordem dos pacotes**

```fluxo
base: os tipos novos (CRDs)
istiod: o comando central
cni: o agente que desvia o tráfego, obrigatório no ambient
ztunnel: só no ambient
```

```bash
helm repo add istio https://blob.istio.io/istio-release/charts
helm repo update

for pacote in base istiod cni ztunnel; do
  helm install istio-$pacote istio/$pacote --version 1.32.2 \
    -n istio-system --create-namespace --set profile=ambient --wait
done
```

```bash
helm list -n istio-system
```

```text saída
NAME           REVISION  STATUS    CHART         
istio-base     1         deployed  base-1.32.2   
istio-cni      1         deployed  cni-1.32.2    
istio-istiod   1         deployed  istiod-1.32.2 
istio-ztunnel  1         deployed  ztunnel-1.32.2
```

Tutoriais antigos usam o endereço `istio-release.storage.googleapis.com`, que hoje responde 403.

O laço instala um por vez, e o `--wait` só passa ao próximo quando o anterior está pronto. O `--set profile=ambient` precisa ir em **todos**.

> [!sim] O Helm não atualiza os tipos sozinho em qualquer caso
>
> Os CRDs do pacote `base` são atualizados com `helm upgrade`, mas o Helm não os apaga com `helm uninstall`. É de propósito: apagar um tipo apaga as suas regras.

## Com o Sail Operator

O operador é instalado uma vez e, depois, você descreve o que quer:

```yaml exemplo
apiVersion: sailoperator.io/v1
kind: Istio
metadata: { name: padrao }
spec:
  version: v1.31.5
  namespace: istio-system
  values: # os mesmos valores do Helm
    meshConfig:
      accessLogFile: /dev/stdout
```

Ele cria um `IstioRevision` para cada versão e conduz a troca. É a base do OpenShift Service Mesh 3. Repare na versão: o operador acompanha o Istio com algum atraso. Em dezembro de 2026, a mais nova dele é a 1.31.5. Este trecho vem da documentação do projeto; o curso não o executou.

## Qual usar?

```ramos
O que descreve vocês?
Estou aprendendo -> istioctl
Já usamos Helm, Argo CD ou Flux -> Helm
O cluster é OpenShift -> Sail Operator, pelo Service Mesh do OpenShift
Uso um mesh gerenciado da nuvem -> Nenhum dos três: a nuvem instala
```

> [!nao] Instalar com um e atualizar com outro
>
> `istioctl install` por cima de uma instalação do Helm deixa peças com dois donos: o próximo `helm upgrade` falha ou desfaz o que o istioctl fez. Para trocar de ferramenta, planeje como uma [atualização com canário](/conceitos/atualizar-o-istio-com-canario).

> [!atencao] Mesmo Istio, três mãos
>
> istioctl para aprender, Helm para produção com GitOps, Sail Operator para quem quer um robô no cluster. O que não dá certo é misturar.
