## Você usa?

```bash
kubectl get pods -A -l app.kubernetes.io/name=ingress-nginx
```

> [!atencao] Continua funcionando. Esse é o problema
>
> Nada quebra, nenhum aviso aparece, e a próxima falha de segurança fica aberta para sempre, justamente na peça que recebe a internet.

> [!nao] Não confunda
>
> O `ingress-nginx`, do projeto Kubernetes, foi aposentado. O **NGINX Ingress Controller**, da F5, é outro produto e continua existindo.

## Para onde ir

| Opção | Quando |
| --- | --- |
| **Gateway API**, com Envoy Gateway, Cilium, Istio ou outro | Você quer fazer uma vez só |
| **Outro controller de Ingress**, como o Traefik | Precisa sair logo, com o mínimo de mudança |
| **O da nuvem** | Já usa ALB, ou o equivalente |

## O roteiro

1. **Liste** os Ingresses e as annotations em uso. São elas que dão trabalho.
2. **Converta** o básico: `ingress2gateway print --providers=ingress-nginx -A`.
3. **Reescreva** cada annotation sem equivalente: limite de taxa, autenticação, reescrita.
4. **Suba o novo ao lado**, com outro IP. Os dois convivem.
5. **Teste** pelo IP novo, sem mexer no DNS:

```bash
curl --resolve loja.exemplo.com:443:203.0.113.20 https://loja.exemplo.com/api/health
```

6. **Baixe o TTL** do DNS um dia antes, e mude o endereço.
7. Espere o tráfego antigo zerar, e **só então** remova.

> [!analogia]
>
> É trocar a ponte: constrói-se a nova ao lado, desvia-se o trânsito e, por fim, derruba-se a velha.

> [!atencao] Diferenças que pegam
>
> Regra com expressão regular, barra no fim do endereço e tamanho máximo do corpo mudam de um para outro. Compare as respostas dos dois antes de virar.
