> [!analogia] Onde guardar as coisas
>
> O **container** é a mesa de trabalho: limpam toda noite. O **emptyDir** é o armário do quarto de hotel: seu até o checkout. O **PVC** é o depósito alugado: continua lá depois que você vai embora.

```animacao
mesa-armario-deposito
```

## Quanto tempo dura

| Volume | Sobrevive ao container | Sobrevive ao pod |
| --- | --- | --- |
| Disco do container | Não | Não |
| `emptyDir` | Sim | Não |
| `persistentVolumeClaim` | Sim | Sim |

## Os mais usados

```yaml
containers:
  - name: api
    image: ghcr.io/loja/api:1.4.0
    volumeMounts:
      - name: tmp
        mountPath: /tmp
      - name: uploads
        mountPath: /app/uploads
volumes:
  - name: tmp
    emptyDir:
      sizeLimit: 500Mi           # passou disso, o pod é expulso
  - name: uploads
    persistentVolumeClaim:
      claimName: uploads
```

- **configMap** e **secret:** arquivos de configuração.
- **projected:** junta vários em uma pasta só.
- **image:** monta o conteúdo de uma imagem, somente leitura. Bom para modelos de IA e arquivos grandes.
- **emptyDir com `medium: Memory`:** fica na RAM, e **conta** no limite de memória.

> [!nao] `hostPath`
>
> Monta uma pasta da máquina dentro do pod. O arquivo fica preso àquela máquina, e um pod invadido passa a mexer no node. Só agentes de sistema têm motivo para usar.

> [!atencao] Montar por cima esconde
>
> Se a imagem tem arquivos em `/app/config` e você monta um volume ali, eles somem de vista.
