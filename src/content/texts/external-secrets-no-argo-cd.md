> [!definicao]
>
> O **External Secrets Operator** (ESO) é um programa no cluster que **lê segredos de um cofre externo**, como AWS Secrets Manager, Vault ou Google Secret Manager, e cria Secrets do Kubernetes com eles.

> [!analogia] O vale-casaco do teatro
>
> No teatro, você deixa o casaco na chapelaria e recebe uma **ficha com um número**. A ficha pode cair no chão: sem o balcão, ela não esquenta ninguém. No Git fica a ficha. O casaco está na chapelaria, e o operador é quem vai ao balcão.

```animacao
vale-casaco-argocd
```

## Duas peças

| Recurso | Pergunta que responde |
| --- | --- |
| `SecretStore` | **Como** falo com o cofre? (vale num namespace) |
| `ClusterSecretStore` | O mesmo, valendo para o cluster todo |
| `ExternalSecret` | **O que** eu busco, e em qual Secret eu guardo? |

## Experimente sem ter um cofre

O operador traz um cofre **de mentira**, chamado `fake`, para testes. Instale:

```bash
helm repo add external-secrets https://charts.external-secrets.io
helm install external-secrets external-secrets/external-secrets \
  --version 3.0.0 -n external-secrets --create-namespace --wait
```

E peça a senha:

```yaml banco.yaml
apiVersion: external-secrets.io/v1
kind: SecretStore
metadata:
  name: cofre-de-mentira
  namespace: loja-teste
spec:
  provider:
    fake:
      data:
        - key: loja/banco
          value: '{"usuario":"vitrine","senha":"uva-verde-42"}'
---
apiVersion: external-secrets.io/v1
kind: ExternalSecret
metadata:
  name: banco
  namespace: loja-teste
spec:
  refreshInterval: 1m
  secretStoreRef:
    kind: SecretStore
    name: cofre-de-mentira
  target:
    name: banco
  data:
    - secretKey: senha
      remoteRef:
        key: loja/banco
        property: senha
```

Lendo o segundo: “no cofre, no item `loja/banco`, pegue o campo `senha`. Guarde no Secret `banco`, na chave `senha`. Confira de novo a cada minuto”.

```bash
kubectl get externalsecret -n loja-teste
```

```text
NAME    STORETYPE     STORE              REFRESH INTERVAL   STATUS         READY   LAST SYNC
banco   SecretStore   cofre-de-mentira   1m                 SecretSynced   True    7s
```

O Secret `banco` nasceu, com `uva-verde-42` dentro.

## Com um cofre de verdade

Só o `SecretStore` muda. Na AWS, com a identidade da conta de serviço do próprio operador:

```yaml cofre-aws.yaml
apiVersion: external-secrets.io/v1
kind: ClusterSecretStore
metadata:
  name: aws
spec:
  provider:
    aws:
      service: SecretsManager
      region: sa-east-1
      auth:
        jwt:
          serviceAccountRef:
            name: external-secrets
            namespace: external-secrets
```

Nenhuma senha aparece aqui. O cluster se identifica, e a AWS decide o que ele pode ler. Este arquivo **pode** ir para o Git.

## Quando dá errado

Trocamos `loja/banco` por um item que não existe:

```text
NAME    STATUS              READY
banco   SecretSyncedError   False

could not get secret data from provider
```

Três suspeitos, nesta ordem: o nome do item, a permissão de leitura no cofre, a rede até ele. O Secret antigo **continua** no cluster, então a aplicação não cai na hora.

## Na ordem certa

O operador precisa existir antes do primeiro `ExternalSecret`. Numa [app of apps](/conceitos/app-of-apps), ponha o operador numa onda anterior. Dentro de uma aplicação, ponha o `ExternalSecret` numa [onda](/conceitos/sync-waves) antes do Deployment.

> [!sim] Um caminho por time no cofre
>
> `vendas/*` só para o namespace de vendas, com um `SecretStore` próprio. Um `ClusterSecretStore` com acesso a tudo deixa qualquer namespace pedir qualquer segredo.

> [!nao] Intervalo de um segundo
>
> Cada leitura é uma chamada ao cofre, que cobra ou limita. Uma hora costuma bastar.

> [!atencao] A senha nova chega ao Secret, não ao programa
>
> O operador atualiza o Secret. O pod que leu a senha como variável de ambiente segue com a antiga até reiniciar. Ao trocar uma senha, mantenha a velha válida, reinicie os pods e só então desative a velha.
