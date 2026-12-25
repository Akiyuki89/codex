> [!analogia] O voo lotado
>
> **Guaranteed** pagou o assento marcado. **Burstable** tem passagem, com um pouco de bagagem a mais. **BestEffort** está na lista de espera: se faltar lugar, é o primeiro a descer.

| Classe | Como conseguir | Quando falta memória |
| --- | --- | --- |
| **Guaranteed** | `requests` = `limits`, em CPU **e** memória, em todos os containers | Sai por último |
| **Burstable** | Declarou alguma coisa | Sai se passou da própria reserva |
| **BestEffort** | Não declarou nada | Sai primeiro |

```bash
kubectl get pod POD -o jsonpath='{.status.qosClass}'
```

## Qual usar

- **Banco, fila e o que é crítico:** Guaranteed.
- **APIs e workers:** Burstable, com memória igual nos dois lados.
- **BestEffort:** só para teste. Em produção, um `LimitRange` evita que apareça por esquecimento.

> [!atencao] Não é um escudo
>
> Um pod Guaranteed que passa do **próprio** limite morre do mesmo jeito. A classe só decide a ordem quando a **máquina** está sem memória.
