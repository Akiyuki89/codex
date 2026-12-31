> [!definicao]
>
> Você diz à Square Cloud qual domínio quer, ela responde com os **registros DNS**, e você os cria onde comprou o domínio.

> [!analogia] Provar que a casa é sua
>
> Antes de instalar a placa com o seu nome, a prefeitura pede que você cole um **papel com um código** no portão. Só o dono conseguiria. Esse papel é o `TXT`.

```animacao
papel-no-portao-square
```

## Passo a passo

1. Registre o domínio na aplicação:

```bash
squarecloud app network domain www.exemplo.com
```

2. Na primeira vez, a resposta é `DOMAIN_NOT_VERIFIED`, com um registro `TXT`. Crie no seu DNS e rode o comando de novo.
3. Veja os registros que faltam:

```bash
squarecloud app network dns
```

4. Crie cada um exatamente como aparece:

| Tipo | Para quê |
| --- | --- |
| `CNAME` para `cname.squareweb.app` | Leva as visitas |
| `TXT` | Prova o dono e valida o certificado |

5. Espere. A conferência roda sozinha de tempos em tempos, e o HTTPS sai no final.

Pelo painel, o caminho é **Settings**, **Network**, **Custom domain**.

## www ou sem www

São dois nomes diferentes. Escolha **um** para a aplicação, de preferência o `www`, e redirecione o outro no serviço de DNS. A raiz, `exemplo.com`, muitas vezes não aceita `CNAME`.

## Conferir

```bash
dig +short CNAME www.exemplo.com
curl -I https://www.exemplo.com
```

A primeira linha deve mostrar `cname.squareweb.app.`.

## Depois que funcionou

Atualize o que cita o endereço antigo: `WEB_URL` na API, `VITE_API_URL` no front, com novo build.

> [!sim] Crie os registros no mesmo dia
>
> Passou de 24 horas sem validar, comece pelo passo 1.

> [!nao] Criar `CNAME` e `A` para o mesmo nome
>
> O DNS não aceita os dois juntos. Apague o antigo.

> [!atencao] Domínio de API também conta
>
> `api.exemplo.com` é o domínio da aplicação da API, e `www.exemplo.com`, o da aplicação do front. Cada aplicação tem o seu.
