```fluxo
describe: o que o cluster fez
logs --previous: o que a aplicação disse antes de morrer
exec: o que existe lá dentro
port-forward: responde a mim?
```

## Logs

```bash
kubectl logs deploy/api --tail=100 -f
kubectl logs POD --previous              # o que caiu
kubectl logs POD -c nginx                # escolher o container
kubectl logs -l app=api --prefix         # todos os pods da etiqueta
```

> [!dominio]
>
> Reiniciou? O log que você quer é o do **anterior**. Sem `--previous`, você lê o começo da próxima tentativa.

## Entrar e testar

```bash
kubectl exec -it POD -- sh
kubectl port-forward svc/api 8080:80     # http://localhost:8080
kubectl cp loja/POD:/tmp/relatorio.csv ./relatorio.csv
```

O `cp` precisa do `tar` dentro da imagem. E, se a imagem não tem `sh`, use o [kubectl debug](/conceitos/kubectl-debug).

> [!analogia]
>
> `port-forward` é uma extensão puxada pela janela. Ótima para testar, péssima como instalação definitiva.

## Eventos e permissões

```bash
kubectl events --for pod/POD
kubectl get events --sort-by=.lastTimestamp
kubectl auth can-i delete pods -n loja
kubectl auth can-i --list -n loja
```

> [!atencao] O `exec` não conserta
>
> O que você mudar lá dentro some no próximo reinício, e só vale para **aquela** cópia. Descubra com `exec`, e corrija na imagem ou no manifest.

> [!nao] `kubectl proxy` aberto para a rede
>
> Ele entrega a API **com a sua credencial**, sem pedir senha a ninguém.
