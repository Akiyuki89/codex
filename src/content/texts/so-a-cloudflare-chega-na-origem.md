> [!definicao]
>
> Fechar a origem é configurar o servidor para aceitar conexões **apenas da Cloudflare**. Quem tenta entrar direto pelo endereço numérico bate em uma parede.

> [!analogia] A casa de show
>
> Na frente há revista, ingresso e segurança. Atrás, a **porta da cozinha** está encostada. Quem sabe disso entra sem revista. Trancar a cozinha vale mais do que contratar outro segurança para a frente.

```animacao
porta-da-cozinha-cloudflare
```

## O buraco

O firewall, o limite de pedidos e a proteção contra ataques moram na Cloudflare. Se alguém fala direto com `192.0.2.10`, nada disso participa. E o endereço vaza de muitos jeitos: histórico de DNS, um registro cinza esquecido, um e-mail enviado pelo servidor.

## Os quatro cadeados

| | O que prova | Esforço | Plano |
| --- | --- | --- | --- |
| **1. Só os IPs dela** | O pedido saiu da rede da Cloudflare | Baixo | Todos |
| **2. Cabeçalho secreto** | O pedido passou por uma regra sua | Baixo | Todos |
| **3. Certificado de cliente** (AOP) | A Cloudflare mostrou um crachá | Médio | Todos |
| **4. Tunnel** | Não existe porta para bater | Médio | Todos |

## 1. Só os endereços dela

A Cloudflare publica a lista. No firewall do servidor, libere essas faixas nas portas 80 e 443, e feche para o resto:

```bash
curl -s https://www.cloudflare.com/ips-v4
```

```text as três primeiras
173.245.48.0/20
103.21.244.0/22
103.22.200.0/22
```

Um script para o `ufw`, o firewall comum do Ubuntu, que **mostra** os comandos antes de você rodar:

```bash
for faixa in $(curl -s https://www.cloudflare.com/ips-v4); do
  echo "ufw allow proto tcp from $faixa to any port 80,443"
done
```

```text as três primeiras linhas
ufw allow proto tcp from 173.245.48.0/20 to any port 80,443
ufw allow proto tcp from 103.21.244.0/22 to any port 80,443
ufw allow proto tcp from 103.22.200.0/22 to any port 80,443
```

Existe a mesma lista para IPv6, em `/ips-v6`. Libere o seu acesso por SSH **antes** de fechar o resto, ou você se tranca do lado de fora.

O limite deste cadeado: os endereços são **divididos entre todos os clientes**. Um mal-intencionado pode criar uma conta, apontar o domínio dele para o seu servidor e chegar pelos mesmos endereços. Por isso existem os próximos.

## 2. Um segredo na etiqueta

Uma [regra](/conceitos/mudar-cabecalhos-na-cloudflare) acrescenta uma etiqueta a todo pedido que vai à origem, e o servidor recusa quem chega sem ela:

```nginx dentro do server
if ($http_x_porta_secreta != "troque-por-um-texto-longo-e-aleatorio") {
    return 403;
}
```

Funciona bem com o modo Full (strict), que não deixa a etiqueta viajar aberta. Trate o texto como senha: troque de vez em quando.

## 3. O crachá da Cloudflare

**Authenticated Origin Pulls** (AOP) é [mTLS](/conceitos/mtls): os dois lados mostram certificado. O servidor passa a exigir o da Cloudflare.

```nginx no Nginx
ssl_client_certificate /etc/nginx/certs/cloudflare.crt;
ssl_verify_client on;
```

**Ordem que não derruba**

```fluxo
Modo Full (strict) funcionando
Baixe o certificado da documentação e instale no servidor
Use ssl_verify_client optional e recarregue
Ligue o AOP em SSL/TLS, Origin Server
Confira nos registros que o crachá está chegando
Troque optional por on
```

São três níveis:

| Nível | Certificado | Prova |
| --- | --- | --- |
| **Global** | Da Cloudflare, igual para todos os clientes | Veio da rede dela |
| **Por zona** | Seu | Veio do seu domínio |
| **Por endereço** | Seu, para um nome | Veio daquele nome |

O nível global tem o mesmo limite do filtro de IP. Com um certificado **seu**, só a sua zona entra.

## 4. Sem porta nenhuma

Com o [Tunnel](/conceitos/cloudflare-tunnel), o servidor abre a conversa de dentro para fora, e o firewall pode fechar **todas** as entradas. É o que a documentação classifica como muito seguro, e dispensa a manutenção da lista.

## Como conferir

De um computador qualquer, tente entrar pelos fundos:

```bash
curl -m 5 -k --resolve exemplo.com.br:443:192.0.2.10 https://exemplo.com.br
```

Você quer ver um tempo esgotado ou uma recusa. Se a página aparecer, a cozinha está aberta.

> [!sim] Combine dois
>
> Filtro de IP no firewall, que é barato e segura o volume, mais AOP por zona ou etiqueta secreta, que provam a identidade.

> [!nao] Confiar no visitante informado sem fechar a porta
>
> Com a origem aberta, qualquer um manda `CF-Connecting-IP: 1.2.3.4` e engana o seu limite de tentativas de login.

> [!atencao] A lista muda raramente, e muda
>
> Coloque a atualização das faixas em uma tarefa agendada, com aviso se algo diferente aparecer. Descobrir pela queda do site é pior.
