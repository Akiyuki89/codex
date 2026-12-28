> [!definicao]
>
> O **`selfHeal`** (autocorreção) faz o Argo CD **reaplicar o Git** quando alguém muda um recurso direto no cluster. A mudança feita por fora se chama **deriva** (*drift*).

> [!analogia] O joão-bobo
>
> Aquele boneco com peso na base. Você empurra, ele deita e **levanta sozinho**. Não adianta empurrar mais forte: o peso continua no mesmo lugar. Quer que ele fique em pé em outro ponto? Carregue a **base**. No Argo CD, a base é o Git.

```animacao
joao-bobo-argocd
```

## Sem self-heal

Com `automated` ligado e `selfHeal` desligado, alguém roda:

```bash
kubectl scale deploy/vitrine -n loja --replicas=5
```

```text
Sync Policy:        Automated
Sync Status:        OutOfSync from main (1d298c1)

NAME      READY   UP-TO-DATE   AVAILABLE   AGE
vitrine   5/5     5            5           38s
```

Ele **viu** e não fez nada. Isso surpreende muita gente: o automático reage a **commits**, e não a mexidas.

## Com self-heal

```bash
argocd app set vitrine --self-heal
kubectl scale deploy/vitrine -n loja --replicas=5
kubectl get deploy vitrine -n loja --watch
```

```text
vitrine   2/5   5     2     49s
vitrine   2/2   2     2     50s
```

Um segundo depois, de volta a duas. Apagar o Deployment inteiro dá no mesmo:

```bash
kubectl delete deploy vitrine -n loja
```

```text
vitrine   0/2   2     0     1s
vitrine   2/2   2     2     2s
```

O comando `argocd app set` serve para o teste. Para valer, escreva `selfHeal: true` no arquivo da `Application`.

## O que ele não vigia

Ele compara os campos que **estão no Git**. Ficam de fora:

- **Um campo que o Git não menciona.** Pôs um rótulo a mais? Ele deixa.
- **Um recurso que ele não criou.** Um Deployment avulso no mesmo namespace é invisível para ele.

## A briga: quando outro robô também manda

O [HPA](/conceitos/hpa) ajusta o número de réplicas conforme o movimento. Se o Git diz `replicas: 2` e o HPA quer no mínimo 3, veja o que acontece em um minuto:

```text
Scaled up replica set busca-69b598cf6d from 0 to 2
Scaled up replica set busca-69b598cf6d from 2 to 3      (5 vezes)
Scaled down replica set busca-69b598cf6d from 3 to 2    (4 vezes)
```

São dois robôs educados desfazendo o trabalho um do outro, derrubando Pods no processo. A cura é **tirar `replicas` do Git**: o HPA passa a ser o dono do campo. Se o campo precisar continuar lá, veja [como ignorar uma diferença](/conceitos/diff-e-ignore-differences).

## E na emergência?

São 3 da manhã, e você **precisa** mudar algo na mão. Combine antes com o time:

**Quebrar o vidro, com ordem**

```fluxo
Pause: argocd app set vitrine --sync-policy none
Corrija com kubectl
Escreva a mesma correção no Git
Confira que o diff ficou vazio
Religue o automático
```

Se a `Application` também estiver no Git, a pausa será desfeita por quem cuida dela. Pause primeiro a aplicação **de cima**.

> [!sim] Ligue em produção também
>
> É onde ele mais vale: garante que o que foi revisado é o que está rodando.

> [!nao] Usar o self-heal como tranca
>
> Ele desfaz, mas não impede. Por alguns segundos, a mudança valeu. Quem não deve mexer precisa ficar sem [permissão no cluster](/conceitos/rbac-no-kubernetes).

> [!atencao] Ele também cansa
>
> Se a mudança volta de novo e de novo, ele espera cada vez mais entre as tentativas: 2 segundos, depois o triplo, até 5 minutos. Se o conserto “demora” de repente, desconfie de um segundo robô mexendo no mesmo campo.
