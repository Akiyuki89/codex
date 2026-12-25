> [!analogia] A placa na porta
>
> **Taint** é a placa "só pessoal autorizado". **Toleration** é o crachá. O crachá deixa você entrar, mas não obriga a ficar lá o dia todo.

```animacao
placa-e-cracha
```

```bash
kubectl taint nodes NODE dedicado=gpu:NoSchedule
kubectl taint nodes NODE dedicado=gpu:NoSchedule-     # o traço no fim remove
```

```yaml
tolerations:
  - key: dedicado
    operator: Equal
    value: gpu
    effect: NoSchedule
nodeSelector:
  dedicado: gpu          # sem isto, o pod pode ir para qualquer outra
```

## Os efeitos

| Efeito | Faz |
| --- | --- |
| **NoSchedule** | Ninguém novo entra |
| **PreferNoSchedule** | Evita, se der |
| **NoExecute** | Ninguém entra, e **quem está sai** |

## O Kubernetes também usa

- O **control plane** vem com um taint. Por isso os seus pods não caem lá.
- Máquina que parou de responder ganha `not-ready` ou `unreachable`, com `NoExecute`. Os pods toleram isso por **5 minutos** e só então são recriados em outro lugar.

Para reagir mais rápido:

```yaml
tolerations:
  - key: node.kubernetes.io/unreachable
    operator: Exists
    effect: NoExecute
    tolerationSeconds: 60
```

> [!atencao] Dedicar exige os dois lados
>
> Só o taint: os outros não entram, mas o seu pod pode ir para fora. Só o seletor: o seu entra, e os outros também. **Taint e seletor juntos.**
