> [!definicao]
>
> Um **túnel com nome** pertence à sua conta e tem uma **identidade fixa**. Você liga a ele quantos endereços quiser: `app.exemplo.com.br` vai para a porta 8080, `painel.exemplo.com.br` vai para a 3300. Reiniciou o servidor, o endereço continua o mesmo.

> [!analogia] A caixa postal
>
> Quem viaja muito aluga uma **caixa postal com número fixo**. As cartas chegam sempre no mesmo lugar, e o funcionário separa: conta de luz aqui, revista ali. Muda-se a casa, e o número da caixa continua.

```animacao
caixa-postal-cloudflare
```

## Dois jeitos de guardar a configuração

| | Pelo painel | Por arquivo |
| --- | --- | --- |
| Nome na documentação | *Remotely-managed* | *Locally-managed* |
| As regras ficam | Na Cloudflare | Em `config.yml`, no servidor |
| Para rodar, precisa de | Um **token** | Um arquivo de credencial |
| Bom para | Quase todo mundo | Quem guarda tudo em arquivo e revisa |

A documentação recomenda o primeiro para começar.

## Pelo painel

**Do zero ao site no ar**

```fluxo
Abra Networking > Tunnels e crie um túnel com um nome
Escolha o sistema do servidor e copie os comandos
Rode os comandos no servidor
Espere o estado Healthy
Na aba Routes, adicione app.exemplo.com.br para http://localhost:8080
```

A Cloudflare cria sozinha o registro de DNS, apontando para `<número-do-túnel>.cfargotunnel.com`. Esse nome só funciona de dentro da sua conta.

## Por arquivo

As regras moram na seção **ingress**. Cada uma tem um nome, às vezes um caminho, e o serviço de destino:

```yaml config.yml
tunnel: 6ff42ae2-765d-4adf-8112-31c55c1551ef
credentials-file: /etc/cloudflared/6ff42ae2-765d-4adf-8112-31c55c1551ef.json
ingress:
  - hostname: app.exemplo.com.br
    path: ^/api/
    service: http://localhost:9000
  - hostname: app.exemplo.com.br
    service: http://localhost:8080
  - hostname: painel.exemplo.com.br
    service: http://localhost:3300
  - service: http_status:404
```

O número acima é o exemplo da documentação. O `cloudflared` sabe **conferir** esse arquivo sem ligar para lugar nenhum. Esta saída é do programa de verdade, versão 2026.12.2:

```bash
cloudflared tunnel --config config.yml ingress validate
```

```text conferindo o arquivo
Validating rules from  config.yml
OK
```

E sabe dizer **qual regra** pega cada endereço:

```text cloudflared tunnel ingress rule <endereço>
https://app.exemplo.com.br/api/pedidos
   Matched rule #0
   service: http://localhost:9000
https://app.exemplo.com.br/
   Matched rule #1
   service: http://localhost:8080
https://painel.exemplo.com.br/
   Matched rule #2
   service: http://localhost:3300
https://outro.exemplo.com.br/
   Matched rule #3
   service: http_status:404
```

As regras contam a partir do zero. O endereço desconhecido caiu na última e recebe 404.

## O erro da última regra

A lista termina **sempre** com uma regra sem nome, que aceita o que sobrou. Sem ela, o programa se recusa a começar:

```text sem a última linha
Validating rules from  sem-final.yml
Validation failed: The last ingress rule must match all URLs (i.e. it should not have a hostname or path filter)
```

Outro erro comum é a **ordem**. Se a regra de `app.exemplo.com.br` sem caminho viesse antes da de `/api/`, ela pegaria tudo, e a API nunca seria chamada.

## Quando o serviço local usa HTTPS

Se o programa atende em `https://localhost:8443` com um certificado para `app.exemplo.com.br`, o `cloudflared` estranha: ele esperava um certificado de `localhost`. Preencha **Origin Server Name** com o nome do certificado. Evite a opção que desliga a conferência (`noTLSVerify`).

Na maioria dos casos, porém, `http://localhost` resolve: o trecho pela internet já está criptografado, e o último metro é dentro da mesma máquina.

> [!nao] Um túnel, muitos endereços
>
> Não é preciso um túnel por site. Em dezembro de 2026, cada conta aceita **1.000 túneis**, e um túnel do painel aceita milhares de endereços. Separe por **máquina** ou por **ambiente**, e não por site.

> [!atencao] O token vale como chave
>
> Com o token do túnel, qualquer pessoa roda uma cópia dele e passa a receber parte das suas visitas. Guarde num cofre de segredos, nunca no Git. Se vazar, gire o token no painel e reinicie as cópias.
