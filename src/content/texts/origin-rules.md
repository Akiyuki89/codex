> [!definicao]
>
> As **Origin Rules** mudam **para onde** a Cloudflare leva o pedido depois de recebê-lo: outra **porta** e, no plano Enterprise, outro **servidor**.

> [!analogia] A entrada de serviço
>
> O cliente entra sempre pela **porta da frente**. Lá dentro, o recepcionista manda uns para o **balcão 3** e outros para o **balcão 8**. O cliente não precisa saber os números, nem dar a volta no prédio.

```animacao
balcoes-do-predio-cloudflare
```

## O problema

Você tem uma máquina só. O site roda na porta `443` e um painel de relatórios na `8444`. Ninguém quer digitar `:8444` no endereço, e a Cloudflare só aceita visitantes em algumas portas.

Com uma regra, o visitante usa `https://relatorios.exemplo.com.br`, sem número nenhum, e a borda entrega na porta certa.

```js predio.js
import http from "node:http";
const balcao = (porta, nome) =>
  http.createServer((q, r) => r.end(`${nome} (porta ${porta})\n`)).listen(porta, "127.0.0.1");

balcao(4772, "site");
balcao(4773, "relatorios");
http.createServer(async (q, r) => {
  const porta = q.headers.host.startsWith("relatorios.") ? 4773 : 4772; // a regra
  r.end(await (await fetch(`http://127.0.0.1:${porta}${q.url}`)).text());
}).listen(4771, "127.0.0.1");
```

```text o mesmo endereço de entrada, dois destinos
www.exemplo.com.br           -> site (porta 4772)
relatorios.exemplo.com.br    -> relatorios (porta 4773)
```

O programa acima é uma imitação de poucas linhas, para mostrar a ideia.

## O que cada plano pode mudar

Em dezembro de 2026:

| Ajuste | O que troca | Planos |
| --- | --- | --- |
| **Destination port** | A porta no seu servidor | Todos |
| **Host header** | O nome que o servidor recebe | Enterprise |
| **SNI** | O nome usado no cadeado com a origem | Enterprise |
| **DNS record** | O servidor de destino | Enterprise |

São 10 regras no Free, 25 no Pro, 50 no Business e 300 no Enterprise.

## Criando a regra de porta

Em **Rules > Overview > Create rule > Origin Rule**:

1. Filtro: `http.host eq "relatorios.exemplo.com.br"`.
2. Em **Destination Port**, escolha reescrever e digite `8444`.
3. Clique em **Deploy**.

Pela API, na fase `http_request_origin`:

```json regra.json
{
  "rules": [
    {
      "description": "Relatórios na porta 8444",
      "expression": "http.host eq \"relatorios.exemplo.com.br\"",
      "action": "route",
      "action_parameters": { "origin": { "port": 8444 } }
    }
  ]
}
```

Antes, confira duas coisas: o registro de DNS desse nome está na nuvem laranja, e o firewall do servidor aceita a porta `8444` vinda dos [IPs da Cloudflare](/conceitos/so-a-cloudflare-chega-na-origem).

## Dois servidores no mesmo site, sem Enterprise

O pedido clássico: `/blog` em um servidor e o resto em outro. Trocar o servidor pela regra é Enterprise. As saídas nos outros planos:

```ramos
/blog em outro servidor
Qual serve para você?
Pode mudar o endereço -> use blog.exemplo.com.br, que é um registro de DNS
Os dois na mesma máquina -> regra de porta por caminho
Precisa ser /blog mesmo -> um Worker que busca no outro servidor
O outro é um serviço de nuvem pública -> Cloud Connector, em todos os planos
Não quer abrir porta nenhuma -> Tunnel, que aceita vários destinos
```

O **Cloud Connector** é um tipo de regra pronto para mandar parte do tráfego a serviços de armazenamento, como o S3 e o Google Cloud Storage. O [Tunnel](/conceitos/cloudflare-tunnel) liga cada nome a uma porta local, sem expor a máquina.

## Quem trocar o destino, no Enterprise

Duas mudanças costumam andar juntas. Trocar o **DNS record** leva o pedido a outra máquina; trocar o **Host** diz a ela qual site mostrar. Só a primeira, e o servidor novo pode responder "não conheço este nome". Trocar o Host já muda o SNI junto.

> [!nao] Confundir com a porta do visitante
>
> A regra muda a porta **da borda para a origem**. Ela não faz a Cloudflare aceitar visitantes em qualquer porta. As que ela aceita estão em [nuvem laranja e nuvem cinza](/conceitos/nuvem-laranja-e-nuvem-cinza).

> [!atencao] Erro 521 ou 522 depois da regra
>
> Quase sempre a porta está certa na regra e fechada no servidor. Um `521` é recusa; um `522` é silêncio, típico de firewall. Veja [erros 520 a 526](/conceitos/erros-520-a-526).
