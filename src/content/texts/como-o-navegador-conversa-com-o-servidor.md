> [!definicao]
>
> Na web, o **cliente** pede e o **servidor** responde. O cliente costuma ser o navegador, mas também pode ser um aplicativo ou um programa no terminal. A língua dos dois é o [HTTP](/conceitos/http): um **pedido**, uma **resposta**, e a conversa acaba ali.

> [!analogia] O atendente que não lembra de ninguém
>
> Imagine um balcão com um atendente muito rápido e **sem memória**. Você pede, ele entrega e já esqueceu o seu rosto. Se voltar um minuto depois, precisa explicar tudo de novo. Ele também não sabe se quem preencheu o papel foi você ou outra pessoa com a sua caneta. Por isso, um bom atendente **confere o papel**, em vez de confiar na cara de quem entrega.

```animacao
atendente-sem-memoria-cy
```

## O endereço, pedaço por pedaço

Neste módulo usamos o portal de uma escola fictícia, montado em um Ubuntu 26.04 de teste. Este é um endereço dele:

```text
https://portal.escola.example/notas?ano=2026&busca=p%C3%A3o#topo
```

| Pedaço | Nome | O que diz |
| --- | --- | --- |
| `https` | Esquema | Como falar: com ou sem proteção |
| `portal.escola.example` | Domínio | Com quem falar |
| `/notas` | Caminho | O que você quer |
| `?ano=2026&busca=…` | Consulta | Detalhes do pedido |
| `#topo` | Fragmento | Um ponto da página. **Não sai do navegador** |

## Do Enter até a página

```fluxo
DNS: qual é o IP desse nome?
TCP: alô, pode falar?
TLS: prove quem é e combine o segredo
HTTP: o pedido
HTTP: a resposta
```

O `curl` mede cada etapa. Aqui, com tudo no mesmo computador, em segundos contados desde o começo:

```bash
curl -s -o /dev/null -w 'dns       %{time_namelookup}
conexão   %{time_connect}
tls       %{time_appconnect}
1º byte   %{time_starttransfer}
total     %{time_total}
' https://portal.escola.example/api/avisos
```

```text
dns       0.000209
conexão   0.000271
tls       0.004871
1º byte   0.005772
total     0.005816
```

## O pedido e a resposta, por dentro

Em HTTP/1.1, a conversa é texto que dá para ler. As linhas com `>` foram enviadas, e as com `<`, recebidas:

```text curl -v --http1.1 (resumido)
> GET /api/avisos HTTP/1.1
> Host: portal.escola.example
> User-Agent: curl/8.18.0
> Accept: */*
>
< HTTP/1.1 200 OK
< Content-Type: application/json; charset=utf-8
< Cache-Control: no-store
<
[{"id":1,"texto":"Reunião na sexta, às 19h"}]
```

A linha vazia separa os [cabeçalhos](/conceitos/cabecalhos-http) do conteúdo. O HTTP/2 e o HTTP/3 levam as mesmas ideias em formato binário, mais rápido. O HTTP/3 usa QUIC, sobre [UDP](/conceitos/tcp-e-udp).

## A falha de raiz: confiar no cliente

**Modelo mental.** O navegador está na mão de quem usa. Botão escondido, campo travado e conferência em JavaScript ajudam a pessoa honesta. Não impedem ninguém de enviar outra coisa, porque o pedido é só texto.

**Impacto.** Se o preço, o papel ou o dono do registro vêm do cliente e o servidor acredita, qualquer pessoa vira dona de qualquer coisa.

**Como aparece.** Pedidos que a tela nunca faria: um campo a mais, um valor fora da lista, um passo pulado.

**Como corrigir.** O servidor confere tudo de novo, a cada pedido:

- [ ] Quem está pedindo? Tem sessão válida?
- [ ] Pode fazer **isto**, com **este** registro?
- [ ] Os dados têm o tipo, o tamanho e os valores esperados?
- [ ] O que é importante, como o preço, veio do banco, e não do pedido?

> [!nao] Guardar segredo no código da página
>
> Chave de API, regra de desconto, endereço interno: tudo o que o navegador recebe pode ser lido por quem usa. Minificar dificulta a leitura, mas não esconde.

> [!atencao] O endereço fica anotado
>
> Pedimos de propósito uma página com um código na consulta, e o log do Nginx guardou `GET /redefinir?token=abc123`. O histórico do navegador também guarda. Segredo não vai na URL: vai no corpo de um `POST` ou em um cabeçalho. Quando não houver saída, como no link de redefinir senha, faça o código valer poucos minutos e uma única vez.
