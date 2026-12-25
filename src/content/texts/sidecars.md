> [!analogia] A moto com sidecar
>
> O carrinho ao lado não dirige. Ele vai **junto**, para onde a moto for, levando o que ela não quer carregar.

## O jeito nativo

Estável desde a versão 1.33:

```yaml
initContainers:
  - name: proxy
    image: ghcr.io/loja/proxy:2.1.0
    restartPolicy: Always        # é isto que faz dele um sidecar
    readinessProbe:
      tcpSocket:
        port: 9000
containers:
  - name: api
    image: ghcr.io/loja/api:1.4.0
```

Parece estranho estar em `initContainers`, mas é o que garante a ordem:

```fluxo
O proxy começa
A API começa
A API termina
O proxy termina
```

## Por que não só um segundo container?

| | Container comum | Sidecar nativo |
| --- | --- | --- |
| **Ordem para subir** | Sem garantia | Antes da aplicação |
| **Ordem para descer** | Sem garantia | Depois da aplicação |
| **Em um Job** | O pod nunca termina | O pod termina |

## Vale a pena?

- **Sim:** proxy de service mesh, túnel do banco, renovação de certificado.
- **Talvez não:** coletor de logs. Um agente por **máquina**, em um [DaemonSet](/conceitos/daemonsets), gasta menos do que um por pod.

> [!atencao] Ele também consome
>
> 100 pods com um proxy de 100 MB são 10 GB só de ajudante. Conte isso no cluster.
