> [!analogia]
>
> O RBAC tranca a porta da frente. O etcd sem criptografia é a **cópia da agenda na lixeira**: quem pega o backup lê tudo, sem passar pela porta.

## Envelope

```fluxo
Cada Secret é cifrado com uma chave de dados
A chave de dados é cifrada com a chave mestra
A chave mestra nunca sai do KMS
```

## Em cluster próprio

```yaml encryption.yaml
apiVersion: apiserver.config.k8s.io/v1
kind: EncryptionConfiguration
resources:
  - resources: [secrets]
    providers:
      - kms:
          apiVersion: v2
          name: meu-kms
          endpoint: unix:///var/run/kms.sock
      - identity: {}             # ainda lê o que está sem cifra
```

O arquivo vai para o API server, em `--encryption-provider-config`. A **ordem** importa: o primeiro da lista é quem grava, e os outros só leem.

Depois, regrave o que já existia:

```bash
kubectl get secrets -A -o json | kubectl replace -f -
```

> [!nao] A chave no mesmo disco
>
> `aescbc` ou `secretbox` com a chave escrita nesse arquivo protege o **backup**, mas não quem já entrou na máquina: a chave está ao lado.

> [!atencao] Perdeu a chave, perdeu os Secrets
>
> Apagar a chave do KMS inutiliza até os backups. Proteja contra exclusão.

## Em cluster gerenciado

No EKS, versões atuais já cifram os objetos da API com KMS, sem você fazer nada. Usar a **sua** chave é opcional, e serve para auditoria e controle.
