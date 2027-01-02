> [!definicao]
>
> Um evento publicado vira uma **promessa**. Você não sabe quem ouve, e por isso não pode avisar todo mundo de uma mudança. Um **contrato de evento** diz que campos ele tem, o que pode mudar e como. Com poucas regras, o evento cresce por anos sem quebrar ninguém.

> [!analogia] A placa do carro
>
> O Brasil trocou o modelo da placa. Ninguém precisou emplacar tudo de novo **no mesmo dia**: as antigas continuaram valendo, e os radares aprenderam a ler **as duas**. Se um dia trocassem as letras de lugar **sem avisar**, todo estacionamento do país pararia na mesma manhã.

```animacao
placa-do-carro-aws
```

## O que quebra e o que não quebra

| Mudança | Quebra? | Faça assim |
|---|---|---|
| somar um campo opcional | não | à vontade |
| tirar um campo | **sim** | pare de usar, avise, espere |
| mudar o nome | **sim** | some o novo, mantenha o velho |
| mudar o tipo, de `64.9` para `"64,90"` | **sim** | some outro campo |
| mudar o **sentido**, de reais para centavos | **sim**, e em silêncio | campo novo: `total_centavos` |
| um valor novo em `situacao` | talvez | combine que valores novos podem surgir |
| tornar obrigatório o que era opcional | não, para quem lê | confira os eventos antigos guardados |

O quinto é o pior. Nada dá erro. O relatório só passa a mostrar vendas cem vezes maiores.

## Um evento bem vestido

```json evento-v1.json
{
  "source": "loja.pedidos",
  "detail-type": "PedidoPago",
  "detail": {
    "meta": {
      "evento": "8f3c2a10",
      "versao": 1,
      "aconteceu_em": "2027-01-02T13:00:00Z",
      "correlacao": "P-1042"
    },
    "pedido": "P-1042",
    "total_centavos": 6490,
    "cliente": "C-77"
  }
}
```

O bloco `meta` é igual em todos os eventos da empresa:

- `evento`: um número único, para quem ouve reconhecer a [repetição](/conceitos/idempotencia);
- `versao`: qual contrato ele segue;
- `aconteceu_em`: a hora do **fato**, que pode ser antes da hora do envio;
- `correlacao`: o fio que junta [todos os passos](/conceitos/coreografia-e-orquestracao-na-aws) da mesma história.

E repare no que **não** está ali: nome, CPF, endereço. O evento é copiado, arquivado e lido por gente que você não conhece.

## Conferir na esteira

Este programa compara o esquema novo com o que está no ar e aponta o que quebra:

```py comparar.py
import json, sys

def conferir(velho, novo, onde=""):
    problemas = []
    antes, depois = velho.get("properties", {}), novo.get("properties", {})
    for campo, regra in antes.items():
        nome = f"{onde}{campo}"
        if campo not in depois:
            problemas.append(f"sumiu o campo {nome}")
        elif regra.get("type") != depois[campo].get("type"):
            problemas.append(f"{nome} era {regra.get('type')} e virou {depois[campo].get('type')}")
        elif regra.get("type") == "object":
            problemas += conferir(regra, depois[campo], nome + ".")
    for campo in set(velho.get("required", [])) - set(novo.get("required", [])):
        if campo in depois:
            problemas.append(f"{onde}{campo} era garantido e deixou de ser")
    return problemas

velho, novo = (json.load(open(a)) for a in sys.argv[1:3])
problemas = conferir(velho, novo)
for p in problemas: print("  QUEBRA:", p)
print("pode publicar" if not problemas else f"{len(problemas)} problema(s): crie um evento novo")
sys.exit(bool(problemas))
```

Somando um campo `cupom`:

```text saída
pode publicar
```

Trocando o total e transformando o cliente em objeto:

```text saída
  QUEBRA: sumiu o campo total_centavos
  QUEBRA: cliente era string e virou object
2 problema(s): crie um evento novo
```

O segundo saiu com erro, e a esteira **para**. Esses esquemas podem morar no repositório ou no [registro do EventBridge](/conceitos/schema-registry-no-eventbridge), que não faz essa conferência sozinho.

## Quem lê também tem regras

```py ler.py
def ler_pago(detalhe):
    # pega só o que usa, e não reclama do resto
    if "total_centavos" in detalhe:
        total = detalhe["total_centavos"]
    else:                                         # eventos de antes de 2027
        total = round(detalhe["total"] * 100)
    return detalhe["pedido"], total

for d in ({"pedido": "P-1", "total_centavos": 6490, "cupom": "NATAL"},
          {"pedido": "P-0", "total": 64.9}):
    print(ler_pago(d))
```

O resultado:

```text saída
('P-1', 6490)
('P-0', 6490)
```

Um evento novo, com um campo desconhecido, e outro antigo, guardado no [arquivo](/conceitos/arquivar-e-repetir-eventos-no-eventbridge). Os dois foram entendidos.

Ferramentas que convertem JSON em classes às vezes **recusam** campos a mais. Desligue essa opção para eventos.

## Quando precisa quebrar

Às vezes, o evento nasceu errado. Então não mude: **crie outro** e publique os dois por um tempo.

**Do PedidoPago para o PedidoPago.v2**

```fluxo
Publicar os dois | o mesmo fato, em dois formatos
Avisar com data | quem ouve o velho tem 90 dias
Medir | quais regras ainda usam o PedidoPago?
Mudar um a um | cada time troca a sua regra
Parar | só quando ninguém mais ouvir
```

O nome novo fica no `detail-type`, `PedidoPago.v2`. As regras antigas não veem o evento novo, e ninguém recebe em dobro.

Para saber **quem** ouve o antigo, liste as regras do barramento. Aqui, com uma regra de cada:

```bash
aws events list-rules --event-bus-name loja \
  --query 'Rules[].[Name,EventPattern]' --output text
```

```text saída
pontos	{"detail-type":["PedidoPago"]}
recibo	{"detail-type":["PedidoPago.v2"]}
```

Falta só o time de pontos. (Saída de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).) Isso funciona quando cada time tem a **sua** regra, com o nome do dono.

## Evento magro ou gordo

| | Magro: só o número | Gordo: tudo dentro |
|---|---|---|
| Quem ouve | precisa **buscar** o resto | já tem tudo |
| Se o dono cai | o ouvinte para | o ouvinte segue |
| Dado velho | não há | pode estar atrasado |
| Dado pessoal | não viaja | viaja e é copiado |
| Contrato | pequeno | grande, com mais o que quebrar |

O meio do caminho funciona bem: o número, a situação e os **dois ou três** campos que quase todos usam.

## Quanto custa publicar os dois

Três meses com cinco milhões de eventos a mais por mês:

```text a cópia, em 3 meses
eventos no formato antigo  15.000.000 eventos  US$     15,00
------------------------------------------------------------
Total do mês                                   US$     15,00
```

É o preço de não parar cinco times no mesmo dia.

> [!atencao] "Só nós usamos esse evento"
>
> Era verdade em março. Em agosto, alguém do financeiro criou uma regra, e o time de dados passou a arquivar tudo. Ninguém contou, porque **não precisava**: essa é a graça do barramento. Trate todo evento como se um estranho dependesse dele, desde o primeiro dia.
