> [!definicao]
>
> Montar gráfico por gráfico funciona com um serviço. Com quinze, ninguém dá conta. O **Application Signals** coloca um observador ao lado do seu programa, descobre sozinho as operações e as dependências, e mostra os mesmos números para todos: volume, disponibilidade, latência, falhas e erros.

> [!analogia] O check-up completo
>
> Você pode pedir um exame por vez e juntar os papéis em casa. Ou fazer o **check-up**: um lugar só, os mesmos exames para todos, e no fim uma folha com o que está fora do normal em vermelho. O médico não mudou nada em você. Ele **mediu**. E o que fazer com o resultado continua sendo decisão sua.

```animacao
check-up-completo-aws
```

## O que aparece na tela

**Do geral ao detalhe**

```fluxo
Lista de serviços | quem está com mais falhas agora
Mapa | loja chama pagamentos, que chama o banco
Operação | POST /pagar: volume, p99, falhas
Trace | um pedido lento, passo a passo
```

O último degrau é um [trace](/conceitos/o-que-e-um-trace-na-aws): a viagem de um pedido por todos os serviços.

Duas palavras que parecem iguais e são contadas separado:

| Na tela | É | De quem é a culpa |
|---|---|---|
| **Fault** | resposta 5xx | sua: o serviço quebrou |
| **Error** | resposta 4xx | do pedido: senha errada, página que não existe |

Um robô testando endereços gera milhares de 404. Isso não deve acordar ninguém. A disponibilidade do painel só conta as falhas **5xx**.

## Como ele mede sem mexer no código

Muitos programas usam bibliotecas conhecidas: Express, Spring, Django, o SDK da AWS. Um **agente** carregado junto com o programa embrulha essas bibliotecas e cronometra cada chamada. É o [OpenTelemetry](/conceitos/instrumentar-com-opentelemetry-na-aws), na versão distribuída pela AWS.

```py embrulho.py
import functools, time

def medir(nome):
    def enfeita(f):
        @functools.wraps(f)
        def g(*a, **k):
            ini = time.perf_counter()
            try:
                r = f(*a, **k); estado = "ok"; return r
            except Exception as e:
                estado = f"falha ({type(e).__name__})"; raise
            finally:
                ms = (time.perf_counter() - ini) * 1000
                print(f"{nome}: {estado}, cerca de {round(ms, -1):.0f} ms")
        return g
    return enfeita

@medir("POST /pagar")
def pagar(valor):
    time.sleep(0.05)
    if valor <= 0: raise ValueError("valor inválido")

pagar(90)
try: pagar(0)
except ValueError: pass
```

```text a ideia, em miniatura
POST /pagar: ok, cerca de 50 ms
POST /pagar: falha (ValueError), cerca de 50 ms
```

O agente faz isso em todas as bibliotecas que conhece, sem você escrever a linha `@medir`.

## Ligar

| Onde o programa roda | O que fazer |
|---|---|
| Lambda | uma caixa de seleção no console, que acrescenta uma camada e uma variável |
| EKS | instalar o complemento de observabilidade e marcar os serviços |
| ECS | um contêiner do agente do CloudWatch ao lado do seu, e variáveis de ambiente |
| EC2 | instalar o agente e iniciar o programa com o agente do OpenTelemetry |

Na Lambda, com Terraform, são três linhas do lado da função:

```hcl o que a caixa de seleção faz
layers = [var.camada_adot] # o endereço muda por região e linguagem
environment { variables = { AWS_LAMBDA_EXEC_WRAPPER = "/opt/otel-instrument" } }
# e, no papel da função, a política pronta
# CloudWatchLambdaApplicationSignalsExecutionRolePolicy
```

A função fica um pouco mais lenta para acordar, porque a camada também precisa carregar. Meça antes em uma função sensível a [partida a frio](/conceitos/cold-start-da-lambda). O exemplo é para a sua conta: o emulador desta trilha não tem o serviço.

## Quanto custa

Há duas contas possíveis, em São Paulo, em janeiro de 2027:

| Modo | Preço | Traz |
|---|---|---|
| Completo | US$ 0,35 por GB enviado, até 10 TB | números e **todos** os passos dos pedidos, pesquisáveis |
| Só os números | US$ 1,50 por milhão de sinais | números, sem a busca |

Cada pedido recebido e cada chamada feita a outro serviço é um sinal. Veja a loja com 3 milhões de pedidos por mês e quatro chamadas em cada um:

```py conta.py
pedidos, chamadas, kb = 3_000_000, 4, 1.0   # 1 KB por passo é uma suposição: meça o seu
passos = pedidos * (1 + chamadas)
gb = passos * kb / 1024 / 1024
print(f"{passos/1e6:.0f} milhões de passos, {gb:.1f} GB")
print(f"completo:       US$ {gb * 0.35:.2f}")
print(f"só os números:  US$ {passos * 1.50 / 1e6:.2f}")
```

```text um mês
15 milhões de passos, 14.3 GB
completo:       US$ 5.01
só os números:  US$ 22.50
```

O modo mais completo sai mais barato neste tamanho. Para experimentar, há três meses grátis por conta, com teto de 100 GB.

## Onde entra o CloudWatch Omni

Em 2026 a AWS lançou o **CloudWatch Omni**, outra porta de entrada para os mesmos dados: um endereço próprio da empresa, fora do console, com busca em linguagem comum, mapa de serviços e acompanhamento de agentes de IA. Ele lê o que você já manda, sem reconfigurar. O Application Signals continua no console e é a base de tudo o que está aqui. Confira se o Omni existe na sua região antes de contar com ele.

Outra mudança: o **DevOps Guru**, que procurava comportamento estranho sozinho, será encerrado em 29 de setembro de 2027. Não comece por ele.

## Quando não usar

- Uma função só, sem chamar mais ninguém: as [métricas](/conceitos/metricas-do-cloudwatch) da Lambda já respondem.
- Go, PHP ou Ruby: a descoberta automática não cobre. Use OpenTelemetry por conta própria.
- A empresa já paga Datadog, New Relic ou Grafana Cloud: duas ferramentas iguais dobram a conta e dividem a atenção.

> [!atencao] Verde no mapa não é cliente feliz
>
> O mapa mostra os **servidores**. Se o botão de comprar sumiu da tela por um erro no JavaScript, nenhum pedido chega, e tudo fica verde. Acompanhe também o [navegador de quem usa](/conceitos/acompanhar-o-usuario-real-com-cloudwatch-rum) e um número do negócio, como cestas vendidas por hora.
