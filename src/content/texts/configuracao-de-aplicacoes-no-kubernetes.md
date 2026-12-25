## command e args

| No Dockerfile | No Kubernetes |
| --- | --- |
| `ENTRYPOINT` | `command` |
| `CMD` | `args` |

```yaml
containers:
  - name: worker
    image: ghcr.io/loja/api:1.4.0     # a mesma imagem da API
    command: ["node"]
    args: ["dist/worker.js", "--fila=pedidos"]
```

> [!atencao] Nomes trocados
>
> O `command` daqui **não** é o `CMD` do Docker. Escreveu só `command`? O `CMD` da imagem é ignorado também.

## Quem sou eu?

> [!analogia] O crachá
>
> O pod nasce sem saber o próprio nome. A **Downward API** entrega o crachá.

```yaml
env:
  - name: POD_NAME
    valueFrom:
      fieldRef:
        fieldPath: metadata.name
  - name: NODE_NAME
    valueFrom:
      fieldRef:
        fieldPath: spec.nodeName
  - name: MEMORIA_MB
    valueFrom:
      resourceFieldRef:
        resource: limits.memory
        divisor: 1Mi
```

Serve para pôr o nome do pod no log, ou ajustar o tamanho do cache ao limite de memória.

## Falhe cedo

```ts
const Env = z.object({ DATABASE_URL: z.url(), PORT: z.coerce.number() });
const env = Env.parse(process.env);   // faltou algo? para aqui, com o nome do campo
```

Com isso, a versão mal configurada nunca fica pronta, e o rolling update **para** antes de atingir alguém.

> [!nao] Um `if (ambiente === "producao")` por todo lado
>
> Quem muda é a configuração, e não o código. Senão, o que você testou não é o que foi ao ar.
