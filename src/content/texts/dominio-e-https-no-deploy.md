> [!definicao]
>
> **Domínio** é o nome do site. **DNS** é a lista que traduz esse nome para o endereço da máquina. **HTTPS** é a conversa protegida, o cadeado do navegador.

> [!analogia] O nome na lista telefônica
>
> Comprar o domínio é **registrar um nome**. Mas a lista ainda não diz onde você mora. Você escreve o endereço ao lado do nome, a lista nova é distribuída, e só depois as cartas chegam. O cadeado é o **envelope lacrado**.

```animacao
nome-na-lista-deploys
```

## O passo a passo de sempre

**Do nome ao cadeado**

```fluxo
Compre o domínio em um registrador (Registro.br, Hostinger, outros)
Adicione o domínio no painel da plataforma
A plataforma mostra um ou dois registros DNS
Copie esses registros para o painel do registrador
Espere a propagação
A plataforma emite o certificado, e o cadeado aparece
```

## Os registros

| Registro | Diz | Exemplo |
| --- | --- | --- |
| **A** | Este nome mora neste número | `exemplo.com` → `203.0.113.10` |
| **CNAME** | Este nome é apelido daquele outro | `www.exemplo.com` → `recados.netlify.app` |
| **ALIAS** ou **ANAME** | Um apelido que funciona na raiz | `exemplo.com` → nome da plataforma |
| **TXT** | Um bilhete, usado para provar que o domínio é seu | Texto que a plataforma pede |

A **raiz** é o domínio sem nada na frente: `exemplo.com`. Pelas regras do DNS, a raiz não aceita CNAME. Por isso as plataformas pedem coisas diferentes para `exemplo.com` e `www.exemplo.com`.

## Um nome para cada parte

Com front e back separados, o costume é usar um subdomínio para cada um:

| Endereço | Aponta para |
| --- | --- |
| `recados.exemplo.com` | O front |
| `api.recados.exemplo.com` | A API |

Depois disso, atualize duas variáveis: `VITE_API_URL` no front e `WEB_URL` na API. Senão, o navegador bloqueia por [CORS](/conceitos/same-origin-policy-e-cors).

## Confira pelo terminal

```bash
dig +short www.exemplo.com
curl -I https://www.exemplo.com
```

O primeiro comando mostra para onde o nome aponta. O segundo mostra se o site responde com HTTPS.

> [!sim] Teste no endereço grátis primeiro
>
> Toda plataforma dá um endereço próprio. Só mexa no domínio quando o projeto estiver funcionando lá.

> [!nao] Apagar os registros MX
>
> Eles cuidam do **e-mail** do domínio. Mexa apenas nos registros do site.

> [!atencao] Propagação não é mágica
>
> Os servidores guardam a resposta antiga por um tempo, chamado **TTL**. Pode levar minutos ou até um dia. Se o `dig` já mostra o valor novo e o seu navegador não, o atraso está no seu computador ou na sua rede.
