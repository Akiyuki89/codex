> [!definicao]
>
> Cada registro `A`, `AAAA` ou `CNAME` tem uma nuvem. **Laranja** (*Proxied*): o tráfego passa pela Cloudflare. **Cinza** (*DNS only*): a Cloudflare só conta onde fica o servidor, e o visitante vai direto.

> [!analogia] O amigo e o endereço da festa
>
> Você pergunta onde é a festa. No **cinza**, o amigo diz a rua e o número, e você vai sozinho. No **laranja**, ele diz "venha até mim que eu levo você", e o endereço da casa nunca é dito.

```animacao
amigo-leva-a-festa-cloudflare
```

## A diferença na prática

Imagine estes registros:

| Tipo | Nome | Conteúdo | Nuvem |
| --- | --- | --- | --- |
| A | `www` | `192.0.2.1` | Laranja |
| A | `ftp` | `192.0.2.1` | Cinza |

Quem pergunta por `www` recebe **um endereço da Cloudflare**. Quem pergunta por `ftp` recebe `192.0.2.1`, o endereço verdadeiro.

Vendo com um site real que usa a nuvem laranja, o da própria Cloudflare:

```bash
dig +short www.cloudflare.com
```

```text saída
104.16.123.96
104.16.124.96
```

Endereços que começam com `104.16` fazem parte das faixas publicadas pela empresa. São endereços da rede dela, e não o de um servidor escondido atrás.

## O que cada cor entrega

| | Laranja | Cinza |
| --- | --- | --- |
| Esconde o servidor | Sim | Não |
| Cache, firewall, regras | Sim | Não |
| Cadeado da Cloudflare | Sim | Não. Vale o do seu servidor |
| Tempo de vida do registro | Automático, 300 segundos | Você escolhe |
| Estatísticas de visitas | Sim | Só as consultas de DNS |

## Qual cor usar

```ramos
Laranja ou cinza?
Site, API ou loja, pela porta 80 ou 443 -> Laranja
Servidor de e-mail -> Cinza
SSH, FTP, jogo ou banco de dados -> Cinza, ou Tunnel e Spectrum
Verificação pedida por outro serviço -> Cinza
Ainda estou testando a mudança -> Cinza, e laranja depois
```

A Cloudflare laranja atende tráfego de sites, em uma lista curta de portas: 80, 443, 8080, 8443 e mais algumas. Uma conexão SSH na porta 22 bate em uma parede.

## O detalhe que entrega o endereço

Muita gente deixa `www` laranja e, para o e-mail funcionar, cria `mail` **cinza com o mesmo IP**. Quem consulta `mail` descobre o servidor e pode atacá-lo direto.

```diff
- A  www   192.0.2.1  laranja
- A  mail  192.0.2.1  cinza    (o mesmo servidor!)
+ A  www   192.0.2.1  laranja
+ A  mail  192.0.2.9  cinza    (outro servidor, só de e-mail)
```

Melhor ainda: use um serviço de e-mail pronto. Mais formas de se proteger em [Esconder o IP da origem](/conceitos/esconder-o-ip-da-origem).

> [!nao] Deixar cinza "porque deu erro" e esquecer
>
> A nuvem cinza desliga proteção, cache e regras daquele nome. Serve para testar. Descubra o erro e volte ao laranja.

> [!atencao] Enquanto a zona está pendente, tudo é cinza
>
> A nuvem pode até aparecer laranja na tela. Antes de o domínio ficar **Active**, a Cloudflare responde com o endereço verdadeiro. A proteção começa junto com a ativação.
