> [!definicao]
>
> Um **target** (alvo) é um endereço que o Prometheus visita para buscar métricas. Quando a visita falha, ele grava `up` com o valor **0** e guarda o motivo. **Fora do ar**, aqui, quer dizer “eu não consegui buscar”, e não necessariamente “o programa morreu”.

> [!analogia] O entregador na portaria
>
> A encomenda voltou. Por quê? A rua não existe, ninguém atendeu, o porteiro não deixou subir ou o apartamento está certo e a pessoa estava no banho. “Não entregue” é um só. O **bilhete do entregador** diz qual dos quatro foi.

```animacao
entregador-na-portaria
```

## Onde está o bilhete

No Prometheus, menu **Status**, **Target health**. A coluna do erro traz a frase inteira. Pela API:

```bash
curl -s http://localhost:9090/api/v1/targets \
  | jq -r '.data.activeTargets[] | select(.health == "down") | "\(.labels.job): \(.lastError)"'
```

## Oito defeitos, oito bilhetes

Montei um alvo para cada tipo de problema:

```text saída
nome-errado    dial tcp: lookup pizaria-api on 10.0.0.2:53: no such host
porta-fechada  dial tcp [::1]:8101: connect: connection refused
lento-demais   context deadline exceeded
caminho-errado server returned HTTP status 404 Not Found
sem-senha      server returned HTTP status 401 Unauthorized
pagina-comum   received unsupported Content-Type "text/html" and no
               fallback_scrape_protocol specified for target
texto-invalido strconv.ParseFloat: parsing "total": invalid syntax while parsing:
               "pedidos total"
certificado    tls: failed to verify certificate: x509: certificate is not valid for any
               names, but wanted to match localhost
```

| Mensagem | Quer dizer | Olhe |
| --- | --- | --- |
| *no such host* | o **nome** não existe para o Prometheus | digitação; rede do Docker |
| *connection refused* | a máquina respondeu, e **ninguém** ouve na porta | programa parado, porta trocada |
| *context deadline exceeded* | demorou mais que o `scrape_timeout` | lentidão; **firewall** calado |
| *404 Not Found* | chegou, e o caminho está errado | `metrics_path` |
| *401* ou *403* | falta senha ou token | `basic_auth`, `authorization` |
| *unsupported Content-Type* | respondeu uma **página**, não métricas | porta de outro serviço, tela de login |
| *invalid syntax while parsing* | o texto não segue o formato | programa que monta a página à mão |
| *certificate …* | o Prometheus não confia no certificado | `ca_file` |

## Recusado ou calado?

*Connection refused* é uma resposta **rápida**: você chegou à máquina certa. *Deadline exceeded* é **silêncio**. Quando um alvo que nunca demorou passa a dar tempo esgotado, desconfie de regra de rede antes de culpar o programa.

## Teste do lugar certo

“Aqui no meu computador abre.” Quem visita é o **Prometheus**. Teste de onde ele está:

```bash
docker compose exec prometheus wget -qO- http://api:8000/metrics | head -3
```

- **Não abre ali**: é rede, nome ou porta. O problema não está no Prometheus.
- **Abre ali**: é configuração. Compare com a coluna *Endpoint*, letra por letra.

O caso clássico: `localhost` no `prometheus.yml`, com tudo em contêineres. Lá dentro, `localhost` é o próprio Prometheus.

## Um roteiro de dois minutos

1. Ele está na lista de *targets*? Se **não**, vá para a próxima seção.
2. Leia o erro inteiro.
3. Repita a visita de dentro do Prometheus.
4. Os outros alvos do **mesmo job** também caíram? Então é algo em comum: rede, senha, publicação.
5. Quando começou? `up{job="pizzaria"}` no gráfico, e olhe o que mudou naquela hora.

## O alvo que nem aparece

Se ele não está na lista, **não há `up`**, nem zero. Um alerta `up == 0` nunca vai tocar. Causas:

- O arquivo mudou, e ninguém **recarregou** a configuração.
- Uma regra de [relabeling](/conceitos/relabeling) descartou.
- No Kubernetes, o ServiceMonitor não casa com os labels do serviço.

Em **Status**, **Service discovery**, aparecem os alvos **descartados**, com os labels originais. E proteja-se com:

```promql
absent(up{job="pizzaria"})
```

## Vai e volta

Um `up` que oscila costuma ser **lentidão**, e não queda. Compare quanto leva cada visita com o limite:

```promql
max_over_time(scrape_duration_seconds{job="pizzaria"}[1h])
```

Se está perto do `scrape_timeout`, a página de métricas ficou grande ou lenta. Aumentar o limite adia. Diminuir a página resolve.

> [!nao] Reiniciar primeiro
>
> Reiniciar o alvo apaga a pista. Gaste um minuto lendo a mensagem: na maior parte das vezes, ela já é a resposta.

> [!atencao] Alerta com tolerância
>
> `up == 0` com `for: 5m` cobre reinícios normais. E, se são muitos alvos, avise pela **fração**: “mais de 20% das cópias sem resposta”.
