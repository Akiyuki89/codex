> [!analogia]
>
> É um pedido no restaurante: o balcão confere e anota, o gerente divide em pratos, alguém escolhe a mesa, a cozinha prepara, e só então o garçom avisa que está pronto.

```animacao
caminho-do-pod
```

## Passo a passo

1. **Autenticação:** quem é você?
2. **Autorização:** você pode fazer isso?
3. **Admission:** o pedido respeita as regras da casa?
4. **etcd:** gravado. O `kubectl` já responde `created`.
5. **Controllers:** o Deployment cria um ReplicaSet, que cria os pods.
6. **Scheduler:** escolhe um node para cada pod.
7. **kubelet:** baixa a imagem, pede rede e volumes, e inicia.
8. **Readiness:** a aplicação disse que está pronta. O Service começa a mandar tráfego.

> [!dominio]
>
> `created` quer dizer "anotei o pedido". Não quer dizer "está no ar".

## Onde parou?

| O que você vê | Parou em |
| --- | --- |
| `Forbidden` | Autorização |
| `denied the request` | Admission |
| Nenhum pod aparece | Controllers: olhe o ReplicaSet |
| `Pending` | Scheduler |
| `ContainerCreating` | kubelet: imagem, rede ou volume |
| `Running`, mas `0/1` | Readiness |

Para acompanhar ao vivo:

```bash
kubectl get events --watch
```
