> [!definicao]
>
> **Diagnosticar** é reduzir o lugar onde o defeito pode estar, até sobrar um. Sob pressão, as pessoas fazem o contrário: abrem dez telas e mexem em cinco coisas. Estas **seis perguntas**, feitas em ordem, cabem em qualquer defeito, da página lenta ao sistema caído.

> [!analogia] A consulta do médico
>
> O médico não começa pela tomografia. Ele pergunta: **onde dói? desde quando? em quem mais? o que você comeu?** Em cinco minutos, mil doenças viram três. O exame serve para escolher entre as três. Quem pula as perguntas e pede todos os exames recebe uma pilha de papel e continua com dor.

```animacao
consulta-do-medico-aws
```

## As seis

**Nesta ordem**

```fluxo
1. O que exatamente está errado? | uma frase, com número
2. Quem sente, e quem não sente? | a diferença aponta o lugar
3. Desde quando? | o minuto, e não "hoje cedo"
4. O que mudou nessa hora? | publicação, configuração, movimento, AWS
5. Onde, no caminho do pedido? | a última peça boa e a primeira ruim
6. Como paro o dano agora? | antes de saber a causa
```

A sexta pode ser respondida a **qualquer momento**. Se a terceira e a quarta já apontam a publicação das 14h02, volte a versão e continue investigando com calma.

## Um caso, do começo ao fim

Chega a mensagem: "o site está quebrado". Temos os registros do último período, em um arquivo.

### 1. O que exatamente?

"Quebrado" não é sintoma. Conte:

```bash o-que.sh
python3 - <<'PY'
import json
from collections import Counter
r = [json.loads(l) for l in open("acesso.log")]
e = [x for x in r if x["codigo"] >= 500]
print(f"{len(r)} pedidos, {len(e)} com erro ({len(e) / len(r):.1%})")
print("por rota:", Counter(x["rota"] for x in e).most_common())
PY
```

```text saída
6000 pedidos, 58 com erro (1.0%)
por rota: [('/pagar', 46), ('/cestas', 10), ('/pedidos', 1), ('/login', 1)]
```

A frase vira: "**pagar** está devolvendo erro 500 para uma parte das pessoas". O site está de pé.

### 2. Quem sente?

Separe por tudo que você puder: aplicativo, versão, zona, cliente, região. Procure o grupo em que a taxa **destoa**:

```py quem.py
import json
from collections import defaultdict

r = [json.loads(l) for l in open("acesso.log")]
r = [x for x in r if x["rota"] == "/pagar" and x["hora"] >= "14:02"]
for campo in ("zona", "app"):
    grupos = defaultdict(list)
    for x in r:
        grupos[x[campo]].append(x["codigo"] >= 500)
    print(campo, {k: f"{sum(v) / len(v):.0%}" for k, v in sorted(grupos.items())})
```

O resultado:

```text saída
zona {'a': '12%', 'b': '16%', 'c': '16%'}
app {'android-4.1': '0%', 'ios-4.1': '0%', 'ios-4.2': '96%', 'web': '0%'}
```

As zonas são parecidas: não é a infraestrutura. Uma **versão do aplicativo** concentra tudo.

### 3. Desde quando?

```py quando.py
import json

r = [json.loads(l) for l in open("acesso.log")]
alvo = [x for x in r if x["rota"] == "/pagar" and x["app"] == "ios-4.2"]
erros = [i for i, x in enumerate(alvo) if x["codigo"] >= 500]
inicio = next(i for i in erros if sum(x["codigo"] >= 500 for x in alvo[i:i + 10]) >= 8)
print("último bom:  ", [x["hora"] for x in alvo[:inicio] if x["codigo"] == 200][-1])
print("primeiro mau:", alvo[inicio]["hora"])
```

O resultado:

```text saída
último bom:   14:01:35
primeiro mau: 14:02:19
```

O intervalo entre o último bom e o primeiro mau é a janela da mudança. Pegar o primeiro erro qualquer engana: sempre há um erro solto. Procure onde eles ficam **seguidos**.

### 4. O que mudou?

Olhe nesta ordem:

1. **As suas publicações**: a esteira, o histórico do Git.
2. **A configuração**: o CloudTrail, só com eventos que **alteram** algo.
3. **O movimento**: o número de pedidos dobrou?
4. **A AWS**: o painel Health da **sua conta**, antes da página pública.
5. **Datas**: certificado vencido, chave vencida, cartão vencido, virada do mês.

```bash exemplo para a sua conta (as horas são em UTC)
aws cloudtrail lookup-events --lookup-attributes AttributeKey=ReadOnly,AttributeValue=false \
  --start-time 2027-01-02T16:50:00Z --end-time 2027-01-02T17:05:00Z \
  --query 'Events[].[EventTime, Username, EventSource, EventName]' --output table
```

O erro clássico aqui é de **fuso**: 14h02 em Brasília são 17h02 em UTC. Muita investigação procurou três horas no lugar errado.

### 5. Onde, no caminho?

Desenhe o trajeto do pedido e corte **ao meio**. O balanceador recebeu? A função rodou? O banco respondeu? Cada resposta descarta metade. Um [trace](/conceitos/o-que-e-um-trace-na-aws) mostra isso de uma vez.

No Logs Insights, da função que atende o pagamento:

```text exemplo de consulta
fields @timestamp, @message
| filter rota = "/pagar" and app = "ios-4.2" and codigo >= 500
| sort @timestamp asc
| limit 20
```

Leia a **primeira** mensagem de erro. As seguintes costumam ser consequência dela.

### 6. Como paro o dano?

```ramos
Qual é o remédio mais rápido e reversível?
Começou com uma publicação -> volte à versão anterior, agora
Uma função nova está ligada por chave -> desligue a chave
Uma zona ou cópia está doente -> tire-a do balanceador
Movimento demais -> aumente cópias, e freie o que é opcional
A causa é da AWS -> comunique, acompanhe o Health e não mexa em nada
```

Volte **uma coisa por vez**, e anote a hora. Mexer em três e melhorar não ensina qual das três foi.

## A folha de anotações

Abra um texto compartilhado no primeiro minuto. Uma linha por fato:

```text modelo
14h09  alarme: erros em /pagar acima de 5%
14h12  só ios-4.2, só /pagar, todas as zonas
14h13  começou às 14h02
14h15  publicação da API às 14h01 mudou o campo "parcelas"
14h17  voltando a versão
14h21  erros em zero
```

Ela evita que duas pessoas testem a mesma coisa, e já é metade do [post-mortem](/conceitos/post-mortem-sem-culpados-na-aws).

Neste artigo, o registro de acesso foi gerado por um programa, com um defeito plantado. Os números das contas são reais sobre ele.

## Quando as perguntas não andam

- **Ninguém reproduz**: peça hora exata, tela e identificador do pedido. Sem a hora, não há investigação.
- **Tudo parece normal**: desconfie da **média**. Olhe o pior 1%.
- **É intermitente**: pense em cópias. Uma de quatro está ruim, e o erro aparece um quarto das vezes.
- **Trinta minutos sem progresso**: chame alguém e explique em voz alta. Costuma resolver no meio da explicação.

> [!atencao] A causa que você queria encontrar
>
> Quem ontem reclamou do banco vai achar que é o banco. Escreva a suspeita e a pergunta que a **derrubaria**: "se fosse o banco, `/cestas` também falharia". Ela não falha? Solte a suspeita e vá para a próxima.
