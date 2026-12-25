> [!analogia] O bilhete na geladeira
>
> A receita é a mesma em todas as casas. O bilhete diz "aqui, sem sal". Você troca o bilhete, e não a receita.

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: api-config
  namespace: loja
data:
  LOG_LEVEL: info
  PORT: "3000"
  regras.json: |
    { "freteGratisAcimaDe": 200 }
```

## Dois jeitos de usar

```yaml
containers:
  - name: api
    image: ghcr.io/loja/api:1.4.0
    envFrom:
      - configMapRef:
          name: api-config          # todas as chaves viram variáveis
    volumeMounts:
      - name: config
        mountPath: /etc/loja        # /etc/loja/regras.json
        readOnly: true
volumes:
  - name: config
    configMap:
      name: api-config
```

| | Variável | Arquivo |
| --- | --- | --- |
| **Bom para** | Valores curtos | Arquivos inteiros |
| **Muda com o pod no ar** | Não | Sim, em cerca de um minuto |
| **A aplicação precisa** | Nada | Reler o arquivo |

## Criar pelo terminal

```bash
kubectl create configmap api-config --from-env-file=.env.producao
kubectl create configmap nginx-conf --from-file=nginx.conf
```

> [!atencao] `CreateContainerConfigError`
>
> O ConfigMap não existe, está em outro namespace, ou falta a chave. O `describe pod` diz qual.

> [!nao] Senha aqui
>
> ConfigMap aparece para qualquer um que possa ler o namespace. Senha vai em [Secret](/conceitos/secrets-no-kubernetes).
