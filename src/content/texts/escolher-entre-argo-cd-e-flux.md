> [!definicao]
>
> **Argo CD** e **Flux** são as duas ferramentas de GitOps mais usadas no Kubernetes. As duas leem o Git e mantêm o cluster igual a ele. Mudam as peças, a tela e o jeito de organizar times.

> [!analogia] Carro automático ou manual
>
> Os dois levam você à mesma praia. O automático tem painel cheio, e qualquer pessoa da família dirige. O manual tem menos peças, gasta menos e responde do jeito que você manda. Ninguém escolhe pela estrada. Escolhe-se por **quem vai dirigir**.

```animacao
carro-automatico-ou-manual-argocd
```

O primeiro contato com os arquivos de cada um está em [Argo CD e Flux](/conceitos/argo-cd-e-flux). Aqui, a decisão.

## Onde eles diferem de verdade

| | Argo CD | Flux |
| --- | --- | --- |
| Tela | vem junto, completa | não tem própria; há várias da comunidade |
| Forma | um sistema com tela, API e usuários | um conjunto de controladores |
| Usuários e permissões | os dele, com projetos e SSO | os do próprio Kubernetes |
| Muitos clusters | um painel central, ou um em cada | em geral um em cada, com o Git no centro |
| Helm | monta o chart e aplica o resultado | faz uma *release* de verdade |
| `helm list` mostra? | não | sim |
| Segredos com SOPS | precisa de *plugin* | abre sozinho |
| Imagem nova no Git | Image Updater, à parte | controladores do próprio projeto |
| Entrega progressiva | Argo Rollouts | Flagger |
| Gerar muitas aplicações | ApplicationSet | pastas e Kustomize |

A diferença do Helm pesa mais do que parece. Se o seu chart usa `lookup` ou depende dos ganchos exatos do Helm, o Flux se comporta como o `helm` da sua máquina. O Argo CD traduz, e algumas coisas mudam. Veja [Helm no Argo CD](/conceitos/helm-no-argo-cd).

## Perguntas que decidem

```ramos
Comece por aqui
Quem vai olhar? -> desenvolvedores de vários times: Argo CD
Quem vai olhar? -> só a equipe de plataforma: os dois servem
Onde ele vai rodar? -> máquinas pequenas ou na borda: Flux
Como são os segredos? -> já em SOPS: Flux
Como é o acesso? -> SSO e papéis por time, numa tela: Argo CD
```

Empatou? Escolha o que alguém do time **já conhece**. A ferramenta que se sabe consertar às três da manhã é a melhor.

## O que não deveria decidir

- **“Um é mais GitOps que o outro.”** Os dois seguem os mesmos quatro princípios.
- **Número de estrelas no GitHub.** Os dois têm comunidade e ritmo de versões.
- **Medo de ficar preso.** O que dá trabalho são as pastas e os manifestos, e eles servem para os dois.

## Trocar um pelo outro

**Uma troca sem queda**

```fluxo
Desligue a poda na ferramenta antiga
Pause a ferramenta antiga para aquela aplicação
Crie a aplicação na nova, com o sync manual
Olhe a diferença: deve ser quase nenhuma
Sincronize e só então ligue o automático
Remova o registro na antiga, sem apagar os recursos
```

O último passo é o perigoso. No Argo CD, apagar a Application com o *finalizer* apaga tudo o que ela criou. Use `argocd app delete NOME --cascade=false`.

> [!sim] Teste os dois com uma aplicação real
>
> Uma semana em cada um, com o seu Helm, os seus segredos e o seu time. Vale mais do que qualquer tabela, inclusive esta.

> [!nao] Os dois cuidando da mesma aplicação
>
> Cada um vê a mudança do outro como erro e desfaz. Em clusters grandes há quem use Flux para a base e Argo CD para as aplicações. Funciona com uma condição: **cada recurso tem um dono só**.

> [!atencao] Talvez nenhum dos dois
>
> Um projeto, um cluster, duas pessoas? Um pipeline com `kubectl apply` e um botão de voltar já é entrega contínua. GitOps começa a render quando há mais de um ambiente, mais de um time, ou quando ninguém sabe dizer o que está no ar.
