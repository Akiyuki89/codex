Use a busca do navegador, com `Ctrl + F`. Troque o que está em maiúsculas.

## Onde estou?

```bash
kubectl config current-context
kubectl config get-contexts
kubectl config use-context NOME
kubectl config set-context --current --namespace=NS
kubectl cluster-info
kubectl auth whoami
```

## Ver

| Quero | Comando |
| --- | --- |
| Pods, com node e IP | `kubectl get pods -o wide` |
| De todos os namespaces | `kubectl get pods -A` |
| Por etiqueta | `kubectl get pods -l app=api` |
| Quem não está rodando | `kubectl get pods -A --field-selector status.phase!=Running` |
| Os que mais reiniciam | `kubectl get pods -A --sort-by='.status.containerStatuses[0].restartCount'` |
| Ficar olhando | `kubectl get pods -w` |
| Tudo de um objeto | `kubectl describe pod POD` |
| O YAML | `kubectl get deploy api -o yaml` |
| O que um campo faz | `kubectl explain deployment.spec.strategy` |
| Todos os tipos | `kubectl api-resources` |

## Criar e mudar

| Quero | Comando |
| --- | --- |
| Ver o que vai mudar | `kubectl diff -f k8s/` |
| Aplicar | `kubectl apply -f k8s/` |
| Aplicar um overlay | `kubectl apply -k k8s/overlays/producao` |
| Testar sem gravar | `kubectl apply -f x.yaml --dry-run=server` |
| Gerar um YAML | `kubectl create deploy api --image=IMG --dry-run=client -o yaml` |
| Trocar a imagem | `kubectl set image deploy/api api=IMG:TAG` |
| Mudar réplicas | `kubectl scale deploy/api --replicas=5` |
| Reiniciar | `kubectl rollout restart deploy/api` |
| Apagar | `kubectl delete -f x.yaml` |

## Deploy

```bash
kubectl rollout status deploy/api --timeout=5m
kubectl rollout history deploy/api
kubectl rollout undo deploy/api
kubectl rollout pause deploy/api
kubectl rollout resume deploy/api
```

## Investigar

| Quero | Comando |
| --- | --- |
| Logs, acompanhando | `kubectl logs deploy/api -f --tail=100` |
| Log de quem morreu | `kubectl logs POD --previous` |
| De todos os pods | `kubectl logs -l app=api --prefix` |
| Entrar | `kubectl exec -it POD -- sh` |
| Acessar daqui | `kubectl port-forward svc/api 8080:80` |
| Ferramentas ao lado | `kubectl debug -it POD --image=nicolaka/netshoot --target=api` |
| Eventos do pod | `kubectl events --for pod/POD` |
| Avisos de tudo | `kubectl events -A --types=Warning` |
| Motivo da morte | `kubectl get pod POD -o jsonpath='{.status.containerStatuses[0].lastState.terminated}'` |
| Copiar arquivo | `kubectl cp POD:/tmp/a.txt ./a.txt` |

## O status diz

| Status | Olhe |
| --- | --- |
| **Pending** | `describe`: falta máquina, taint ou disco |
| **ImagePullBackOff** | Nome, tag, login |
| **CreateContainerConfigError** | ConfigMap ou Secret que não existe |
| **CrashLoopBackOff** | `logs --previous` |
| **OOMKilled**, 137 | Limite de memória |
| **Running 0/1** | A readiness |
| **Terminating** | Finalizer, ou node fora |

## Rede

```bash
kubectl get svc,endpointslices
kubectl get httproute,ingress -A
kubectl run t --rm -it --image=busybox:1.37 --restart=Never -- nslookup api.loja
kubectl run t --rm -it --image=curlimages/curl:8.10.1 --restart=Never -- \
  curl -sv --max-time 5 http://api.loja/health
```

## Configuração e segredos

```bash
kubectl create configmap app --from-env-file=.env
kubectl create secret generic app --from-file=SENHA=./senha.txt
kubectl get secret app -o jsonpath='{.data.SENHA}' | base64 -d
```

## Recursos e escala

```bash
kubectl top nodes
kubectl top pods -A --sort-by=memory
kubectl autoscale deploy api --cpu=60% --min=3 --max=20
kubectl get hpa
kubectl describe node NODE | grep -A8 "Allocated resources"
```

## Máquinas

```bash
kubectl get nodes -o wide
kubectl cordon NODE
kubectl drain NODE --ignore-daemonsets --delete-emptydir-data
kubectl uncordon NODE
kubectl taint nodes NODE chave=valor:NoSchedule
kubectl get pdb -A
```

## Permissões

```bash
kubectl auth can-i delete pods -n loja
kubectl auth can-i --list -n loja
kubectl auth can-i get secrets --as=system:serviceaccount:loja:api -n loja
kubectl create token api --duration=1h
```

## Jobs

```bash
kubectl create job agora --from=cronjob/fechar-caixa
kubectl logs job/agora -f
kubectl wait --for=condition=complete job/agora --timeout=10m
```

## Helm

```bash
helm upgrade --install loja ./chart -n loja -f values.yaml --wait --rollback-on-failure
helm template loja ./chart
helm list -A
helm history loja -n loja
helm rollback loja 3 -n loja
helm uninstall loja -n loja
```

## Laboratório

```bash
kind create cluster --name lab
kind load docker-image minha-api:dev --name lab
kind delete cluster --name lab
```

## Pense duas vezes

| Comando | Por quê |
| --- | --- |
| `kubectl delete namespace NS` | Leva tudo, inclusive volumes |
| `kubectl delete pvc NOME` | Pode apagar o disco |
| `kubectl delete crd NOME` | Apaga todos os objetos daquele tipo |
| `kubectl delete pod --force --grace-period=0` | Pode deixar dois rodando |
| `kubectl drain --disable-eviction` | Ignora o PDB |
| `kubectl edit` em produção | O Git não fica sabendo |
