> [!analogia] A chave da vizinha
>
> No bilhete da porta não está a chave. Está escrito "**a chave está com a vizinha do 12**". Quem achar o bilhete não entra.

```animacao
bilhete-e-cofre
```

| Ferramenta | A senha mora | Bom para |
| --- | --- | --- |
| **External Secrets** | No cofre: AWS, Vault, GCP | Quem já tem um cofre |
| **Secrets Store CSI** | No cofre, montada como arquivo | Não criar nem o Secret |
| **Sealed Secrets** | No Git, cifrada para o cluster | Time pequeno, um cluster |
| **SOPS** | No Git, cifrada com KMS ou age | GitOps com Flux |

## External Secrets

```yaml
apiVersion: external-secrets.io/v1
kind: ExternalSecret
metadata:
  name: api
  namespace: loja
spec:
  refreshInterval: 1h
  secretStoreRef:
    name: aws
    kind: ClusterSecretStore
  target:
    name: api-secret                 # o Secret que será criado
  data:
    - secretKey: DB_PASSWORD
      remoteRef:
        key: producao/loja/api
        property: db_password
```

## Trocar a senha sem cair

```fluxo
Crie a senha nova e deixe a antiga valendo
Atualize o cofre
Recrie os pods aos poucos
Confira que ninguém usa a antiga
Desative a antiga
```

> [!atencao] O Secret mudou, o pod não
>
> Se a aplicação lê por variável de ambiente, ela continua com a senha velha. Monte como arquivo e releia, ou use uma ferramenta que reinicie, como o Reloader.

> [!nao] O cofre com uma chave que abre tudo
>
> Se o cluster lê **todos** os segredos da empresa, quem invadir o cluster também lê. Uma permissão por namespace.
