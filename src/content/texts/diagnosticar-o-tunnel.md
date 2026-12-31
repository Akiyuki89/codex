> [!definicao]
>
> O túnel tem **duas metades**: da Cloudflare até o `cloudflared`, e do `cloudflared` até o seu serviço. O número do erro diz **qual metade** quebrou. **1033** é a primeira. **502** é a segunda.

> [!analogia] O encanamento da casa
>
> Falta água na torneira. Antes de quebrar a parede, o encanador abre o **registro da rua**. Se ali tem água, o problema está **dentro de casa**. Um teste corta o trabalho pela metade.

```animacao
registro-da-rua-cloudflare
```

## Qual metade?

```ramos
O que aparece na tela?
Comece pelo código
Erro 1033 -> metade de fora: o cloudflared está parado ou sem saída
Erro 502 do túnel -> metade de dentro: serviço parado, porta ou protocolo errado
Erro 404 vazio -> a rota caiu na última regra; confira o nome
Tela de login do Access -> o túnel está bem; a política é que decide
Página em branco ou redirecionamento sem fim -> HTTP e HTTPS trocados no serviço
```

## O estado no painel

Em **Networking > Tunnels**, em dezembro de 2026:

| Estado | Quer dizer |
| --- | --- |
| **Healthy** | Quatro conexões ativas com a Cloudflare |
| **Degraded** | Funciona, mas alguma conexão caiu |
| **Down** | Já funcionou e agora está desligado |
| **Inactive** | Foi criado e nunca ligou |

Atenção: **Healthy não testa o seu site**. O túnel pode estar perfeito e o programa, morto.

## Provocando o 502

O túnel tenta `http://localhost:5141`. Veja o que ele encontraria em quatro situações, com o mesmo teste que você deve fazer **na máquina do túnel**:

```js bom.mjs
import http from "node:http";
http.createServer((q, r) => r.end("ok")).listen(5141, "127.0.0.1");
```

```text curl em cada caso
programa de pé                   código 200
porta errada                      erro 7: Failed to connect to 127.0.0.1 port 5149: Could not connect to server
http num serviço https           erro 52: Empty reply from server
https com certificado próprio    erro 60: SSL: certificate subject name 'app.exemplo.com.br' does not match target hostname '127.0.0.1'
```

| O que o curl disse | O conserto |
| --- | --- |
| Não conectou | Ligar o programa ou corrigir a porta na rota |
| Resposta vazia, ou código 400, num serviço HTTPS | Trocar `http://` por `https://` na rota |
| Certificado não reconhecido | Preencher *Origin Server Name* e a autoridade certificadora |

Se está em Docker, faça o teste **de dentro** da rede dos contêineres. Ali, `localhost` é o contêiner do túnel.

## Quando a metade de fora falha

O `cloudflared` precisa **sair** pela porta **7844** e resolver um nome no DNS. O registro dele conta qual dos dois falhou:

| No registro | Causa | O que fazer |
| --- | --- | --- |
| `error looking up Cloudflare edge IPs` | O DNS da rede não responde a esse tipo de consulta | Usar `1.1.1.1` nessa máquina |
| `Failed to dial a quic connection` | UDP na porta 7844 bloqueado | Liberar, ou usar `--protocol http2`, que vai por TCP |
| `DialContext error ... i/o timeout` | TCP também bloqueado | Falar com quem cuida do firewall |

## Os comandos úteis

| Quero | Comando |
| --- | --- |
| Ver o registro ao vivo | `journalctl -u cloudflared -f` |
| Registro mais falante | `--loglevel debug` |
| Conferir o arquivo de regras | `cloudflared tunnel ingress validate` |
| Saber que regra pega um endereço | `cloudflared tunnel ingress rule <endereço>` |
| Juntar tudo para o suporte | `cloudflared tunnel diag` |

O programa também abre uma página de números em `127.0.0.1:20241/metrics`, no formato do [Prometheus](/conceitos/metricas-do-prometheus), e `/ready` diz se há conexão ativa.

**Um roteiro de cinco minutos**

```fluxo
Leia o número do erro e escolha a metade
Veja o estado do túnel no painel
Na máquina do túnel, chame o serviço com curl
Leia as últimas linhas do registro
Mude uma coisa e teste de novo
```

> [!nao] O DNS do nome também conta
>
> Se você apagou e recriou o túnel, o registro `CNAME` pode apontar para o **número antigo**. O painel mostra o túnel novo saudável, e o site dá 1033. Apague o registro velho e recrie a rota.

> [!atencao] Debug mostra demais
>
> No nível *debug*, o registro inclui endereços e cabeçalhos dos pedidos. Ligue para investigar, copie o trecho e **volte ao normal**. Antes de mandar o arquivo a alguém, tire token, cookie e e-mail.
