> [!definicao]
>
> O **Amazon Location Service** dá ao seu sistema cinco capacidades: desenhar um **mapa**, achar um **endereço**, calcular uma **rota**, acompanhar a **posição** de um aparelho e avisar quando ele cruza uma **cerca virtual**. Os mapas vêm de empresas especializadas, e a AWS cobra por pergunta.

> [!analogia] O porteiro que conhece o bairro
>
> O porteiro antigo sabe onde fica a rua sem placa, qual caminho evita a feira e repara quando o entregador **dobra a esquina**. Ele não fica narrando cada passo do rapaz. Fala duas vezes: "chegou" e "foi embora".

```animacao
porteiro-do-bairro-aws
```

## As cinco capacidades

| Nome | Pergunta que responde | Na quitanda |
|---|---|---|
| **Maps** | como desenho isso na tela? | o mapa no aplicativo |
| **Places** | onde fica "Rua das Flores, 120"? | conferir o endereço do pedido |
| **Routes** | qual o caminho, e quanto demora? | a previsão de entrega |
| **Trackers** | onde está a van agora? | o pontinho andando |
| **Geofences** | ela entrou no bairro? | "sua cesta está chegando" |

Os três primeiros são chamadas diretas, sem criar nada antes. Para os dois últimos, você cria um rastreador e uma coleção de cercas, que guardam dados seus.

Tutoriais de 2022 mandam criar um "índice de lugares" e uma "calculadora de rotas". É a API antiga, que ainda funciona. Em projeto novo, use `geo-maps`, `geo-places` e `geo-routes`.

## Achar um endereço

```bash exemplo para a sua conta
aws geo-places geocode \
  --query-text "Avenida Paulista 1578, São Paulo" \
  --intended-use SingleUse
```

A resposta traz **longitude e latitude, nessa ordem**. Quase todo mundo inverte na primeira vez, e o mapa abre no meio do oceano.

O `--intended-use` decide o preço. `SingleUse` é para usar agora e jogar fora. Se você vai **guardar** o resultado no banco, mesmo em cache, a regra exige `Storage`, que custa mais:

```py enderecos.py
pedidos = 40_000          # por mês, com 6.000 clientes diferentes, que repetem o endereço
print(f"buscar em todo pedido, sem guardar:  US$ {pedidos / 1000 * 0.50:6.2f} por mês")
print(f"buscar uma vez por cliente e guardar: US$ {6_000 / 1000 * 4.00:6.2f} uma vez")
```

```text preços de São Paulo, janeiro de 2027
buscar em todo pedido, sem guardar:  US$  20.00 por mês
buscar uma vez por cliente e guardar: US$  24.00 uma vez
```

Mesmo oito vezes mais cara por busca, a versão guardada ganha no segundo mês.

## A cerca virtual

Uma **cerca** é um desenho no mapa: um círculo ou um polígono. Como o computador sabe se um ponto está dentro? Ele traça uma linha reta a partir do ponto e conta quantas vezes ela cruza a borda. Número ímpar, está dentro.

```py cerca.py
bairro = [(-46.660, -23.570), (-46.640, -23.570), (-46.640, -23.555), (-46.650, -23.548), (-46.660, -23.555)]

def dentro(x, y):
    cruzou = False
    for (x1, y1), (x2, y2) in zip(bairro, bairro[1:] + bairro[:1]):
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            cruzou = not cruzou
    return cruzou

van = [(-46.670, -23.560), (-46.662, -23.560), (-46.658, -23.560), (-46.650, -23.560), (-46.645, -23.565), (-46.638, -23.560)]
antes = False
for minuto, (x, y) in enumerate(van):
    agora = dentro(x, y)
    aviso = "ENTER" if agora and not antes else "EXIT" if antes and not agora else ""
    print(f"minuto {minuto}: longitude {x:.3f}  {'dentro' if agora else 'fora  '}  {aviso}")
    antes = agora
```

O resultado:

```text saída
minuto 0: longitude -46.670  fora    
minuto 1: longitude -46.662  fora    
minuto 2: longitude -46.658  dentro  ENTER
minuto 3: longitude -46.650  dentro  
minuto 4: longitude -46.645  dentro  
minuto 5: longitude -46.638  fora    EXIT
```

