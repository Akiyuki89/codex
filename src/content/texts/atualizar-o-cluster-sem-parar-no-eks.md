> [!definicao]
>
> O Kubernetes ganha uma versão a cada quatro meses, mais ou menos. No EKS, cada uma tem **14 meses** de suporte padrão e mais 12 de suporte **estendido**, com taxa extra. Atualizar não é opcional. A boa notícia é que dá para fazer com a loja aberta, desde que as aplicações aceitem trocar de máquina.

> [!analogia] A reforma do hotel por andar
>
> O hotel não fecha para reformar. Primeiro troca a **central**, com a recepção de sempre atendendo. Depois esvazia **um andar por vez**: os hóspedes mudam para quartos prontos, o andar é reformado e reaberto. A obra trava se um hóspede se recusa a sair. Por isso se avisa antes, e se garante que há quarto vago.

```animacao
reforma-do-hotel-aws
```

## O relógio e a conta

```text Um cluster por mês, com a versão em dia
EKS, cluster  730 horas  US$     73,00
--------------------------------------
Total do mês             US$     73,00
```

```text O mesmo cluster, com a versão vencida
EKS, cluster                         730 horas  US$     73,00
EKS, adicional do suporte estendido  730 horas  US$    365,00
-------------------------------------------------------------
Total do mês                                    US$    438,00
```

Preços de 1º de janeiro de 2027. No fim do suporte estendido, a AWS **atualiza sozinha**, no dia dela. As datas conferidas nesse dia:

| Versão | Fim do suporte padrão |
| --- | --- |
| 1.37 | 1º de dezembro de 2027 |
| 1.36 | 2 de agosto de 2027 |
| 1.35 | 27 de março de 2027 |
| 1.34 | Terminou em 2 de dezembro de 2026 |

Um cluster criado pela CLI ou por código nasce com o suporte estendido **aceito**. Para não pagar por esquecimento, mude a política para `STANDARD`. Nesse caso, a atualização automática chega já no fim do suporte padrão:

```bash
aws eks update-cluster-config --name quitanda --upgrade-policy supportType=STANDARD
```

## A ordem

**De 1.36 para 1.37**

```fluxo
Conferir | insights, APIs que somem, add-ons, IPs livres
Plano de controle | uns minutos. A API continua respondendo
Add-ons | VPC CNI, CoreDNS, kube-proxy, driver de disco
Nós | um por vez: entra um novo, o velho é esvaziado
kubectl e ferramentas | uma versão de distância, no máximo
```

Não se pula versão: de 1.34 para 1.37 são três rodadas. Os nós podem ficar até três versões atrás do plano de controle, e **nunca** à frente. Os fundamentos estão em [upgrades do Kubernetes](/conceitos/upgrades-do-kubernetes).

## Antes: quem usa API que vai sumir

O Kubernetes aposenta formatos antigos de arquivo. Um YAML parado no tempo para de ser aceito, e a próxima publicação falha. O EKS vigia os pedidos dos últimos 30 dias:

```bash
aws eks list-insights --cluster-name quitanda --filter categories=UPGRADE_READINESS
aws eks describe-insight --cluster-name quitanda --id ID_DO_AVISO
```

A lista se renova uma vez por dia. Ela vê o que foi **chamado**, e não o que está guardado no repositório. Para isso, um exame dos arquivos:

```py velhos.py
import pathlib, re
SUMIU = {                                   # formato antigo: (sumiu na versão, usar)
    ("policy/v1beta1", "PodDisruptionBudget"): ("1.25", "policy/v1"),
    ("autoscaling/v2beta2", "HorizontalPodAutoscaler"): ("1.26", "autoscaling/v2"),
    ("batch/v1beta1", "CronJob"): ("1.25", "batch/v1"),
    ("networking.k8s.io/v1beta1", "Ingress"): ("1.22", "networking.k8s.io/v1"),
}
for arquivo in sorted(pathlib.Path("k8s").glob("*.yaml")):
    for parte in arquivo.read_text().split("\n---"):
        api = re.search(r"^apiVersion: *(\S+)", parte, re.M)
        tipo = re.search(r"^kind: *(\S+)", parte, re.M)
        achado = api and tipo and SUMIU.get((api[1], tipo[1]))
        if achado:
            print(f"{arquivo.name}: {tipo[1]} {api[1]} sumiu na {achado[0]}. Use {achado[1]}")
```

O resultado:

