> [!analogia] As etiquetas da mala
>
> O carregador do aeroporto não conhece você. Ele lê a etiqueta: "voo 1402". Errou a etiqueta, a mala vai para outro lugar, **e ninguém avisa**.

```animacao
etiqueta-certa
```

## Quem usa

| Peça | Para quê |
| --- | --- |
| **Service** | Achar para quem mandar o tráfego |
| **Deployment** | Saber quais pods são dele |
| **NetworkPolicy** | Escolher quem pode falar com quem |
| **Você** | Filtrar no terminal |

```bash
kubectl get pods -l app=api
kubectl get pods -l 'ambiente in (staging,producao)'
kubectl get pods -l app=api,versao!=1.4
kubectl get pods --show-labels
```

## Um padrão para todos

O Kubernetes sugere nomes que as ferramentas já entendem:

```yaml
metadata:
  labels:
    app.kubernetes.io/name: api
    app.kubernetes.io/part-of: loja
    app.kubernetes.io/version: "1.4.0"
    app.kubernetes.io/managed-by: helm
```

> [!nao] Versão no selector
>
> O selector do Deployment é **imutável**. Se ele tiver a versão, o próximo deploy é recusado. No selector, só o que nunca muda.

> [!dominio]
>
> Label é para **encontrar**. Annotation é para **anotar**: commit, link do chamado, configuração de ferramenta.
