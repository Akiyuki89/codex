> [!analogia] A recepção do prédio
>
> Todo mundo entra pela mesma porta. A recepcionista lê o crachá, "loja, terceiro andar", e indica o caminho. O **Ingress** é a lista de quem vai para onde. O **controller** é a recepcionista. Lista sem recepcionista não recebe ninguém.

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: loja
  namespace: loja
spec:
  ingressClassName: traefik       # qual controller atende
  tls:
    - hosts: [loja.exemplo.com]
      secretName: loja-tls
  rules:
    - host: loja.exemplo.com
      http:
        paths:
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: api
                port:
                  number: 80
          - path: /
            pathType: Prefix
            backend:
              service:
                name: site
                port:
                  number: 80
```

`/api` vai para a API, e o resto para o site. Vence sempre o caminho mais longo.

## Os limites

- Só entende HTTP e HTTPS.
- Dividir tráfego, reescrever caminho, limitar taxa: cada controller faz do seu jeito, em **annotations** que não servem em outro.
- Quem cuida da infraestrutura e quem cuida da aplicação mexem no mesmo objeto.

> [!atencao] O Ingress NGINX foi aposentado
>
> O `ingress-nginx`, o controller mais usado do mundo, deixou de receber correções em **março de 2026**, inclusive as de segurança. Se você usa, veja [como migrar](/conceitos/migrar-do-ingress-nginx).

> [!dominio]
>
> O **Ingress**, a API, continua no Kubernetes. O **Ingress NGINX**, um programa, acabou. São duas coisas com nomes parecidos.
