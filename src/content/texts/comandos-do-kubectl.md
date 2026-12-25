```text
kubectl   get     pod      api-7f9c   -n loja
          verbo   tipo     nome       onde
```

## Os seis de todo dia

```bash
kubectl get pods -o wide          # listar, com o node e o IP
kubectl describe pod POD          # os detalhes, com os eventos no fim
kubectl logs POD -f               # o que a aplicação escreveu
kubectl exec -it POD -- sh        # entrar
kubectl apply -f arquivo.yaml     # criar ou mudar
kubectl delete -f arquivo.yaml    # apagar
```

> [!analogia]
>
> `get` é a lista de pacientes. `describe` é o prontuário. `logs` é o que o paciente está falando.

## Os que ajudam

```bash
kubectl get pods -w                                   # ficar olhando
kubectl wait --for=condition=Available deploy/api --timeout=90s
kubectl label pod POD em-analise=sim
kubectl annotate deploy api kubernetes.io/change-cause="versão 1.4.1"
kubectl explain service.spec.type
```

## Nomes curtos

| Curto | Tipo |
| --- | --- |
| `po` | pods |
| `deploy` | deployments |
| `svc` | services |
| `cm` | configmaps |
| `ns` | namespaces |
| `sts` | statefulsets |
| `ing` | ingresses |

> [!atencao] `get all` não é tudo
>
> Ele deixa de fora ConfigMaps, Secrets, Ingresses, volumes e recursos de ferramentas. Um namespace "vazio" pode ter muita coisa dentro.

> [!sim] Dois minutos que valem o ano
>
> Ative o autocompletar com `source <(kubectl completion bash)` e crie o `alias k=kubectl`.
