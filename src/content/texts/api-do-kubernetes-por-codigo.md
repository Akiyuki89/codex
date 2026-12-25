> [!analogia]
>
> Perguntar a cada segundo "chegou carta?" cansa o porteiro. O **watch** é pedir: "**me avise** quando chegar".

## Ver o que o kubectl faz

```bash
kubectl get pods -v=8 2>&1 | grep -E "GET|POST"
kubectl get --raw /api/v1/namespaces/loja/pods | jq '.items | length'
```

## Em TypeScript

```ts
import { CoreV1Api, KubeConfig, Watch } from "@kubernetes/client-node";

const kc = new KubeConfig();
kc.loadFromDefault();              // no cluster: a service account. Aqui: o kubeconfig

const core = kc.makeApiClient(CoreV1Api);
const pods = await core.listNamespacedPod({ namespace: "loja" });
for (const p of pods.items) console.log(p.metadata?.name, p.status?.phase);

await new Watch(kc).watch(
  "/api/v1/namespaces/loja/pods",
  {},
  (tipo, pod) => console.log(tipo, pod.metadata.name),   // ADDED, MODIFIED, DELETED
  (erro) => console.error("a conexão terminou", erro),   // sempre termina: reconecte
);
```

## Watch ou informer?

- **Watch:** a conexão crua. Cai de vez em quando, e você precisa listar de novo e continuar.
- **Informer:** faz isso por você e guarda uma **cópia local**. Você lê da cópia, e não da API. É o que todo controller usa.

> [!nao] Listar todos os pods a cada segundo
>
> Em um cluster grande, cada lista pesa megabytes. Dez programas fazendo isso derrubam o API server.

> [!atencao] A sua API precisa mesmo disso?
>
> Uma aplicação comum não deve falar com o Kubernetes. Se fala, uma falha nela passa a ser uma falha **no cluster**.
