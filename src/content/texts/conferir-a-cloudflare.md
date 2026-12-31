> [!definicao]
>
> Conferir é fazer três perguntas, nesta ordem: **quem responde pelo domínio**, **quem atende o pedido** e **o cadeado está certo**. Cada uma tem um comando.

> [!analogia] O encanador antes de ir embora
>
> O serviço acabou, e ele não guarda as ferramentas ainda. Abre a **torneira**, olha debaixo da **pia** e dá **descarga**. Três testes de um minuto que evitam um chamado à noite.

```animacao
teste-do-encanador-cloudflare
```

## 1. Quem responde pelo domínio

```bash
dig +short NS cloudflare.com
```

```text saída
ns3.cloudflare.com.
ns4.cloudflare.com.
ns5.cloudflare.com.
ns6.cloudflare.com.
ns7.cloudflare.com.
```

No seu domínio, devem aparecer os dois nomes que você colou no registrador, terminados em `ns.cloudflare.com`. Os da própria Cloudflare são diferentes, como se vê.

Sem o `dig`? No Windows, use `nslookup -type=ns exemplo.com.br`.

## 2. Quem atende o pedido

```bash
curl -sI https://www.cloudflare.com
```

```text linhas que importam (o cf-ray muda a cada pedido)
HTTP/2 200 
server: cloudflare
cf-ray: 230b030023ae2822-SJC
```

| Etiqueta | O que prova |
| --- | --- |
| `server: cloudflare` | A resposta saiu da rede dela |
| `cf-ray` | O número do pedido e o data center. Aqui, um valor de exemplo |

No navegador: aperte `F12`, abra a aba **Rede**, recarregue e clique na primeira linha. As mesmas etiquetas estão lá.

Não apareceu nenhuma das duas? O registro está com a nuvem cinza, ou o seu computador ainda usa a resposta antiga do DNS.

## 3. O cadeado

```bash
curl -sIL http://www.cloudflare.com
```

```text o caminho até a página
HTTP/1.1 301 Moved Permanently
Location: https://www.cloudflare.com/
HTTP/2 200 
```

O pedido entrou por `http`, sem cadeado, recebeu um **301** ("mudou de endereço") e terminou em `https`, com **200** ("aqui está"). É o que você quer no seu site.

## A página técnica

Abra `https://exemplo.com.br/cdn-cgi/trace` no seu domínio. Se ela existir, a Cloudflare está na frente. Alguns campos úteis:

| Campo | Exemplo | Significa |
| --- | --- | --- |
| `colo` | `SJC` | O data center que atendeu |
| `http` | `http/3` | A versão do HTTP |
| `tls` | `TLSv1.3` | A versão do cadeado |
| `warp` | `off` | Se você usa o aplicativo da Cloudflare |

Esses valores são exemplos. A página também mostra o **seu** endereço de internet, então não a publique em foto de tela.

## A lista de quem acabou de mudar

- [ ] A raiz e o `www` abrem
- [ ] O login funciona, e o formulário envia
- [ ] O carrinho de compras não mostra dados de outra pessoa
- [ ] Mandei um e-mail **para** o domínio, e chegou
- [ ] Mandei um e-mail **do** domínio, e não caiu em spam
- [ ] O registro do servidor mostra o endereço dos visitantes

```ramos
Algo falhou?
Não abre em lugar nenhum -> Confira os registros de DNS
Muitos redirecionamentos -> Modo do SSL/TLS
Erro 52x -> A Cloudflare não alcança o servidor
Só o e-mail parou -> Registros MX
Só para mim está errado -> Cache de DNS do seu computador
```

> [!sim] Teste de outra rede
>
> Use o celular, com o Wi-Fi desligado. O seu computador guarda respostas antigas e pode enganar você.

> [!nao] Testar só a página inicial
>
> Ela é a mais simples do site. O que costuma quebrar é o login, o envio de arquivo e o painel administrativo.

> [!atencao] Um comando ignora o DNS do seu computador
>
> `curl --resolve exemplo.com.br:443:192.0.2.1 https://exemplo.com.br` força o endereço. Serve para comparar "direto na origem" com "passando pela Cloudflare" e descobrir de que lado está o problema.
