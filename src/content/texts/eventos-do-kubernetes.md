> [!analogia]
>
> O log é o que o **paciente** diz. O evento é a anotação da **enfermagem**: "tentou levantar às 3h, não conseguiu".

```bash
kubectl events --for pod/POD
kubectl events -A --types=Warning
kubectl get events -A --sort-by=.lastTimestamp | tail -20
```

## Traduzindo

| Evento | Quer dizer | Veja |
| --- | --- | --- |
| **FailedScheduling** | Nenhuma máquina serve | [Pending](/conceitos/pod-pending) |
| **Failed** com `ErrImagePull` | Não baixou a imagem | [ImagePullBackOff](/conceitos/imagepullbackoff) |
| **BackOff** | Está caindo e esperando | [CrashLoopBackOff](/conceitos/crashloopbackoff) |
| **Unhealthy** | A probe falhou | [Probes](/conceitos/configurar-probes) |
| **FailedMount** | Volume, ConfigMap ou Secret | O nome e o namespace |
| **Evicted** | Expulso: faltou recurso na máquina | [Despejo](/conceitos/oomkilled-e-evicted) |
| **FailedCreate** | O ReplicaSet não conseguiu criar | Cota ou política |

> [!atencao] Sumiu? Já passou uma hora
>
> O problema das três da manhã não tem mais evento às nove. Um exportador manda tudo para o sistema de logs.

> [!dominio]
>
> Antes de teorizar, `describe`. Metade dos chamados termina na **última linha**.
