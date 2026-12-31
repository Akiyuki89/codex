> [!definicao]
>
> O **certificado de origem** (*Origin CA*) é emitido pela própria Cloudflare para instalar no seu servidor. Ele fecha a segunda viagem e permite usar o modo **Full (strict)**.

> [!analogia] O crachá interno da empresa
>
> O crachá da firma abre todas as portas **lá dentro**. No banco da esquina, ele não prova nada. Não é defeito: ele foi feito para ser conferido por um único porteiro.

```animacao
cracha-interno-cloudflare
```

## Origem ou Let's Encrypt?

Os dois são grátis e servem para o strict.

| | Origin CA | Let's Encrypt |
| --- | --- | --- |
| Quem confia | Só a Cloudflare | Todos os navegadores |
| Validade | Você escolhe, até 15 anos | Poucos meses, com renovação automática |
| Funciona com a nuvem cinza | Não | Sim |
| Precisa de um robô para renovar | Não | Sim |

```ramos
Qual instalar?
Todo o tráfego passa pela nuvem laranja -> Origin CA
Às vezes acesso o servidor direto, ou uso a cinza -> Let's Encrypt
A hospedagem já dá um certificado pronto -> Fique com ele
```

## Criando

**SSL/TLS, Origin Server**

```fluxo
Selecione Create Certificate
Deixe a Cloudflare gerar a chave
Confira os nomes: exemplo.com.br e *.exemplo.com.br
Escolha a validade
Copie o certificado para origem.pem
Copie a chave privada para origem.key
Só depois feche a tela
```

A **chave privada** é o segredo que faz o certificado funcionar. Depois de fechar a tela, ela não aparece nunca mais. Se perder, crie outro certificado.

## Instalando no Nginx

```nginx /etc/nginx/conf.d/exemplo.conf
server {
    listen 443 ssl;
    server_name exemplo.com.br www.exemplo.com.br;

    ssl_certificate     /etc/ssl/origem.pem;
    ssl_certificate_key /etc/ssl/origem.key;

    root /var/www/exemplo;
}
```

```bash
sudo chmod 600 /etc/ssl/origem.key
sudo nginx -t && sudo systemctl reload nginx
```

O `chmod 600` deixa a chave legível só para o administrador. O `nginx -t` confere a configuração **antes** de aplicar.

## Por que o navegador reclama

Dá para imitar a situação com uma autoridade inventada, feita com `openssl`:

```bash
# a autoridade, que só alguns conhecem
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes \
  -keyout ca.key -out ca.pem -days 3650 -subj "/CN=CA de brinquedo"
# o pedido do servidor, assinado por ela
openssl req -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes \
  -keyout origem.key -out pedido.csr -subj "/CN=exemplo.com.br" \
  -addext "subjectAltName=DNS:exemplo.com.br"
openssl x509 -req -in pedido.csr -CA ca.pem -CAkey ca.key \
  -days 365 -copy_extensions copy -out origem.pem
```

Quem **não conhece** a autoridade recusa. Quem conhece aceita:

```bash
curl --resolve exemplo.com.br:4351:127.0.0.1 https://exemplo.com.br:4351
curl --resolve exemplo.com.br:4351:127.0.0.1 --cacert ca.pem https://exemplo.com.br:4351
```

```text saída
curl: (60) SSL certificate OpenSSL verify result: unable to get local issuer certificate (20)
página da origem
```

O navegador é o primeiro caso. A Cloudflare é o segundo.

## Se der errado

| Erro | Causa |
| --- | --- |
| **525** | O aperto de mãos do TLS falhou. A porta 443 não fala HTTPS direito |
| **526** | O certificado foi recusado: vencido, com nome errado ou autoassinado |
| Alerta no navegador | Você está na nuvem cinza, ou com a Cloudflare pausada |

> [!sim] Anote o vencimento
>
> A Cloudflare **não avisa** quando o certificado de origem vai expirar. Coloque um lembrete na agenda da equipe, e não na sua.

> [!nao] Escolher 15 anos por comodidade
>
> Se a chave vazar, ela serve por 15 anos. Um ou dois, com lembrete, equilibram melhor.

> [!atencao] Pausar a Cloudflare vira susto
>
> Com o Origin CA instalado, a pausa ou a nuvem cinza mostram a tela vermelha a todos. Se você quer poder tirar a Cloudflare da frente em uma emergência, prefira um certificado que os navegadores aceitem.