```text saída
hpa.yaml: HorizontalPodAutoscaler autoscaling/v2beta2 sumiu na 1.26. Use autoscaling/v2
pdb.yaml: PodDisruptionBudget policy/v1beta1 sumiu na 1.25. Use policy/v1
```

A lista de verdade é maior e muda. As ferramentas `pluto` e `kubent` a mantêm em dia.

Confira também os **IPs**: a AWS usa até cinco endereços livres das sub-redes do cluster na troca do plano de controle.

## Os comandos

```bash
aws eks update-cluster-version --name quitanda --kubernetes-version 1.37
aws eks wait cluster-active --name quitanda

aws eks describe-addon-versions --addon-name vpc-cni --kubernetes-version 1.37 \
  --query 'addons[0].addonVersions[?compatibilities[0].defaultVersion].addonVersion'
aws eks update-addon --cluster-name quitanda --addon-name vpc-cni \
  --addon-version VERSAO --resolve-conflicts PRESERVE

aws eks update-nodegroup-version --cluster-name quitanda --nodegroup-name loja
```

Esta parte segue a documentação, sem cluster real. No [Auto Mode](/conceitos/node-groups-fargate-e-auto-mode), só o primeiro comando é seu: nós e peças de rede e disco acompanham.

## O hóspede que não sai

Para esvaziar um nó, o EKS pede licença a cada pod. Um [PodDisruptionBudget](/conceitos/poddisruptionbudget) diz quantas cópias precisam ficar de pé. Uma regra apertada demais nega sempre:

```py licenca.py
def podem_sair(prontos, minimo):
    return max(0, prontos - minimo)

for nome, prontos, minimo in [("api", 3, 2), ("painel", 1, 1), ("fila", 3, 3)]:
    n = podem_sair(prontos, minimo)
    print(f"{nome:<7} {prontos} de pé, mínimo {minimo}: " + (f"{n} por vez" if n else "trava o nó"))
```

O resultado:

```text saída
api     3 de pé, mínimo 2: 1 por vez
painel  1 de pé, mínimo 1: trava o nó
fila    3 de pé, mínimo 3: trava o nó
```

O erro no evento é `Cannot evict pod as it would violate the pod's disruption budget`. Depois de **15 minutos** de espera, a atualização do grupo para com `PodEvictionFailure`. Uma cópia só com mínimo 1 não tem saída: suba para duas, ou use `maxUnavailable: 1`.

```bash
kubectl get pdb -A
```

A coluna `ALLOWED DISRUPTIONS` com zero, antes de começar, é quem vai travar. A opção de forçar existe e ignora a regra, derrubando o serviço que ela protegia.

Os pods também precisam **sair com educação**: teste de prontidão, tempo de encerramento e cópias em zonas diferentes, com `topologySpreadConstraints`.

## Voltar

| | Volta? |
| --- | --- |
| Plano de controle, até 7 dias depois | Sim, uma versão, com `update-cluster-version` para a anterior |
| Nós do Auto Mode | Sim, antes do plano de controle, e sozinhos |
| Node groups | Você volta **primeiro**, com `update-nodegroup-version` |
| Add-ons | Você volta à parte |
| Objetos e dados do cluster | Não mudam. O que foi gravado, fica |

Antes de aceitar, o EKS confere se a volta é segura, nos avisos `ROLLBACK_READINESS`. Um cluster que nasceu na versão atual não tem para onde voltar. Passados os sete dias, só resta ir em frente.

## Dois clusters

Quem não pode arriscar cria **outro** cluster na versão nova, publica tudo nele com [GitOps](/conceitos/gitops-no-eks-com-argo-cd) e muda o tráfego aos poucos no [Route 53](/conceitos/amazon-route-53). A volta é imediata. Em troca, paga-se em dobro por alguns dias, e quem guarda dados em volumes precisa levá-los.

```ramos
Qual caminho?
Aplicações com cópias, e boa margem -> No lugar, um nó por vez
Várias versões de atraso -> Dois clusters costuma ser mais rápido
Muitos dados em volumes -> No lugar
Auditoria exige volta garantida -> Dois clusters
```

> [!nao] Ensaie no de teste
>
> Mantenha o cluster de teste uma ou duas semanas à frente. Ele só ensina se tiver os mesmos add-ons e as mesmas regras de interrupção da produção.

> [!atencao] Ponha na agenda
>
> Três atualizações por ano, com data e dono, são tarefas de uma tarde. Três anos de atraso são um projeto. O preço do suporte estendido é o lembrete mais caro que existe.
