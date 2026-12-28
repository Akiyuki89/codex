> [!definicao]
>
> Dentro do Kubernetes, você não cria um [volume](/conceitos/volumes-da-digitalocean) à mão. Você escreve um **pedido** (*PersistentVolumeClaim*, ou PVC): “quero 10 GiB”. O cluster cria o disco na DigitalOcean e o entrega ao contêiner.

> [!analogia] O vale-armário da academia
>
> Você preenche um **vale**: “um armário médio”. A recepção escolhe um livre e dá a chave. Se você trocar de aula, a chave abre o mesmo armário. Mas leia o verso do vale: na regra comum, **rasgar o vale esvazia o armário**.

```animacao
vale-armario-digitalocean
```

## Um disco para um contêiner

```yaml dados.yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: dados
spec:
  accessModes:
    - ReadWriteOnce
  storageClassName: do-block-storage-retain
  resources:
    requests:
      storage: 10Gi
```

No contêiner, o pedido vira uma pasta:

```yaml trecho do Deployment
spec:
  containers:
    - name: painel
      image: registry.digitalocean.com/quiosque/painel:1.0.0
      volumeMounts:
        - name: dados
          mountPath: /dados
  volumes:
    - name: dados
      persistentVolumeClaim:
        claimName: dados
```

## As classes

| Classe | É | Ao apagar o pedido |
| --- | --- | --- |
| `do-block-storage` | Disco, de um nó por vez (o padrão) | O volume é **apagado** |
| `do-block-storage-retain` | O mesmo disco | O volume fica |
| `do-nfs-standard` | Pasta para vários nós | A pasta é **apagada** |
| `do-nfs-standard-retain` | A mesma pasta | A pasta fica |

Para ver as do seu cluster: `kubectl get storageclass`.

## Uma pasta para vários contêineres

`ReadWriteOnce` quer dizer um nó por vez. Para vários lendo e escrevendo juntos, é `ReadWriteMany`, com o [Network File Storage](/conceitos/network-file-storage). O complemento vem desligado:

```bash
doctl kubernetes cluster update quiosque --enable-nfs-csi-plugin=true
```

```yaml arquivos.yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: arquivos
spec:
  accessModes:
    - ReadWriteMany
  storageClassName: do-nfs-standard-retain
  resources:
    requests:
      storage: 50Gi
```

Só funciona em regiões que têm o serviço, e `nyc3` não é uma delas (27/12/2026). O mínimo é 50 GiB.

## Crescer

```bash
kubectl patch pvc dados -p '{"spec":{"resources":{"requests":{"storage":"20Gi"}}}}'
```

Só aumenta. Pode levar alguns minutos, e às vezes é preciso reiniciar o contêiner.

## Banco dentro ou fora?

| | No cluster | [Gerenciado](/conceitos/bancos-gerenciados-da-digitalocean) |
| --- | --- | --- |
| Backup | Você monta e testa | Automático na maioria dos motores |
| Atualização | Você | Janela marcada |
| Custo | Só o disco e a memória | O preço do serviço |
| Bom para | Testes, cache, quem tem equipe para isso | Dado que não pode sumir |

> [!sim] Snapshot antes de mexer
>
> O DOKS aceita `VolumeSnapshot`, que vira um [snapshot](/conceitos/snapshots-na-digitalocean) do volume. Tire um antes de atualizar um programa com dados.

> [!nao] Três réplicas, um disco
>
> Um Deployment com três cópias e um PVC `ReadWriteOnce` deixa duas esperando quando caem em outro nó. Use StatefulSet, que dá um disco a cada cópia, ou NFS.

> [!atencao] Volume criado no painel não serve
>
> O cluster só usa volumes que ele mesmo criou pelo pedido. E o limite é de 15 volumes por nó: muitos discos pequenos esgotam antes da memória.
