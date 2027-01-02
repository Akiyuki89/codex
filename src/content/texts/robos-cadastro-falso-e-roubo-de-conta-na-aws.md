> [!definicao]
>
> Três problemas andam juntos. **Robôs** que copiam o site ou esgotam o estoque. **Cadastros falsos**, feitos para ganhar cupom ou disparar SMS. E **roubo de conta**, quando alguém testa, em massa, senhas vazadas de **outros** sites. O [AWS WAF](/conceitos/aws-waf) tem proteções para cada um.

> [!analogia] O fiscal do brinde
>
> A quitanda dá uma banana por cliente. Um rapaz entra, pega, troca o boné, **volta**. Outro manda vinte primos com vinte nomes. A Jandira não pede documento de todos: olha o **jeito**. Quem olha as frutas é cliente. Quem vai direto ao balcão, vinte vezes, sempre pela mesma rua, não é.

```animacao
fiscal-do-brinde-aws
```

## Que robô é este

| Robô | Exemplo | Faça |
| --- | --- | --- |
| Bom e identificado | Google, monitor do site | Deixe passar, **conferido** |
| Assistentes de IA | Buscam e treinam modelos | Decida: permitir, limitar ou cobrar |
| Simples | Programa sem navegador | Challenge barra |
| Disfarçado | Navegador automatizado | Proteção especial, sinais de comportamento |

"Conferido" importa. Qualquer um escreve `Googlebot` no cabeçalho. O Bot Control confere se o endereço é mesmo de quem diz ser.

## O que o roubo de conta deixa no caminho

Uma pessoa esquece a **própria** senha. O ataque tenta muitas **contas**, uma ou duas vezes cada. No registro, a diferença salta:

```json tentativas.json
[
  {"ip": "198.51.100.7", "conta": "rute", "certo": false},
  {"ip": "198.51.100.7", "conta": "rute", "certo": false},
  {"ip": "198.51.100.7", "conta": "rute", "certo": true},
  {"ip": "203.0.113.50", "conta": "ana", "certo": false},
  {"ip": "203.0.113.50", "conta": "bia", "certo": false},
  {"ip": "203.0.113.50", "conta": "caio", "certo": true},
  {"ip": "203.0.113.50", "conta": "davi", "certo": false},
  {"ip": "203.0.113.50", "conta": "elis", "certo": false}
]
```

```py sinais.py
import json
from collections import defaultdict

por_ip = defaultdict(lambda: {"contas": set(), "entrou": set(), "total": 0})
for t in json.load(open("tentativas.json")):
    d = por_ip[t["ip"]]
    d["total"] += 1
    d["contas"].add(t["conta"])
    if t["certo"]: d["entrou"].add(t["conta"])

for ip, d in por_ip.items():
    suspeito = len(d["contas"]) >= 4
    print(f"{ip:<14} {d['total']} tentativas em {len(d['contas'])} contas", "-> SUSPEITO" if suspeito else "")
    if suspeito and d["entrou"]:
        print(f"{'':<14} encerrar sessões e pedir senha nova a: {', '.join(d['entrou'])}")
```

```bash
python3 sinais.py
```

```text saída
198.51.100.7   3 tentativas em 1 contas 
203.0.113.50   5 tentativas em 5 contas -> SUSPEITO
               encerrar sessões e pedir senha nova a: caio
```

A segunda linha é a que se esquece. Barrar o endereço não resolve: a senha do Caio **funcionou**. A conta dele precisa de cuidado agora.

Como os ataques usam milhares de endereços, a contagem por IP pega só os preguiçosos. O `AWSManagedRulesATPRuleSet` olha também sinais do navegador, senhas de vazamentos conhecidos e a **resposta** do seu login: muitas falhas pelo mesmo caminho acendem o alerta.

## As ferramentas

| Proteção | Para quê | Preço a partir de 01/02/2027 |
| --- | --- | --- |
| Bot Control comum | Identificar e marcar robôs conhecidos | Incluso no WAF |
| Challenge e CAPTCHA | Provar que há navegador, ou pessoa | Incluso |
| Bot Control *targeted* | Robôs disfarçados | US$ 5 por milhão de pedidos |
| ATP | Roubo de conta | US$ 5 por milhão |
| ACFP | Cadastro falso | US$ 5 por milhão |

Um pedido que passa por várias proteções especiais paga os US$ 5 **uma vez**. Restrinja-as, com *scope-down*, às páginas de login, cadastro e compra. Na vitrine inteira, a conta cresce sem proveito.

## Challenge ou CAPTCHA

- **Challenge**: um teste silencioso no navegador. A pessoa não vê nada. Barra programas sem navegador.
- **CAPTCHA**: a pessoa resolve um desenho. Barra mais, e **espanta cliente**, sobretudo quem tem deficiência visual.

Comece pelo silencioso em toda página sensível e deixe o CAPTCHA para quem já deu sinal de estranho. Os dois só funcionam em pedidos de **página**: uma chamada de API no meio do aplicativo recebe HTML no lugar do JSON e quebra. Para aplicativos, há um SDK que obtém a prova antes. O [Turnstile](/conceitos/turnstile), da Cloudflare, é uma alternativa.

## Cadastro falso e a conta do SMS

Um golpe comum cadastra números de telefone de tarifa cara e fica com parte do valor: o site paga milhares de SMS de **código de confirmação**. O sinal é um país onde você não vende, com muitos códigos pedidos e nenhum confirmado.

- Ofereça e-mail ou [passkey](/conceitos/passkeys-e-login-sem-senha-no-cognito) no lugar de SMS.
- Permita envio só para os países onde você atende.
- Ponha um **teto mensal** de gasto no serviço de SMS.
- Limite pedidos de código por número, por endereço e por hora.

## A defesa que vale por todas

**Do que mais resolve para o que menos resolve**

```fluxo
Passkey ou segundo fator | A senha vazada deixa de servir
Recusar senha já vazada | No cadastro e na troca
Não dizer se a conta existe | Mesma resposta para os dois casos
Limite e sinais | Atrasam e avisam
CAPTCHA | O último recurso
```

No [Cognito](/conceitos/user-pools-cadastro-e-login-no-cognito), o plano Plus traz a checagem de senha vazada e a autenticação por risco. O artigo [ataques a senhas](/conceitos/ataques-a-senhas-e-credential-stuffing) explica de onde vêm as listas.

## Meça o lado bom

Toda proteção barra alguém honesto. Acompanhe **quantas pessoas desistem** depois do desafio e quantas reclamam. Uma regra que corta 5% dos robôs e 2% das vendas é um mau negócio.

> [!nao] Robôs que pagam
>
> Com assistentes comprando em nome de pessoas, "robô" deixou de ser sinônimo de "barrar". Separe por **conduta**: respeita o limite, se identifica, não toca no login.

> [!atencao] Regra perfeita não existe
>
> Quem ataca testa, aprende e volta. Reserve uma hora por mês para olhar os registros. Uma proteção ligada há um ano e nunca revista está, provavelmente, só enfeitando a fatura.
