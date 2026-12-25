> [!analogia] A escala do plantão
>
> O Service é o telefone do plantão. O EndpointSlice é o papel com quem está **de plantão agora**. Telefone certo com papel em branco: toca, e ninguém atende.

```bash
kubectl get endpointslices -l kubernetes.io/service-name=api
```

```text
NAME        ADDRESSTYPE   PORTS   ENDPOINTS               AGE
api-x7k2p   IPv4          3000    10.244.1.5,10.244.2.8   4d
```

## Vazia?

1. **Etiqueta:** `kubectl get pods -l app=api` devolve algo?
2. **Prontos:** a coluna `READY` mostra `1/1`?
3. **Namespace:** o Service e os pods estão no mesmo?

## Ajustes finos

| Campo | Faz |
| --- | --- |
| `trafficDistribution: PreferSameZone` | Prefere pods da mesma zona. Mais rápido e barato |
| `externalTrafficPolicy: Local` | Mantém o IP do cliente. Só responde a máquina que tem pod |
| `sessionAffinity: ClientIP` | O mesmo cliente cai no mesmo pod |

> [!nao] Afinidade para guardar sessão na memória
>
> O pod vai morrer no próximo deploy, com as sessões dentro. Guarde a sessão no Redis.

> [!atencao] `Endpoints` ficou para trás
>
> O objeto `Endpoints`, no plural e sem "Slice", está em desuso desde a versão 1.33. Se um tutorial manda usar `kubectl get endpoints`, troque por `endpointslices`.
