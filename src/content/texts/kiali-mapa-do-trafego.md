> [!definicao]
>
> O **Traffic Graph** do Kiali desenha quem chama quem, com volume, erro, demora e cifra. O [primeiro contato](/conceitos/ver-o-trafego-no-kiali) foi no começo da trilha; aqui você aprende a **ler** e a escolher o desenho certo.

> [!analogia] O mapa de formigas
>
> Olhe um quintal por um minuto e marque por onde as formigas passaram. Os traços grossos são as trilhas. Um formigueiro **sem formiga** naquele minuto não entra no desenho, e continua lá. E uma trilha que ontem existia e hoje sumiu é a notícia mais importante do mapa.

```animacao
mapa-das-formigas-istio
```

## O mesmo tráfego, quatro desenhos

| Tipo | Cada nó é | Serve para |
| --- | --- | --- |
| App | Um aplicativo, somando as versões | A visão geral, para mostrar aos outros |
| Versioned app | Aplicativo e versão | [Canário](/conceitos/canario-no-istio): quanto vai para cada uma |
| Workload | Um Deployment | Achar qual deles está mal |
| Service | Um Service | Conferir nomes e portas |

## Os dados por trás do desenho

O `frete` está dividido em 80% para a v1 e 20% para a v2. O `pedidos` recebe chamadas em um endereço que falha às vezes. A tela é alimentada pela API do próprio Kiali, e nela dá para ler o que ele desenha:

```bash
istioctl dashboard kiali &        # deixa a porta 20001 aberta
curl -s 'localhost:20001/kiali/api/namespaces/graph?namespaces=default&graphType=versionedApp&duration=120s'
```

```text as setas do desenho "versioned app"
site -> frete-v1  1.77 por s  erro 0%     mTLS 100%
site -> frete-v2  0.57 por s  erro 0%     mTLS 100%
site -> pedidos   0.78 por s  erro 40.3%  mTLS 100%
```

O canário aparece com a proporção de verdade, e não com a prometida. O desenho por workload mostra os mesmos dados com os nomes dos Deployments:

```text as setas do desenho "workload"
site -> frete-v1  1.77 por s  erro 0%     mTLS 100%
site -> frete-v2  0.57 por s  erro 0%     mTLS 100%
site -> pedidos   0.78 por s  erro 40.3%  mTLS 100%
```

## Lendo a tela

- **Cor da seta**: verde, bem; laranja, algum erro; vermelha, acima do limite; cinza, sem pedidos no período.
- **Grossura e pontinhos**: ligue *Traffic Animation*. Pontos rápidos e juntos, muito tráfego; losangos vermelhos, erros.
- **Cadeado**: a conversa foi com mTLS. Em **Display > Security**. Sem cadeado em uma seta de dentro do mesh, investigue.
- **Ícones no nó**: um raio é circuit breaker, uma bifurcação é regra de rota, um cadeado aberto é falta de sidecar.

O período fica no alto à direita. **"Last 1m"** para acompanhar um teste; **"Last 1h"** para não perder o serviço que só fala de vez em quando.

## O que procurar

```ramos
O que o mapa mostrou?
Uma seta que você não conhecia -> dependência esquecida: anote antes de mudar algo
Uma seta que sumiu -> serviço desligado, ou regra que cortou
"unknown" chamando alguém -> chamada de fora do mesh, sem identidade
"PassthroughCluster" -> saída para um endereço que o mesh não conhece
```

O penúltimo é o trabalho a fazer antes do [mTLS estrito](/conceitos/ligar-o-mtls-estrito-sem-derrubar). O último, antes de [bloquear destinos desconhecidos](/conceitos/bloquear-destinos-desconhecidos-no-istio).

## Um mapa grande demais

Com cinquenta serviços o desenho vira um novelo. Três saídas:

**Do novelo ao caso**

```fluxo
Escolha um namespace, e não todos
Dê dois cliques no serviço: o mapa passa a mostrar só os vizinhos dele
Use Find para destacar e Hide para esconder, com "rt > 500" ou "%error > 1"
```

> [!nao] Usar o mapa como documento do sistema
>
> Ele mostra os **últimos minutos**. O relatório mensal, a rotina da madrugada e o plano B não aparecem numa terça à tarde. Para a arquitetura, combine o mapa de um período longo com o que a equipe sabe.

> [!atencao] Movimento, e não existência
>
> Escolha o desenho pela pergunta, o período pelo ritmo do serviço, e desconfie de setas novas, setas sumidas e do "unknown".
