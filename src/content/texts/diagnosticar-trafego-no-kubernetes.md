> [!analogia] O encanador
>
> Ele não quebra a parede toda. Abre o registro, depois a torneira do tanque, depois a da cozinha. O defeito está **entre a última que funcionou e a primeira que não**.

```animacao
de-dentro-para-fora
```

## Um salto de cada vez

```bash
# 1. O pod responde a ele mesmo?
kubectl port-forward pod/POD 8080:3000

# 2. O Service tem destino?
kubectl get endpointslices -l kubernetes.io/service-name=api

# 3. O nome resolve e o Service responde, visto de dentro?
kubectl run teste --rm -it --image=curlimages/curl:8.10.1 --restart=Never -- \
  curl -sv --max-time 5 http://api.loja/health

# 4. O gateway aceitou a rota?
kubectl describe httproute api -n loja
```

## O que o erro diz

| Erro | Quer dizer | Olhe |
| --- | --- | --- |
| **Connection refused** | Chegou, e ninguém escuta | `targetPort`, e se a aplicação usa `0.0.0.0` |
| **Timeout** | O pacote sumiu | NetworkPolicy, firewall, security group |
| **Could not resolve host** | DNS | Nome, namespace, saída na porta 53 |
| **503** | Nenhum destino pronto | EndpointSlice e readiness |
| **502** | O destino caiu ou respondeu errado | Logs, protocolo, deploy em andamento |
| **504** | O destino demorou demais | Lentidão, banco, prazo do gateway |
| **404 do gateway** | Nenhuma rota combinou | `host`, `path` |
| **Erro de certificado** | Secret ou domínio errado | `describe certificate` |

> [!dominio]
>
> **Recusado** é boa notícia: a rede funciona. **Silêncio** é que é ruim.

> [!atencao] Pequeno passa, grande trava
>
> O `/health` responde e a página não carrega? Desconfie da **MTU**, principalmente com VPN ou túnel no meio.
