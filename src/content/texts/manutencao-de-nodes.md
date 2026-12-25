> [!analogia] A troca do piso
>
> Você põe a corrente na porta (**cordon**), pede que as pessoas passem para o outro salão (**drain**), troca o piso e tira a corrente (**uncordon**). Não se quebra o chão com gente em cima.

```animacao
troca-do-piso
```

```bash
kubectl cordon NODE
kubectl drain NODE --ignore-daemonsets --delete-emptydir-data --timeout=10m
# faça o serviço
kubectl uncordon NODE
```

- `--ignore-daemonsets`: os agentes ficam, porque voltariam na hora.
- `--delete-emptydir-data`: você confirma que o conteúdo do `emptyDir` pode sumir.

## Não termina?

```text
Cannot evict pod as it would violate the pod's disruption budget.
```

1. Veja qual PDB: `kubectl get pdb -A`. Procure `ALLOWED DISRUPTIONS` igual a 0.
2. É uma réplica só, com `minAvailable: 1`? Nunca vai permitir. Suba mais uma.
3. As outras réplicas estão prontas?

> [!nao] `--force` e `--disable-eviction` por pressa
>
> O primeiro apaga pods que não têm quem os recrie. O segundo ignora o PDB, que existe exatamente para este momento.

> [!dominio]
>
> Se esvaziar **uma** máquina dá medo, a aplicação ainda não está pronta para produção. Faça isso de propósito, em um dia calmo.
