> [!analogia] O preparo da cozinha
>
> Antes de abrir, alguém liga o forno, e só depois outro corta os legumes. Ninguém atende cliente antes disso, e quem preparou **vai embora**.

```yaml
initContainers:
  - name: baixar-modelo
    image: curlimages/curl:8.10.1
    command: ["curl", "-fsSL", "-o", "/dados/modelo.bin", "https://exemplo.com/modelo.bin"]
    volumeMounts:
      - name: dados
        mountPath: /dados
containers:
  - name: api
    image: ghcr.io/loja/api:1.4.0
    volumeMounts:
      - name: dados
        mountPath: /dados
        readOnly: true
volumes:
  - name: dados
    emptyDir: {}
```

O arquivo passa de um para o outro pelo volume.

## Lendo o status

| Status | Quer dizer |
| --- | --- |
| `Init:0/2` | Nenhum dos dois terminou |
| `Init:Error` | Um falhou |
| `Init:CrashLoopBackOff` | Um falha sempre |

```bash
kubectl logs POD -c baixar-modelo
```

> [!nao] "Esperar o banco subir"
>
> Um init que fica testando a porta resolve só a **primeira** vez. Se o banco cair às três da tarde, ele não está lá. Quem precisa saber tentar de novo é a aplicação.

> [!nao] Migration aqui
>
> Com 5 réplicas, são 5 migrations ao mesmo tempo. Veja [migrations no Kubernetes](/conceitos/migrations-no-kubernetes).
