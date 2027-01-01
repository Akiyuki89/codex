> [!definicao]
>
> O Istio lança uma **versão menor** (1.31, 1.32) por trimestre, e **correções** (1.32.1, 1.32.2) quando precisa. Só as versões mais recentes recebem correção de segurança. Adotar o Istio é aceitar esse **ritmo**.

> [!analogia] O leite na geladeira
>
> Leite tem data no pacote. Não adianta comprar um caminhão: ele **vence** do mesmo jeito. Quem toma leite aprende a comprar toda semana, um pouco. Quem deixa para o Natal joga tudo fora e ainda descobre o cheiro.

```animacao
leite-na-geladeira-istio
```

## Ler o número

```ramos
1.32.2
1 -> a geração: não muda há anos
32 -> versão menor: traz novidades, e pode mudar comportamento
2 -> correção: conserta falhas, sem mudar o jeito de usar
```

## As versões em dezembro de 2026

| Versão | Saiu | Suporte até | Kubernetes |
| --- | --- | --- | --- |
| **1.32** | 9 nov 2026 | junho de 2027 (previsto) | 1.33 a 1.37 |
| 1.31 | 27 ago 2026 | março de 2027 (previsto) | 1.32 a 1.37 |
| 1.30 | 14 mai 2026 | **encerrado** em 17 dez 2026 | 1.32 a 1.36 |
| 1.29 | 16 fev 2026 | encerrado em 15 out 2026 | 1.31 a 1.35 |

A tabela muda a cada trimestre. A oficial está em `istio.io/latest/docs/releases/supported-releases`.

A conta: o suporte vai até **seis semanas depois** de sair a segunda versão seguinte. A 1.30 encerrou pouco depois da 1.32. São uns **sete meses** de vida para cada uma.

## A sua, agora

```bash
istioctl version
kubectl version | grep Server
```

```text saída
client version: 1.32.2
control plane version: 1.32.2
data plane version: 1.32.2 (5 proxies)
Server Version: v1.37.0
```

- `client`: o programa na sua máquina.
- `control plane`: o istiod.
- `data plane`: os proxies, com a contagem. Mais de uma versão aqui é sinal de pods que não renasceram.

Para descobrir **quais** pods ficaram para trás:

```bash
istioctl proxy-status | awk '{print $1, $4}'
```

```text saída
NAME                      VERSION
frete-v1-....default      1.32.2
frete-v2-....default      1.32.2
pedidos-....default       1.32.2
site-....default          1.32.2
ztunnel-....istio-system  1.32.2
```

## Duas janelas para casar

O Kubernetes também tem o seu calendário. A combinação precisa estar na tabela:

**Atualizar os dois**

```fluxo
O Istio atual aceita o Kubernetes novo? Se não, Istio primeiro
Atualize o Istio
Confira
Atualize o Kubernetes
Confira outra vez
```

Na nuvem, o provedor às vezes atualiza o Kubernetes **sozinho**. Descubra a data antes que ela descubra você.

## O pulo permitido

| Caminho | No lugar | Com revisão |
| --- | --- | --- |
| 1.31 para 1.32 | Sim | Sim |
| 1.30 para 1.32 | Não: passe pela 1.31 | Sim |
| 1.29 para 1.32 | Não | Não: em etapas |

E entre os planos: o istiod pode ficar **uma versão à frente** dos proxies. Proxy à frente do istiod não vale.

## Avisos de segurança

As falhas são publicadas em `istio.io/latest/news/security`, com as versões que consertam. Em dezembro de 2026, as versões suportadas sem falhas conhecidas são a **1.32.2** e a **1.31.6** em diante.

Correção de segurança não espera o trimestre. Se você já treinou a atualização, ela leva uma tarde.

```ramos
Que ritmo escolher?
Equipe pequena -> duas atualizações por ano, sempre para a penúltima versão, com as correções em dia
Muitos clusters -> uma por trimestre, com o de testes na frente
Não dá para manter nenhum dos dois -> considere um serviço gerenciado, ou não usar um mesh
```

> [!nao] Ficar parado porque "está funcionando"
>
> Funciona até sair uma falha grave que só tem conserto na versão nova. Aí você precisa pular quatro versões em uma noite, com pressa. É o pior dia para aprender.

> [!atencao] Sete meses por versão
>
> Uma nova por trimestre, correções no meio. Marque duas datas por ano na agenda e trate as de segurança como urgência.
