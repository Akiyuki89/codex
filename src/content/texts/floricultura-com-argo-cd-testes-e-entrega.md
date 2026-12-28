> [!definicao]
>
> Testar uma esteira é conferir se ela **diz não**. Publicar uma versão boa prova pouco. O que importa é ela segurar a versão ruim, o atalho e o remendo.

> [!analogia] A cabine de treino
>
> O piloto aprende a pousar com um motor parado numa **cabine que não sai do chão**. O instrutor apaga o motor de propósito, dez vezes. No dia em que acontece de verdade, a mão já sabe o caminho.

```animacao
cabine-de-treino-argocd
```

## Três camadas

| Camada | O que pega | Quanto demora |
| --- | --- | --- |
| `conferir.sh`, no seu terminal | Campo com nome errado, imagem sem digest, ficha sem commit | 2 s |
| Prova em homologação e fiscal em produção | Versão que não atende, que erra ou que é lenta | De 20 s a 2 min |
| `testes/acidentes.sh`, no laboratório | Trava que não trava, conserto que não conserta | Uns 4 min |

## Antes do push

```bash
cd laboratorio/trabalho
./conferir.sh
```

```text
tudo certo para enviar
```

E de propósito errado, com `replicas` escrito `replica` na base:

```text
stdin - Rollout vitrine is invalid: problem validating schema. Check JSON formatting:
jsonschema validation failed with '…/argoproj.io/rollout_v1alpha1.json#'
- at '/spec': additional properties 'replica' not allowed
```

Sem o conferidor, este erro só apareceria no cluster, e longe de quem digitou.

## Uma mudança de ponta a ponta

```bash
antiga=c65807f0db417acb213e4e982c1be730f93a58f34a06ff5115c81b0fc0fa8ddf
nova=74e709ee61beea900601e7ac55e3c5fc3e864ba11b853c4264aa4cbb6087429e
sed -i "s/$antiga # 7.0.0/$nova # 7.1.0/" loja/base/kustomization.yaml
./conferir.sh && git commit -am "Vitrine 7.1.0" && git push
./promover.sh homologacao
./promover.sh producao
```

Com 60 visitas por segundo entrando na loja de produção, o relógio contado desde o `push` foi este:

| Segundos | O que aconteceu |
| --- | --- |
| 6 | Teste no ar, com carimbo |
| 20 | Homologação ensaiada e carimbada, com a prova de vinte visitas |
| 21 | Ficha de produção muda. Segundos depois, uma cópia em cinco recebe a versão nova |
| 126 | O fiscal aprovou todos os degraus, e produção tem carimbo |

Foram 12.601 visitas, **nenhuma com erro** e nenhuma lenta. No meio do caminho, a loja estava assim:

```bash
kubectl argo rollouts get rollout vitrine -n floricultura-producao
```

```text
Status:          ॥ Paused
Message:         CanaryPauseStep
Strategy:        Canary
  Step:          1/4
  SetWeight:     20
  ActualWeight:  20
├──# revision:2
│  ├──⧉ vitrine-dc9c546dd            ReplicaSet   ✔ Healthy  21s  canary
│  │  └──□ vitrine-dc9c546dd-jjm5j   Pod          ✔ Running  21s  ready:1/1
│  └──α vitrine-dc9c546dd-2          AnalysisRun  ◌ Running  20s  ✔ 2
└──# revision:1
   └──⧉ vitrine-85f45789bb           ReplicaSet   ✔ Healthy  85s  stable
```

O `✔ 2` ao lado de `AnalysisRun` são as duas primeiras medidas do fiscal, uma de cada pergunta.

## Antes de valer dinheiro

- [ ] O servidor Git fica **fora** do cluster e tem cópia de segurança.
- [ ] O `main` é protegido, e a ficha de produção pede a revisão de outra pessoa.
- [ ] A conta que carimba **só** carimba. Quem promove usa outra.
- [ ] O login do Argo CD é o da empresa, e o usuário `admin` está desligado.
- [ ] Os segredos chegam por um cofre, e não por um comando à mão.
- [ ] Os degraus do canário duram minutos, com visitas suficientes para a conta fazer sentido.
- [ ] Existe um alarme para “fora de sincronia há mais de dez minutos”.
- [ ] As versões das ferramentas estão presas, e a atualização delas também passa por promoção.
- [ ] Alguém já refez o cluster do zero, com o relógio ligado.

## O que ficou de fora

- **Produção em outro cluster.** É o próximo passo natural, e está em [vários clusters](/conceitos/varios-clusters-no-argo-cd).
- **Dividir o tráfego por visita**, com um Gateway.
- **Migração de banco** no meio do canário. Duas versões convivem por minutos, e o banco precisa aceitar as duas.
- **Alta disponibilidade** do próprio Argo CD, que pede mais de uma máquina.

> [!sim] Para ir além
>
> 1. Dê à produção o seu próprio cluster e acrescente o endereço na ficha. 2. Troque o `git push` do roteiro por um **pedido de revisão** aberto sozinho. 3. Faça o fiscal comparar a versão nova com a **antiga no mesmo minuto**, em vez de usar um número fixo.

> [!nao] Testar só o caminho feliz
>
> A primeira promoção funciona, todos aplaudem e o projeto é dado como pronto. O fiscal nunca reprovou ninguém. No primeiro erro real descobre-se que o endereço do Prometheus estava errado, e que ele **não julgava nada**. Reprove uma versão de propósito antes de confiar.

> [!atencao] Quando isto é demais
>
> Uma loja, um ambiente e uma pessoa não precisam de três carimbos. Um `kubectl apply` na esteira resolve. O desenho começa a se pagar quando há **mais de uma pessoa publicando**, ou quando uma versão ruim custa dinheiro por minuto.