Seis posições, **dois avisos**. O serviço faz essa conta para você e publica `ENTER` e `EXIT` no [EventBridge](/conceitos/event-bus-e-regras-no-eventbridge). Dali, uma regra manda a mensagem ao cliente:

```json regra.json
{
  "source": ["aws.geo"],
  "detail-type": ["Location Geofence Event"],
  "detail": { "EventType": ["ENTER"], "GeofenceId": [{ "prefix": "cliente-" }] }
}
```

## Filtrar antes de pagar

O GPS **treme**. A van parada no sinal parece andar cinco metros para cada lado. Sem filtro, cada tremida é uma posição paga, e na beira da cerca vira entra-e-sai. O rastreador aceita três filtros:

| Filtro | Não guarda | Confere na cerca? |
|---|---|---|
| Por tempo (o padrão) | mais de uma posição a cada 30 segundos | **todas**, até as que não guarda |
| Por distância | movimento menor que 30 metros | só as guardadas |
| Por precisão | movimento menor que o erro informado pelo aparelho | só as guardadas |

O padrão surpreende: ele poupa o espaço, e a conferência continua sendo feita em tudo. O corte mais certo é no celular do motorista, que pode mandar menos.

A conta de 30 vans, oito horas por dia, 22 dias, com os preços de São Paulo por faixa:

```py vans.py
def faixas(n, tabela):
    total = base = 0
    for limite, preco in tabela:
        total += max(0, min(n, limite) - base) / 1000 * preco
        base = limite
    return total

INF = float("inf")
GRAVAR = [(500_000, 0.05), (5_000_000, 0.035), (50_000_000, 0.025), (INF, 0.0125)]
CONFERIR = [(250_000, 0.16), (2_000_000, 0.11), (25_000_000, 0.07), (INF, 0.06)]

for segundos in (5, 30, 60):
    n = 30 * 8 * 3600 // segundos * 22
    print(f"a cada {segundos:>2} s: {n:>9} posições   US$ {faixas(n, GRAVAR) + faixas(n, CONFERIR):7.2f}")
```

```text gravar e conferir tudo o que as vans mandam
a cada  5 s:   3801600 posições   US$  499.17
a cada 30 s:    633600 posições   US$  111.87
a cada 60 s:    316800 posições   US$   63.19
```

Para avisar "está chegando", uma posição por minuto serve. Só quem está com o mapa aberto precisa de mais, e esse movimento pode ir direto para a tela, sem passar pela cerca.

## Montar a entrega

**Do pedido ao "chegou"**

```fluxo
Geocodificar o endereço | uma vez, no cadastro
Criar a cerca do cliente | círculo de 500 metros
Calcular a rota da van | com a ordem das paradas
Mandar a posição a cada minuto | do celular do motorista
Receber o ENTER | e avisar o cliente
Apagar a cerca | a entrega acabou
```

O aplicativo não deve carregar credencial da AWS. Para mapas e buscas, existe uma **chave de API** presa ao seu domínio. Para gravar posição, passe pelo seu back-end ou pelo [Cognito](/conceitos/identity-pools-no-cognito).

## Onde e quando não usar

O serviço existe em São Paulo. Confira a qualidade do mapa **nas suas ruas** antes de decidir: pegue cem endereços reais de clientes e conte quantos ele acerta. Interior e comunidade costumam ser o ponto fraco de qualquer fornecedor.

```ramos
O que você precisa?
Um mapa parado na página de contato -> um quadro do Google Maps ou do OpenStreetMap
Lojas mais próximas, entre pontos que você já tem -> PostgreSQL com PostGIS, sem serviço extra
Endereço, rota e aviso de chegada, dentro da AWS -> Location Service
Nome da loja, foto e avaliação de comércios -> Google Places, que tem mais dados disso
```

Os exemplos de chamada seguem a documentação. O emulador desta trilha não responde por este serviço, e as contas acima foram executadas em Python.

> [!atencao] Posição é dado pessoal
>
> O trajeto do motorista mostra onde ele mora, a que médico vai e a que horas dorme. Rastreie **só durante a entrega**, diga isso a ele por escrito, e apague o histórico em poucos dias. O rastreador guarda posições por 30 dias.
