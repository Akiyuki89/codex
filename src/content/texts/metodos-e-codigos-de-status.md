> [!definicao]
>
> Todo pedido HTTP começa com um **método**, que diz a intenção: ler, criar, trocar, apagar. Toda resposta começa com um **código de status**, três números que contam como terminou.

> [!analogia] O balcão da assistência técnica
>
> Você chega e diz o que quer: **ver** como está o conserto, **deixar** um aparelho, **trocar** uma peça ou **desistir** do serviço. O balcão responde sempre com um carimbo: “**pronto**”, “**mudamos de endereço**”, “**faltou o recibo**” ou “**a nossa máquina quebrou**”. No fim do dia, a gerente nem ouve as conversas. Ela conta os carimbos. Cem “faltou o recibo” em uma hora, da mesma pessoa, já é uma história.

```animacao
carimbos-da-assistencia-cy
```

## Os métodos

| Método | Intenção | Muda algo? | Repetir faz diferença? |
| --- | --- | --- | --- |
| `GET` | Ler | Não | Não |
| `HEAD` | Só os cabeçalhos | Não | Não |
| `POST` | Criar, enviar | Sim | **Sim** |
| `PUT` | Trocar por inteiro | Sim | Não |
| `PATCH` | Trocar uma parte | Sim | Depende |
| `DELETE` | Apagar | Sim | Não |
| `OPTIONS` | Perguntar o que pode | Não | Não |

Repetir sem mudar o resultado chama-se [idempotência](/conceitos/idempotencia).

> [!nao] Apagar ou alterar com GET
>
> Navegadores, robôs de busca e prévias de mensagem abrem links sozinhos. Um `GET /apagar?id=3` pode ser disparado sem ninguém clicar. Ele também escapa da proteção `SameSite=Lax` dos [cookies](/conceitos/cookies-e-sessoes).

## Os status, no portal da escola

Fizemos seis pedidos sem entrar na conta:

```text
GET /                    200
GET /antigo              301
GET /api/boletins/7      401
GET /nada                401
DELETE /api/avisos       401
POST /entrar             401
```

O `/nada` nem existe, e mesmo assim responde `401`. Sem saber quem é você, o portal não conta o que há lá dentro.

| Código | Em português |
| --- | --- |
| `200`, `201`, `204` | Deu certo; criei; deu certo e não há o que mostrar |
| `301`, `303`, `307` | Mudou de vez; vá ver ali com `GET`; vá ali com o mesmo método |
| `400`, `422` | Não entendi; entendi, mas o dado não serve |
| `401` | Não sei quem é você |
| `403` | Sei quem é você, e não pode |
| `404` | Não há nada aqui, ou não vou dizer que há |
| `405`, `429` | Esse método não; você pediu demais |
| `500`, `502`, `503` | Quebrei; quem está atrás de mim quebrou; agora não dá |

## O log contado por carimbo

No formato de log do nosso Nginx, a sétima coluna é o status:

```bash
awk '$7==401||$7==429{print $7,$1,$5}' /var/log/nginx/access.log | sort | uniq -c | sort -rn
```

```text parte da saída, no nosso teste
      6 429 127.0.0.1 /entrar
      4 401 127.0.0.1 /entrar
      2 401 127.0.0.1 /api/boletins/7
      1 401 127.0.0.1 /nada
```

| O que cresce | Hipótese |
| --- | --- |
| `401` em `/entrar` | Alguém testando senhas, ou um aplicativo com senha velha |
| `404` em caminhos variados | Alguém procurando páginas esquecidas, ou um link quebrado seu |
| `403` e `404` em registros numerados | Alguém tentando ver o que é dos outros |
| `5xx` depois de um pedido estranho | Entrada que o programa não tratou |

## A falha do 3xx: o redirecionamento aberto

**Modelo mental.** Depois do login, o site leva você “de volta para onde estava”, e o destino vem na própria URL. Se o site aceita qualquer destino, um link que começa com o **seu** domínio termina no site de outra pessoa.

**Impacto.** A vítima confere o começo do endereço, reconhece a escola e confia. É um reforço para golpes de *phishing*.

**Como aparece.** Respostas `3xx` com `Location` para domínios que não são seus, e parâmetros como `voltar` ou `next` com um endereço completo dentro.

**Como corrigir.** Escolha de uma lista, em vez de tentar limpar o texto:

```js
const volta = f.get("voltar") ?? "/";
const destino = ["/", "/notas", "/avisos"].includes(volta) ? volta : "/";
```

Testamos com um destino da lista e com um de fora:

```text
/notas                  → 303 https://portal.escola.example/notas
https://forum.example/  → 303 https://portal.escola.example/
```

> [!atencao] Erro bom é erro curto
>
> Um `500` com o caminho do arquivo e a consulta ao banco ensina demais a quem está de fora. Responda uma frase e um código de referência, e deixe o detalhe no log. No portal, um JSON quebrado devolve `{"erro":"pedido inválido","ref":"00202cc9"}`, e a mesma `ref` está no log com o motivo.
