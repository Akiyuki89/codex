> [!definicao]
>
> **Always Use HTTPS** é um botão que redireciona quem chega sem cadeado. **HSTS** é uma etiqueta que diz ao navegador: "por tantos meses, só fale comigo com cadeado".

> [!analogia] O portão e a tatuagem
>
> O primeiro é uma placa no portão antigo: **"entrada pela rua de trás"**. Toda vez você lê e dá a volta. O segundo é escrever isso na sua mão com **tinta permanente**: você nem passa pelo portão antigo. Só confira o endereço antes de tatuar.

```animacao
placa-e-tatuagem-cloudflare
```

## Por que existe pedido sem cadeado

Quem digita `exemplo.com.br` não digita `https`. Links antigos também começam com `http`. Esse primeiro pedido viaja aberto, e um golpista na rede do café pode respondê-lo no lugar do seu site.

## Botão 1: Always Use HTTPS

**SSL/TLS, Edge Certificates**

```fluxo
Confira que o modo não está em Off
Ligue Always Use HTTPS
Teste com um endereço http
```

O resultado, em um site que já faz isso:

```bash
curl -sI http://www.cloudflare.com
```

```text as linhas que interessam
HTTP/1.1 301 Moved Permanently
Location: https://www.cloudflare.com/
```

O **301** diz "mudou para sempre". O navegador obedece e repete o pedido no endereço de `Location`.

Um cuidado: se o **servidor** também redireciona, deixe só um dos dois trabalhando. A documentação recomenda fazer na Cloudflare e tirar da origem.

## Botão 2: HSTS

A etiqueta tem esta cara:

```bash
curl -sI https://www.cloudflare.com
```

```text uma das linhas
strict-transport-security: max-age=31536000; includeSubDomains
```

| Pedaço | Significa |
| --- | --- |
| `max-age=31536000` | Lembre por 31.536.000 segundos, que é um ano |
| `includeSubDomains` | Vale para todos os subdomínios |
| `preload` | Peço para entrar na lista que já vem dentro dos navegadores |

Depois de ver essa etiqueta uma vez, o navegador troca `http` por `https` **antes** de sair da sua máquina. E tira o botão "continuar mesmo assim" da tela de erro de certificado.

## O lado perigoso

O navegador **decorou**. Se o HTTPS do site quebrar, o visitante não tem por onde entrar, e você não consegue mandar esquecer: ele nem chega até você para ouvir.

Com HSTS ligado, estas ações passam a derrubar o site:

- colocar um nome na nuvem cinza sem certificado próprio no servidor
- pausar a Cloudflare
- sair da Cloudflare sem ter certificado
- criar um subdomínio que só fala `http`, se você marcou `includeSubDomains`

## Suba a escada devagar

**HSTS com calma**

```fluxo
Always Use HTTPS ligado, semanas sem reclamação
HSTS com o menor tempo, 1 mês, sem subdomínios
Confira TODOS os subdomínios, até a impressora
Ligue includeSubDomains
Aumente para 6 ou 12 meses
Preload: só se tiver certeza de que é para sempre
```

O `preload` coloca o seu nome dentro do código dos navegadores. Sair da lista leva meses, porque depende de cada pessoa atualizar.

## Página com cadeado quebrado

Se a página abre em `https` e pede uma foto em `http`, o navegador reclama de **conteúdo misto**. O botão **Automatic HTTPS Rewrites**, na mesma tela, corrige os endereços que puder. O conserto de verdade é trocar no seu código.

> [!sim] Exija o cadeado no cookie também
>
> Marque os cookies de login como `Secure`. Assim eles nunca viajam sem proteção. Veja [cookies e sessões](/conceitos/cookies-e-sessoes).

> [!nao] Ligar HSTS com preload no primeiro dia
>
> É a tatuagem no rosto. Se um sistema interno esquecido só fala `http`, ele para, e não há botão de desfazer.

> [!atencao] Desligar é colocar zero
>
> Para desativar, mude o *Max Age* para **0** e **deixe assim** por meses. Quem visitar recebe o zero e esquece. Quem não visitar continua lembrando até o prazo antigo acabar.
