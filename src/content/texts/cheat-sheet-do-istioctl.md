> [!definicao]
>
> Os comandos do **istioctl** por pergunta. Todos existem na versão **1.32.2**, de dezembro de 2026. Troque `deploy/site` pelo seu.

## Está tudo bem?

```bash
istioctl version                       # a minha, a do istiod e a dos proxies
istioctl analyze                       # erros nas regras deste namespace
istioctl analyze --all-namespaces
istioctl analyze regra.yaml            # antes de aplicar
istioctl proxy-status                  # quem está ligado ao istiod
istioctl experimental precheck         # posso instalar ou atualizar?
```

## Instalar

```bash
istioctl install --set profile=ambient -y
istioctl install -f config.yaml -y
istioctl manifest generate -f config.yaml > tudo.yaml   # ver sem instalar
istioctl upgrade -y                    # atualizar no lugar
istioctl uninstall --revision=1-31 -y  # só esta revisão
istioctl uninstall --purge -y          # tudo, inclusive as suas regras
```

O `--purge` apaga também os tipos (CRDs) e, com eles, **todas** as regras. Faça uma [cópia](/conceitos/backup-das-configuracoes-do-istio) antes.

## O que este proxy sabe?

```bash
istioctl proxy-config listeners deploy/site           # portas em que escuta
istioctl proxy-config routes    deploy/site           # tabela de caminhos
istioctl proxy-config clusters  deploy/site           # destinos
istioctl proxy-config endpoints deploy/site           # cópias e saúde
istioctl proxy-config secret    deploy/site           # certificados e validade
istioctl proxy-config bootstrap deploy/site           # como ele nasceu
istioctl proxy-config all       deploy/site -o json   # tudo
```

Filtros que poupam tempo:

```bash
istioctl proxy-config clusters  deploy/site --fqdn frete.default.svc.cluster.local -o json
istioctl proxy-config endpoints deploy/site --cluster 'outbound|80||frete.default.svc.cluster.local'
istioctl proxy-config routes    deploy/site --name 80 -o json
```

`pc` é apelido de `proxy-config`, e `ps`, de `proxy-status`.

## Aumentar o detalhe

```bash
istioctl proxy-config log deploy/site                       # níveis atuais
istioctl proxy-config log deploy/site --level http:debug,rbac:debug
istioctl proxy-config log deploy/site --level warning       # voltar
```

## Que regras valem aqui?

```bash
istioctl experimental describe pod site-abc123
istioctl experimental describe service frete
istioctl experimental authz check deploy/frete    # permissões que chegaram ao proxy
```

## Sidecar

```bash
istioctl kube-inject -f app.yaml                  # ver como fica com o sidecar
istioctl experimental check-inject deploy/site    # será injetado? por quê?
```

## Revisões e etiquetas

```bash
istioctl tag list
istioctl tag set prod --revision 1-32
istioctl tag set prod --revision 1-32 --overwrite
istioctl tag remove prod
```

## Telas

```bash
istioctl dashboard kiali
istioctl dashboard grafana
istioctl dashboard prometheus
istioctl dashboard envoy deploy/site     # administração do proxy
istioctl dashboard istiod-debug
```

## Pedir ajuda

```bash
istioctl bug-report --include loja       # um pacote com registros e configurações
```

Leia antes de enviar: ele leva nomes de serviços e trechos de registro.

## Um exemplo real

```bash
istioctl proxy-config endpoints deploy/site --cluster 'outbound|80||frete.default.svc.cluster.local'
```

```text saída
ENDPOINT             STATUS      OUTLIER CHECK     CLUSTER
10.244.0.74:5678     HEALTHY     OK                outbound|80||frete.default.svc.cluster.local
10.244.0.75:5678     HEALTHY     OK                outbound|80||frete.default.svc.cluster.local
```

> [!atencao] Analyze, status, config
>
> Nessa ordem: a regra está certa? Chegou? O que o proxy entendeu? Três comandos resolvem a maior parte das dúvidas.
