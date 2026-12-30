> [!definicao]
>
> Há **consumo sem limite** quando a API aceita fazer trabalho demais: páginas enormes, arquivos gigantes, consultas lentas ou serviços **pagos** por uso. O efeito é lentidão, queda, ou uma fatura.

> [!analogia] O rodízio e o time de rugby
>
> O preço foi calculado para famílias. Num domingo, chegaram trinta jogadores depois da final. Ninguém quebrou regra nenhuma. Pediram com educação, e pediram de novo. O cartaz seguinte dizia: *máximo de duas horas*. Não falava de rugby. Nem precisava.

```animacao
rodizio-e-o-rugby
```

## Cinco medidas

| Medida | Sem teto, acontece | Teto de partida |
| --- | --- | --- |
| itens por página | `?limite=1000000` | 100 |
| tamanho do corpo | 2 GB de JSON | 1 MB |
| tempo | consulta de cinco minutos | 5 s |
| trabalhos ao mesmo tempo | dez relatórios da mesma pessoa | 1 ou 2 |
| gasto externo | mil SMS em uma noite | valor em reais, por dia |

Os números são um começo. Meça o uso normal e fique um pouco acima.

O teto é **imposto pelo servidor**. Se vier `limite=1000000`, devolva 100, ou recuse. Documentar o máximo e não aplicar dá no mesmo que não ter.

## Quanto custa cada rota?

O registro com a duração responde. Multiplique o tempo pela quantidade:

```py custo.py
import csv
from collections import defaultdict

t = defaultdict(lambda: [0, 0, 0.0])
for l in csv.DictReader(open("dia.csv")):
    x = t[l["rota"]]
    x[0] += 1
    x[1] += int(l["ms"])
    x[2] += float(l["reais"])
total = sum(x[1] for x in t.values())
print(f"{'rota':<20}{'pedidos':>8}{'tempo':>8}{'por pedido':>12}{'R$':>8}")
for rota, (n, ms, rs) in sorted(t.items(), key=lambda i: -i[1][1]):
    print(f"{rota:<20}{n:>8}{100 * ms / total:>7.0f}%{ms / n / 1000:>10.2f} s{rs:>8.2f}")
```

O resultado:

```text saída
rota                 pedidos   tempo  por pedido      R$
POST /assistente          90     29%      3.61 s    3.60
POST /boletins/pdf        60     25%      4.65 s    0.00
GET /exportar             12     24%     22.51 s    0.00
GET /busca               700     11%      0.17 s    0.00
GET /alunos/{id}        9000      9%      0.01 s    0.00
POST /codigo-sms         220      2%      0.11 s   19.80
```

Doze exportações pesam mais que nove mil fichas. E o código por SMS parece leve no relógio, mas é a rota que mais **gasta**. São duas filas de prioridade diferentes: tempo e dinheiro.

## Limite por custo

Contar pedidos trata a ficha e a exportação como iguais. Dê um preço a cada rota e um saldo a cada conta, como no [balde de fichas](/conceitos/limite-de-tentativas-que-funciona): ficha custa 1, busca custa 5, exportação custa 100.

Trabalho pesado nem deveria acontecer dentro do pedido:

**Exportar sem travar**

```fluxo
Recebe o pedido e responde 202, com um número
Uma fila faz um por vez, por conta
A pessoa consulta o andamento
Pronto: endereço que vence em minutos
```

## Tamanho escondido

- **Texto que cresce**: um corpo comprimido de 1 MB vira 1 GB aberto. Limite **depois** de abrir.
- **Lista dentro do corpo**: `{"ids": [...]}` com cem mil números é um pedido só.
- **Expressão de busca** que leva minutos em um texto especial.
- **Imagem** de 200 KB com cinquenta mil pontos de lado, que ocupa gigabytes na memória. Confira as **dimensões** antes de abrir.
- **Profundidade**: JSON com dez mil níveis.

## A conta de nuvem

Com serviços que crescem sozinhos, o ataque deixa de derrubar o site e passa a **encarecer**. Defesas:

- teto de máquinas na escala automática;
- cota diária em serviços pagos: SMS, e-mail, mapas, IA;
- **alarme de gasto** em 50%, 80% e 100% do previsto. Alarme avisa. Em muitas nuvens, ele não corta nada;
- resposta máxima definida nas chamadas de IA.

O golpe do SMS merece nome: contas falsas pedem código para números de tarifa alta, e alguém recebe parte da tarifa. Limite por **faixa de número** e por país, e prefira [passkey](/conceitos/mfa-e-passkeys) a SMS.

## Perceber

- o p95 de uma rota sobe, com a mesma quantidade de pedidos;
- uma conta concentra o tempo do banco;
- páginas 1, 2, 3… até 900, em sequência: alguém está copiando tudo;
- gasto diário de SMS acima do dobro da média.

- [ ] Toda lista tem máximo aplicado pelo servidor.
- [ ] Tempo máximo na API, no banco e nas chamadas externas.
- [ ] Uma exportação por vez, por conta.
- [ ] Alarme de gasto indo para uma pessoa com nome.
- [ ] Teste: `limite=1000000` devolve 100.

Testar isso à força, com volume, pode derrubar o serviço. Teste os **tetos** com um pedido de cada vez, em homologação. É o suficiente.

> [!nao] Um dia inventado
>
> Rotas, tempos e preços saíram de um programa. O valor do SMS é ilustrativo.

> [!atencao] Descubra a mais cara
>
> Pegue o registro de ontem e faça a conta de tempo por rota. No exemplo daqui, menos de 2% dos pedidos gastaram quase 80% do tempo.

## Fontes

- [OWASP: consumo sem limite](https://owasp.org/API-Security/editions/2023/en/0xa4-unrestricted-resource-consumption/)
