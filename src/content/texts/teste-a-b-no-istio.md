> [!definicao]
>
> Um **teste A/B** compara duas versões para saber qual dá **melhor resultado**: mais vendas, menos desistências. Cada pessoa fica em um grupo e vê sempre a mesma versão. A escolha é por uma **marca** no pedido, e não por sorteio.

> [!analogia] Dois rótulos no mercado
>
> A fábrica testa um rótulo azul e um vermelho. A loja do centro recebe só o azul; a do bairro, só o vermelho. Quem é cliente do bairro vê o mesmo rótulo **toda semana**. Se variasse a cada visita, a pesquisa não provaria nada.

```animacao
dois-rotulos-istio
```

## A marca

```yaml frete-ab.yaml
apiVersion: networking.istio.io/v1
kind: DestinationRule
metadata: { name: frete }
spec:
  host: frete
  subsets: [{ name: a, labels: { version: v1 } }, { name: b, labels: { version: v2 } }]
---
apiVersion: networking.istio.io/v1
kind: VirtualService
metadata: { name: frete }
spec:
  hosts: [frete]
  http:
    - name: grupo-b
      match:
        - headers: { cookie: { regex: "(.*; ?)?grupo=b(;.*)?" } } # pelo cookie
        - headers: { x-grupo: { exact: b } } # ou pelo cabeçalho
      route: [{ destination: { host: frete, subset: b } }]
    - name: grupo-a
      route: [{ destination: { host: frete, subset: a } }]
```

```bash
kubectl apply -f frete-ab.yaml
kubectl exec deploy/site -- sh -c '
  echo "Ana, grupo a:";  for i in 1 2 3; do curl -s -b "tema=escuro; grupo=a" frete; done
  echo "João, grupo b:"; for i in 1 2 3; do curl -s -b "tema=escuro; grupo=b" frete; done'
```

```text saída
Ana, grupo a:
frete v1
frete v1
frete v1
João, grupo b:
frete v2
frete v2
frete v2
```

Sempre o mesmo resultado para a mesma pessoa.

## Quem põe a marca

O Istio **lê** a marca; ele não sorteia pessoas. Quem sorteia, na primeira visita, é o site ou uma ferramenta de experimentos, e guarda o grupo em um cookie.

## A marca precisa viajar

Este é o ponto em que mais testes falham. O navegador fala com o **site**, e quem chama o **frete** é o site. Se ele não repassar o cookie ou o cabeçalho, o frete nunca saberá do grupo.

**O caminho da marca**

```fluxo
O navegador manda o cookie grupo=b
O site lê e repassa x-grupo: b em toda chamada que fizer
O proxy do site vê a marca e escolhe a versão b
```

É o mesmo cuidado dos [rastros](/conceitos/tracing-no-mesh): o mesh não adivinha que um pedido nasceu do outro.

## Medir o que importa

| | Canário | Teste A/B |
| --- | --- | --- |
| Pergunta | Funciona? | É melhor para o negócio? |
| Número | Erros, tempo | Vendas, cadastros, cliques |
| Duração | Minutos a horas | Dias a semanas |
| Escolha | Sorteio por pedido | Grupo fixo de pessoas |
| Mede quem | O mesh | O seu sistema |

As métricas do Istio não sabem o que é uma venda. Grave o grupo junto com o evento de negócio, e compare com cuidado estatístico: o [valor-p](/conceitos/valor-p) existe para isso.

```ramos
E se for só para alguns clientes?
Funcionários -> Cabeçalho posto pela rede da empresa
Um cliente específico -> Campo do JWT, já conferido no gateway
Ligar e desligar uma função -> Feature flag, no programa
```

> [!nao] Usar peso 50 e 50 como teste A/B
>
> A mesma pessoa vê o azul agora e o vermelho no clique seguinte. O resultado não quer dizer nada, e a pessoa acha que o site está com defeito.

> [!atencao] O mesmo rótulo toda semana
>
> Marca fixa por pessoa, regra que lê a marca, repasse em todo o caminho, e medida do negócio. Sorteio por pedido é outra coisa.
