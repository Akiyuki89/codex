> [!analogia] O envelope transparente
>
> Base64 é escrever a senha de trás para a frente. Parece escondido, e não está. O que protege o envelope é **quem tem a chave da sala** onde ele fica.

```bash
echo -n 'c2VuaGExMjM=' | base64 -d      # senha123
```

## Criar

```bash
kubectl create secret generic api-secret --from-file=DB_PASSWORD=./senha.txt
kubectl create secret tls site-tls --cert=site.crt --key=site.key
kubectl create secret docker-registry ghcr --docker-server=ghcr.io \
  --docker-username=loja --docker-password="$(cat token.txt)"
```

Escrever a senha direto no comando deixa uma cópia no histórico do terminal.

## Usar

```yaml
containers:
  - name: api
    image: ghcr.io/loja/api:1.4.0
    env:
      - name: DB_USER
        valueFrom:
          secretKeyRef:
            name: api-secret
            key: DB_USER
    volumeMounts:
      - name: senhas
        mountPath: /run/secrets/loja
        readOnly: true
volumes:
  - name: senhas
    secret:
      secretName: api-secret
imagePullSecrets:
  - name: ghcr                  # para baixar de registry privado
```

## O que protege de verdade

- [ ] **RBAC:** pouca gente com `get` e `list` em Secrets.
- [ ] **[Criptografia no etcd](/conceitos/criptografia-de-secrets):** sem ela, ficam legíveis no disco e no backup.
- [ ] **[Cofre externo](/conceitos/secrets-externos):** a senha mora fora, com rotação e registro de acesso.
- [ ] **Um Secret por aplicação**, e não um para todas.

> [!atencao] Criar pod é ler Secret
>
> Quem pode criar um pod no namespace pode montar qualquer Secret dele e imprimir. Conte isso ao dar permissão.
