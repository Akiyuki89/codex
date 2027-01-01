> [!definicao]
>
> Quanto a loja paga por ter um mesh? Medimos **a mesma visita** em quatro montagens (sem mesh, sidecar, ambient sem waypoint, ambient com waypoint), olhando o **tempo** e a **memória** dos proxies.

> [!analogia] A vistoria no aeroporto
>
> Quatro aeroportos com o mesmo destino: um sem vistoria, um com **duas revistas** por passageiro, um com uma **máquina no corredor** que examina todo mundo andando, e um com a máquina mais uma **sala de conferência**. O que importa é quanto tempo se perde até o avião, e quanto custa manter as salas.

```animacao
vistoria-no-aeroporto-istio
```

## Como medir

A carga é constante: 100 visitas por segundo, 8 ao mesmo tempo, por 20 segundos. Cada visita chama a vitrine, que chama o catálogo e o frete.

```bash
kubectl create deployment carga -n loja --image=fortio/fortio -- fortio server
kubectl exec -n loja deploy/carga -- fortio load -qps 100 -c 8 -t 20s http://vitrine/
```

E a memória, somada em todos os proxies, lida da própria máquina do cluster.

## O resultado

```text saída
montagem            p50      p99      proxies  respostas
sem mesh            8.1 ms   11 ms    0 MB     {"200":2000}
sidecar             9.6 ms   13.4 ms  192 MB   {"200":2000}
ambient             9 ms     13 ms    15 MB    {"200":2000}
ambient + waypoint  10.8 ms  17.8 ms  77 MB    {"200":2000}
```

São números de **um** laboratório pequeno, com tudo em uma máquina só. Os seus serão outros. O que vale é a comparação entre as linhas, e o método.

## Uma surpresa no caminho

Na primeira medição, a loja **sem mesh** levava 53 ms por visita, e com sidecar, 122. Parecia que o mesh custava 70 ms. Não era ele: o programa mandava o cabeçalho em um pacote e o corpo em outro, e o sistema segurava o segundo por **40 ms**, esperando uma confirmação. Com proxies no meio do caminho, a espera aparecia mais vezes.

Uma linha no `servico.py` resolveu: `disable_nagle_algorithm = True`. Por isso a primeira medida é sempre **sem** mesh: se ela já for estranha, o problema é seu, e não do proxy.

## Como ler

- **p50** é a visita comum; **p99**, a que uma em cada cem pessoas sofre.
- O **sidecar** paga dois proxies por conversa, e há três conversas por visita.
- O **ambient** sem waypoint só cifra e leva: quase não aparece no tempo.
- O **waypoint** soma a leitura do HTTP uma vez por conversa, com dois saltos.
- Na **memória**, o sidecar cresce com o número de **pods**; o ambient, com o número de **máquinas** e de waypoints.

```ramos
O que eu faria com estes números?
A visita gasta 50 ms no banco -> 2 ms de mesh não são o problema
Um pedido passa por 15 serviços -> Meça a corrente inteira, e não um salto
Centenas de pods pequenos -> A memória do sidecar decide pelo ambient
Só parte dos serviços usa regras de HTTP -> Waypoint só neles
```

## Repita antes de acreditar

Uma medida é uma opinião. Rode três vezes, em horários diferentes, e olhe se a **ordem** das linhas se mantém. Diferença menor que a variação entre duas rodadas iguais não é diferença.

> [!sim] Não meça com carga máxima
>
> Sem limite (`-qps 0`), o teste mostra quanto a **máquina** aguenta, e o tempo de resposta vira tempo de fila. Para comparar montagens, use uma carga fixa, parecida com a sua de verdade.

> [!nao] Trocar de arquitetura por causa do p50
>
> Um ou dois milissegundos na mediana ninguém sente. Decida pelo p99, pela memória somada e pelo trabalho que cada opção dá à equipe.

> [!atencao] Quanto custa a viagem inteira
>
> Mesma carga, quatro montagens, p50, p99 e memória. Compare as linhas entre si, repita e decida pelo que a sua loja sente.
