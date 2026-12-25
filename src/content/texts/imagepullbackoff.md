```bash
kubectl describe pod POD | grep -A3 Failed
```

| Mensagem | Causa | Saída |
| --- | --- | --- |
| `not found`, `manifest unknown` | Nome ou tag errados | Confira no registry |
| `unauthorized`, `denied` | Falta login | `imagePullSecrets`, ou permissão da máquina |
| `toomanyrequests` | Limite do Docker Hub | Entrar com conta, ou usar um espelho |
| `i/o timeout`, `no such host` | Rede ou DNS da máquina | NAT, proxy, endpoint privado |
| `no match for platform` | A imagem não tem esse processador | Imagem multi-arch |
| `x509` | Certificado do registry | Autoridade confiável na máquina |

> [!analogia]
>
> O entregador não voltou com o pacote: o endereço não existe, a portaria não deixou entrar, ou a **estrada está fechada**. O bilhete dele diz qual.

## Registry privado

```bash
kubectl create secret docker-registry ghcr -n loja \
  --docker-server=ghcr.io --docker-username=loja \
  --docker-password="$(cat token.txt)"

kubectl patch serviceaccount default -n loja \
  -p '{"imagePullSecrets":[{"name":"ghcr"}]}'
```

O segundo comando vale para todos os pods **novos** que usam essa service account.

> [!atencao] Funciona em um namespace e não no outro
>
> Secret não atravessa namespace. Crie um em cada, ou sincronize com o [External Secrets](/conceitos/secrets-externos).

> [!dominio]
>
> Quem baixa é a **máquina**, e não o seu computador. "Aqui funciona" prova que a imagem existe, e nada sobre a rede do cluster.
