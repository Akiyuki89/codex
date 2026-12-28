> [!definicao]
>
> Uma **CDN** (*Content Delivery Network*, rede de entrega de conteúdo) guarda **cópias** dos seus arquivos em muitas cidades. O visitante recebe a cópia da cidade **mais próxima**, sem esperar a viagem até a região do bucket.

> [!analogia] A padaria e as bancas
>
> O pão é feito em **uma** padaria, longe. Todo dia, as **bancas** de cada bairro recebem uma leva. Você compra na esquina, em dois minutos. Só quando a banca não tem é que alguém busca na padaria, e já traz mais para os próximos.

```animacao
padaria-e-bancas-digitalocean
```

## Por que isso importa no Brasil

O bucket fica, por exemplo, em Nova York. Sem CDN, cada foto cruza o oceano. Com ela, a segunda pessoa a pedir a foto em São Paulo já a recebe de perto. Em 27/12/2026, a lista oficial de pontos da CDN inclui dezenas de cidades brasileiras, como São Paulo, Rio de Janeiro, Fortaleza, Recife e Porto Alegre.

## Ligar

```hcl cdn.tf
resource "digitalocean_cdn" "fotos" {
  origin           = digitalocean_spaces_bucket.fotos.bucket_domain_name
  ttl              = 3600
  custom_domain    = "fotos.example.com"
  certificate_name = digitalocean_certificate.quiosque.name
}
```

O mesmo arquivo passa a ter dois endereços:

| Endereço | Caminho |
| --- | --- |
| `quiosque-fotos.nyc3.digitaloceanspaces.com/coco.jpg` | Direto no bucket |
| `quiosque-fotos.nyc3.cdn.digitaloceanspaces.com/coco.jpg` | Pela CDN |

No site, use sempre o segundo, ou o seu domínio próprio.

## A validade da cópia

A cópia vale pelo **TTL**: uma hora, por padrão. Durante esse tempo, a CDN não pergunta ao bucket se algo mudou.

Há dois jeitos de publicar uma versão nova:

- **Trocar o nome**: `estilo.a1b2c3.css`. O nome novo nunca foi guardado, então chega na hora. As ferramentas de build já fazem isso.
- **Limpar a cópia** (*purge*):

```bash
doctl compute cdn list
doctl compute cdn flush ID_DA_CDN --files imagens/banner.jpg
```

## O que a CDN não faz

- Não guarda resposta de **link assinado**: cada pedido vai até o bucket, e a transferência pode ser cobrada em dobro.
- Não funciona com Cold Storage.
- Não acelera a sua **API**. Para isso, procure a CDN do [balanceador global](/conceitos/balanceadores-da-digitalocean) ou a do [App Platform](/conceitos/app-platform).
- Trata cada endereço como um arquivo: `foto.jpg?v=1` e `foto.jpg?v=2` são duas cópias.

> [!sim] Validade longa com nome único
>
> Arquivos com código no nome podem ter validade de um ano. O HTML, que aponta para eles, deve ter validade curta.

> [!nao] Conteúdo privado em bucket com CDN
>
> Arquivo público na CDN é público para o mundo e pode continuar lá depois de você apagar o original. Separe: um bucket para o público, outro para o privado.

> [!atencao] O teste que engana
>
> Você trocou a imagem, abriu o site e viu a antiga. Pode ser a CDN ou o cache do próprio navegador. Confira com `curl -I` no endereço e veja os cabeçalhos `age` e `last-modified`.
