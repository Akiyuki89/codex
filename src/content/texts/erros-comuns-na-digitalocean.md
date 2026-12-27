> [!definicao]
>
> Diante de um erro, o que mais custa tempo é **mexer em tudo ao mesmo tempo**. Este artigo dá uma **ordem** para investigar e reúne os tropeços que mais aparecem em cada serviço.

> [!analogia] A lista do piloto
>
> Quando acende uma luz vermelha, o piloto não aperta botões ao acaso. Pega a **lista**, lê em voz alta e segue a ordem. Cada item riscado é um problema que **não é**. No fim, sobra o que é.

```animacao
lista-do-piloto-digitalocean
```

## A ordem

```bash
# 1. o nome aponta para onde devia?
dig +short quiosque.example.com

# 2. a porta responde?
nc -zv 203.0.113.10 443

# 3. o que o servidor devolve?
curl -svo /dev/null https://quiosque.example.com/saude

# 4. a máquina está viva? (dentro dela)
uptime && df -h && free -m

# 5. o programa está rodando, e o que reclama?
systemctl status quiosque
journalctl -u quiosque -n 50 --no-pager
```

E a pergunta que resolve metade dos casos: **o que mudou?** Um deploy, uma regra de firewall, um certificado, o cartão de crédito. Veja também a página de status da DigitalOcean.

## O que a mensagem quer dizer

| Mensagem | Tradução | Olhe |
| --- | --- | --- |
| `Connection timed out` | Ninguém atendeu | [Firewall](/conceitos/cloud-firewalls), máquina desligada, IP errado |
| `Connection refused` | A máquina atendeu, a porta está fechada | O programa parou ou ouve em outra porta |
| `Permission denied (publickey)` | Chave ou usuário errado | [Chaves SSH](/conceitos/chaves-ssh-na-digitalocean) |
| `502` | A entrada não conseguiu falar com o programa | Porta, `127.0.0.1` no lugar de `0.0.0.0` |
| `503` | Ninguém saudável para atender | Teste de saúde |
| `504` | O programa demorou demais | Consulta lenta, serviço de fora parado |
| `401` e `403` na API | Token inválido; token sem permissão | [Escopos](/conceitos/tokens-da-digitalocean) |
| `429` na API | Pedidos demais | [Limites](/conceitos/limites-da-digitalocean) |
| `422` na API | Pedido com campo errado | Tamanho que não existe na região, nome repetido |

## Por serviço

**Droplet**

| Sintoma | Causa provável |
| --- | --- |
| Lento em alguns horários | Memória no fim ou CPU compartilhada |
| Parou de gravar | Disco cheio: `df -h` e `df -i` |
| Docker abriu porta que o `ufw` fechava | O Docker escreve regras antes dele; use o [Cloud Firewall](/conceitos/cloud-firewalls) |
| E-mail não sai | Portas de SMTP bloqueadas |

**App Platform**

| Sintoma | Causa provável |
| --- | --- |
| Construiu e não subiu | O programa ouve em porta diferente de `http_port` |
| Arquivos sumiram | O disco é apagado a cada publicação |
| `404` só em `/api` | O prefixo é [cortado por padrão](/conceitos/dominios-e-rede-no-app-platform) |
| Variável vazia no site | Faltou o escopo de construção |

**Banco**

| Sintoma | Causa provável |
| --- | --- |
| Sem resposta | Seu IP não está nas [fontes confiáveis](/conceitos/conectar-ao-banco-na-digitalocean) |
| `too many connections` | Falta um [pool](/conceitos/pool-de-conexoes-na-digitalocean) |
| Erro de certificado | Falta `sslmode=require` ou o certificado da DigitalOcean |

**DOKS**

| Sintoma | Causa provável |
| --- | --- |
| `ImagePullBackOff` | O cluster não está ligado ao [registro](/conceitos/container-registry-da-digitalocean) |
| `Pending` | Não há nó com espaço, ou o disco está preso a outro nó |
| Endereço em `<pending>` | O [balanceador](/conceitos/trafego-no-doks) ainda está nascendo, ou bateu no limite |

**Spaces**

| Sintoma | Causa provável |
| --- | --- |
| `403` no navegador | Arquivo privado ou [CORS](/conceitos/acesso-ao-spaces) |
| Foto velha continua aparecendo | [Cache da CDN](/conceitos/cdn-do-spaces) |

## Pedir ajuda bem

Um chamado que se resolve rápido traz: o **ID** do recurso, a região, a hora em UTC, o que você esperava, o que aconteceu, a mensagem **em texto** e o que já testou. Nunca mande senha nem token.

> [!sim] Anote o que resolveu
>
> Um arquivo com data, sintoma e saída vira o manual mais útil do time. O mesmo erro volta, quase sempre com outra pessoa de plantão.

> [!nao] Abrir o firewall para tudo “só para testar”
>
> O teste funciona, todo mundo vai almoçar, e a porta fica aberta por meses. Libere só o seu IP e tire no fim.

> [!atencao] Reiniciar apaga pistas
>
> O programa volta, e a causa também. Antes de reiniciar, guarde os registros e a saída de `ps aux` e `free -m`.
