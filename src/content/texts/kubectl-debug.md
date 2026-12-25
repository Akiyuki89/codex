> [!analogia] A maleta do técnico
>
> Você não deixa a caixa de ferramentas dentro da geladeira. O técnico **traz** e, quando sai, leva embora.

```animacao
maleta-do-tecnico
```

## Ao lado do container

```bash
kubectl debug -it POD --image=nicolaka/netshoot --target=api
```

Com `--target`, você vê os processos do outro. Os arquivos dele ficam em `/proc/1/root/`. A rede já é a mesma:

```bash
ss -tlnp                         # quem escuta
curl -v localhost:3000/health
dig api.loja.svc.cluster.local
```

## Em uma cópia

```bash
kubectl debug POD -it --copy-to=api-teste --container=api -- sh
kubectl delete pod api-teste
```

Bom para o que cai logo ao ligar.

## Na máquina

```bash
kubectl debug node/NODE -it --image=busybox:1.37 --profile=sysadmin
chroot /host
```

> [!atencao] Ele não sai da lista
>
> O container efêmero termina quando você sai, mas continua registrado no pod até ele ser recriado. Em produção, prefira a **cópia**.

> [!nao] `debug` liberado para todos
>
> Terminal na máquina é o poder máximo no cluster. No RBAC, separe `pods/ephemeralcontainers`, `pods/exec` e a criação de pods.
