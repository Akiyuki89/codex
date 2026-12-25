> [!analogia] Os ovos e as cestas
>
> Três cópias na mesma máquina são três ovos na mesma cesta. O `maxSkew: 1` diz: nenhuma cesta pode ter **dois ovos a mais** que a outra.

```animacao
ovos-e-cestas
```

```yaml
topologySpreadConstraints:
  - maxSkew: 1
    topologyKey: topology.kubernetes.io/zone
    whenUnsatisfiable: ScheduleAnyway
    labelSelector:
      matchLabels:
        app: api
  - maxSkew: 1
    topologyKey: kubernetes.io/hostname
    whenUnsatisfiable: ScheduleAnyway
    labelSelector:
      matchLabels:
        app: api
```

## Tentar ou exigir?

| | ScheduleAnyway | DoNotSchedule |
| --- | --- | --- |
| **Se não der** | Sobe onde couber | Fica em Pending |
| **Use para** | APIs | Bancos e filas com réplicas |

> [!sim] A contagem que importa
>
> Com 3 zonas, tenha **ao menos 3 réplicas**. E garanta que as outras duas aguentam o tráfego se uma zona cair.

> [!atencao] No rolling update, a conta mistura as versões
>
> Acrescente `matchLabelKeys: [pod-template-hash]`, e cada versão é espalhada sozinha.
