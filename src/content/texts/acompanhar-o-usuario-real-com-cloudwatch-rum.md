> [!definicao]
>
> O servidor respondeu em 80 milissegundos, e o cliente esperou 6 segundos. Os dois estão certos: o resto foi a internet do celular, a foto de 4 MB e o JavaScript. **RUM** quer dizer *Real User Monitoring*, acompanhar o usuário de verdade. O **CloudWatch RUM** põe um medidor dentro da página, no aparelho de quem visita.

> [!analogia] A pesquisa na saída da loja
>
> O gerente olha o caixa e vê que tudo passou rápido. Na porta, uma moça pergunta a um em cada dez clientes: "achou o que queria? demorou?". É ali que se descobre que o **corredor 3 estava sem luz**. O caixa nunca saberia, porque quem desistiu no corredor 3 nem chegou a ele.

```animacao
pesquisa-na-saida-aws
```

## O que ele mede

| | Exemplo |
|---|---|
| Carregamento | tempo até a parte principal aparecer |
| Erros | `carrinho is undefined`, com o arquivo e a linha |
| Pedidos | `POST /pagar` demorou 4 s, visto do aparelho |
| Contexto | navegador, tipo de aparelho, país, página |
| Caminho | entrou na vitrine, foi ao carrinho, saiu |

Três medidas do carregamento viraram padrão na web, com limites conhecidos como *Core Web Vitals*:

| Medida | Pergunta | Bom até |
|---|---|---|
| LCP | quando a parte maior apareceu? | 2,5 s |
| INP | quanto demora a responder a um toque? | 200 ms |
| CLS | as coisas pulam de lugar? | 0,1 |

## Instalar

**Do console à página**

```fluxo
Criar o app monitor | nome e domínio: quitanda.example
Escolher a amostra | 10% das visitas
Copiar o trecho de código | o console gera com os seus números
Colar no topo da página | dentro do head, antes do resto
Abrir o site e esperar | o painel enche em minutos
```

Quem monta o site com ferramentas modernas instala o pacote e inicia por código:

```js medidor.js
import { AwsRum } from "aws-rum-web";

new AwsRum("194a1c89-87d8-41a3-9d1b-5c5cd3dafbd0", "1.5.0", "sa-east-1", {
  sessionSampleRate: 0.1,                          // 1 em cada 10 visitas
  endpoint: "https://dataplane.rum.sa-east-1.amazonaws.com",
  telemetries: ["performance", "errors", "http"],
  allowCookies: true,                              // junta as páginas da mesma visita
  enableXRay: false,
});
```

O segundo valor é a **versão do seu site**. Preencha de verdade: é ele que responde "esse erro começou na versão de ontem?". Este trecho é para a sua conta; o emulador da trilha não tem o serviço.

Para o navegador ter permissão de enviar, o RUM aceita uma política no próprio app monitor ou um acesso anônimo do Cognito. Essa permissão é pública por natureza: ela só pode conter `rum:PutRumEvents`, naquele monitor, e **nada mais**.

## A média, de novo, engana

```py aparelhos.py
import random
random.seed(3)
visitas = [("computador", random.lognormvariate(0.2, .35)) for _ in range(700)] + [("celular", random.lognormvariate(1.1, .5)) for _ in range(300)]

def p(xs, q): xs = sorted(xs); return xs[int(len(xs) * q)]
tudo = [t for _, t in visitas]
print(f"todos       média {sum(tudo)/len(tudo):.1f} s   p75 {p(tudo, .75):.1f} s")
for a in ("computador", "celular"):
    xs = [t for b, t in visitas if b == a]
    print(f"{a:<11} média {sum(xs)/len(xs):.1f} s   p75 {p(xs, .75):.1f} s")
```

```text mil visitas inventadas, LCP
todos       média 1.9 s   p75 2.1 s
computador  média 1.3 s   p75 1.6 s
celular     média 3.3 s   p75 4.2 s
```

O número geral está dentro do limite de 2,5 s. Quem usa celular está mal atendido, e é pelo celular que a quitanda mais vende. Separe sempre por aparelho e por página. O **p75** (três em cada quatro visitas abaixo disto) é a régua usada para essas medidas.

## Quanto custa

Cada coisa medida é um **evento**: a página que abriu, cada pedido, cada erro. Uma visita comum gera algumas dezenas.

```py conta.py
visitas, eventos = 200_000, 40      # 40 eventos por visita é suposição: meça a sua
for taxa in (1, 0.1, 0.02):
    n = visitas * eventos * taxa
    print(f"{taxa:>5.0%} das visitas: {n/1e6:>5.2f} milhões de eventos   US$ {n / 100_000:>6.2f}")
```

```text um mês
 100% das visitas:  8.00 milhões de eventos   US$  80.00
  10% das visitas:  0.80 milhões de eventos   US$   8.00
   2% das visitas:  0.16 milhões de eventos   US$   1.60
```

US$ 1 por 100 mil eventos em São Paulo, em janeiro de 2027, com um milhão grátis na primeira vez. Para aplicativos de celular, que enviam por OpenTelemetry, a cobrança é por gigabyte: US$ 0,35.

Com 200 mil visitas, 10% ainda são 20 mil medidas, e sobram para qualquer média. A amostra só atrapalha para caçar um erro raro. Muita gente mede 10% do tempo e grava **todos os erros** à parte.

## RUM ou Synthetics?

| | [Synthetics](/conceitos/testes-automaticos-de-fora-com-synthetics) | RUM |
|---|---|---|
| Quem visita | um robô | as pessoas |
| De madrugada, sem clientes | mede | não mede nada |
| Celular velho em rede ruim | não vê | vê |
| O número muda quando | o site muda | o site **ou o público** muda |
| Bom para | alarme | entender e priorizar |

Os dois juntos contam a história toda. Se o robô passa e as pessoas sofrem, o problema está nos aparelhos, na rede ou em uma página que o robô não visita.

## Erros comuns

- **Bloqueador de anúncios** impede o envio de parte das visitas. O total do RUM é sempre menor que o real. Não use para contar visitantes.
- Site com política de conteúdo (*CSP*) recusa o medidor até você liberar o endereço dele.
- Código minificado dá erro em `a.js:1:48213`. Envie os mapas de código para ler o nome certo.

> [!atencao] A página conta mais do que você pensa
>
> O endereço da página vai junto em cada evento. Se o seu site usa `/pedido?cpf=...` ou `/redefinir?codigo=...`, o CPF e o código passam a morar no monitoramento. Tire dados pessoais do endereço, e avise na política de privacidade que o site mede o uso. Em alguns casos, a lei pede a concordância da pessoa antes.
