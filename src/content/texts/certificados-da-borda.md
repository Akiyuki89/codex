> [!definicao]
>
> O **certificado de borda** é o que a Cloudflare mostra ao navegador na primeira viagem. O pacote grátis se chama **Universal SSL**.

> [!analogia] O crachá do funcionário da portaria
>
> O porteiro usa um crachá com o nome do **seu prédio**, feito pela administração. Você não encomendou nem paga. Ele vale para a **entrada e os blocos**. A salinha dentro do bloco C não está no crachá.

```animacao
cracha-da-portaria-cloudflare
```

## O que está escrito nele

Qualquer certificado é público. Veja o de um site da própria Cloudflare:

```bash
openssl s_client -connect www.cloudflare.com:443 </dev/null 2>/dev/null \
  | openssl x509 -noout -issuer -dates -ext subjectAltName
```

```text saída (o emissor e as datas mudam a cada renovação)
issuer=C=US, O=Let's Encrypt, CN=YE1
notBefore=Dec 30 08:01:25 2026 GMT
notAfter=Mar 30 08:01:24 2027 GMT
X509v3 Subject Alternative Name: 
    DNS:blog.api.www.cloudflare.com, DNS:www.cloudflare.com
```

| Campo | Significa |
| --- | --- |
| `issuer` | Quem emitiu. Uma empresa em que os navegadores confiam |
| `notBefore`, `notAfter` | De quando até quando vale |
| `Subject Alternative Name` | A lista de nomes cobertos |

O navegador confere os três. Se o nome digitado não está na lista, ele mostra a tela vermelha.

## Quando ele chega

**Universal SSL em domínio novo**

```fluxo
A zona fica Active
A Cloudflare prova à emissora que controla o DNS
O certificado sai, entre 15 minutos e 24 horas
Aparece como Active em SSL/TLS, Edge Certificates
Renova sozinho, para sempre
```

Se o site já tem visitantes, **não ligue a nuvem laranja antes** do *Active*. No intervalo, os visitantes veem um erro. O roteiro completo está em [Entrar sem derrubar](/conceitos/entrar-na-cloudflare-sem-derrubar).

## O limite de um andar

| Endereço | Coberto pelo grátis? |
| --- | --- |
| `exemplo.com.br` | Sim |
| `www.exemplo.com.br` | Sim |
| `loja.exemplo.com.br` | Sim |
| `api.loja.exemplo.com.br` | **Não** |
| `www.loja.exemplo.com.br` | **Não** |

A lista do certificado tem `exemplo.com.br` e `*.exemplo.com.br`, e o asterisco vale por **uma palavra só**. O erro típico no segundo andar é `ERR_SSL_VERSION_OR_CIPHER_MISMATCH`, que não ajuda ninguém a adivinhar a causa.

Dois consertos: renomear para `api-loja.exemplo.com.br`, ou contratar os [certificados avançados](/conceitos/certificados-avancados-na-cloudflare).

## Grátis é pior?

Não. A proteção é a mesma dos pagos. O certificado grátis é do tipo **DV**, que prova o controle do domínio. Os tipos **OV** e **EV** também verificam a empresa, e os navegadores pararam de mostrar essa diferença na barra.

O que o Universal não deixa é escolher: a emissora, a validade e os nomes são decididos pela Cloudflare.

## Existe um reserva

Para cada certificado, a Cloudflare guarda outro, de uma emissora diferente e com outra chave. Se o principal for cancelado às pressas, o reserva entra sozinho. Você não precisa fazer nada, e é bom saber que ele aparece na lista como *backup*.

> [!nao] Desligar o Universal SSL "porque tenho o meu"
>
> O seu, no servidor, serve para a segunda viagem. Sem o de borda, nenhum visitante entra.

> [!atencao] Todo certificado vira notícia pública
>
> As emissoras registram tudo em listas abertas (*Certificate Transparency*). Quem cria `projeto-secreto.exemplo.com.br` com certificado próprio está publicando o nome. O asterisco evita isso, porque só `*.exemplo.com.br` aparece.
