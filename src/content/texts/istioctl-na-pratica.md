> [!definicao]
>
> O **istioctl** é o programa de linha de comando do Istio. Ele instala, confere regras e, principalmente, **pergunta aos proxies** o que eles receberam. O `kubectl` mostra o que você pediu; o `istioctl` mostra o que chegou.

> [!analogia] A caixa de ferramentas do eletricista
>
> Chave de fenda em cima, porque sai toda hora. O **medidor** logo abaixo. A furadeira no fundo. Ele não decora trezentas ferramentas: sabe **em que gaveta** procurar para "não acende", "dá choque" e "desarma".

```animacao
caixa-do-eletricista-istio
```

## As gavetas

```ramos
O que você quer fazer?
Instalar, atualizar, tirar -> install, upgrade, uninstall, manifest, tag
Conferir antes de aplicar -> analyze, validate, experimental precheck
"A regra chegou ao proxy?" -> proxy-status, proxy-config
"O que vale para este pod?" -> experimental describe, experimental check-inject
Modo ambient -> ztunnel-config, waypoint
Pedir ajuda a alguém -> bug-report
```

## Confira as versões primeiro

```bash
istioctl version
```

```text saída
client version: 1.32.2
control plane version: 1.32.2
data plane version: 1.32.2 (5 proxies)
```

São três números: a ferramenta, o **plano de controle** (istiod) e o **plano de dados** (os proxies). Se os proxies estão em outra versão, alguém esqueceu de reiniciar pods depois de atualizar. Uma ferramenta muito mais nova ou mais velha que o istiod pode mostrar colunas vazias.

## Como apontar para um pod

Todas as formas servem:

```bash
istioctl proxy-config endpoint site-6d5f8c7b9-abcde.default    # pod.namespace
istioctl proxy-config endpoint deploy/site                     # escolhe um pod do Deployment
istioctl proxy-config endpoint deploy/site -n default
```

`deploy/site` poupa copiar o nome comprido. Com várias cópias ele pega **uma**; se só uma está mal, use o nome do pod.

## Quatro perguntas em quatro linhas

Um roteiro curto para quando algo não vai bem:

```bash
istioctl analyze                                   # as regras se contradizem?
istioctl proxy-status                              # os proxies estão ligados ao istiod?
istioctl experimental describe service pedidos     # o que vale para este serviço?
istioctl proxy-config route deploy/site --name 80  # a rota chegou a quem chama?
```

```text a terceira resposta
Service: pedidos
   Port: http 80/HTTP targets pod port 8080
Skipping Gateway information (no ingress gateway pods)
```

## Filtre, em vez de ler tudo

A saída em JSON tem tudo o que a tabela esconde:

```bash
istioctl proxy-config cluster deploy/site -o json |
  jq -r '.[] | select(.name | test("outbound.*default")) | "\(.name)  \(.connectTimeout)"'
```

```text saída
outbound|80||frete.default.svc.cluster.local  10s
outbound|443||istiod-revision-tag-default.istio-system.svc.cluster.local  10s
outbound|15010||istiod-revision-tag-default.istio-system.svc.cluster.local  10s
outbound|15012||istiod-revision-tag-default.istio-system.svc.cluster.local  10s
outbound|15014||istiod-revision-tag-default.istio-system.svc.cluster.local  10s
outbound|443||kubernetes.default.svc.cluster.local  10s
outbound|80||pedidos.default.svc.cluster.local  10s
```

## Conforto

```bash
source <(istioctl completion bash)      # ou zsh: completa comandos com Tab
alias ic=istioctl
ic pc ep deploy/site                    # pc = proxy-config, ep = endpoint
ic ps                                   # ps = proxy-status
```

`istioctl COMANDO --help` traz exemplos que já funcionam, e é mais rápido que procurar na internet, onde metade das páginas é de versões antigas.

## O que é experimental

O que fica atrás de `experimental` (ou `x`) pode mudar de nome ou sumir. Serve para olhar, e não para pôr em um script que precisa durar anos.

> [!nao] Usar o istioctl que sobrou de um curso antigo
>
> A ferramenta de três anos atrás fala com o istiod novo e **meio que funciona**, o que é pior do que não funcionar. O primeiro comando de toda investigação é `istioctl version`.

> [!atencao] Saiba em que gaveta procurar
>
> Regras: `analyze`. Chegada: `proxy-status`. Conteúdo: `proxy-config`. Resumo: `describe`. Versões iguais, `deploy/nome` para apontar e `-o json` para filtrar.
