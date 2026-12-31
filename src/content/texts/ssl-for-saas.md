> [!definicao]
>
> **SSL for SaaS**, hoje parte do **Cloudflare for SaaS**, permite que os seus clientes usem **o domínio deles** no seu sistema. A Cloudflare cuida do certificado e leva o tráfego até você.

> [!analogia] A cozinha que atende vários restaurantes
>
> A mesma cozinha prepara para dez marcas. Na sacola vai o nome **do restaurante do cliente**, e quem come nem sabe da cozinha. Cada marca só precisa avisar: "os pedidos da minha porta vão para lá".

```animacao
cozinha-de-varias-marcas-cloudflare
```

## Três jeitos de dar endereço ao cliente

| Jeito | Endereço | Trabalho |
| --- | --- | --- |
| Pasta | `sistema.com.br/padaria` | Nenhum |
| [Curinga](/conceitos/dominio-curinga) | `padaria.sistema.com.br` | Um registro de DNS |
| Domínio do cliente | `loja.padaria.com.br` | Este artigo |

O terceiro é o que as lojas virtuais e as plataformas de blog vendem no plano pago.

## Os nomes

| Termo | Significa |
| --- | --- |
| **Custom hostname** | O endereço do cliente, cadastrado por você |
| **Fallback origin** | Para onde vai o tráfego de todos eles |
| **CNAME target** | O nome para o qual o cliente aponta |

## Montando uma vez

**No seu domínio, sistema.com.br**

```fluxo
Ative Cloudflare for SaaS, em SSL/TLS, Custom Hostnames
Crie um registro laranja: origem.sistema.com.br para o seu servidor
Defina esse nome como Fallback Origin
Crie um CNAME laranja: clientes.sistema.com.br para a origem
Espere o estado Active
```

## A cada cliente novo

Você cadastra o endereço, pelo painel ou por programa:

```bash
curl "https://api.cloudflare.com/client/v4/zones/$ZONE_ID/custom_hostnames" \
  --header "Authorization: Bearer $CLOUDFLARE_API_TOKEN" \
  --json '{
    "hostname": "loja.padaria.com.br",
    "ssl": { "method": "http", "type": "dv" }
  }'
```

E pede ao cliente **uma linha** no DNS dele:

```text o que o cliente cria
loja.padaria.com.br   CNAME   clientes.sistema.com.br
```

Quando a linha aparece, a Cloudflare confere a posse, emite o certificado e começa a atender. O comando acima segue a documentação e pede uma conta para funcionar.

## Duas verificações

| Estado | O que confere |
| --- | --- |
| `status` | O endereço é mesmo deste cliente? |
| `ssl.status` | O certificado já saiu? |

Só anuncie "pronto" quando **os dois** estiverem `active`. Mostre isso na tela do seu sistema, porque o cliente erra o DNS com frequência e precisa ver em que passo parou.

## O seu programa

Todos chegam ao mesmo servidor. O que separa um do outro é a etiqueta `Host`:

```js loja.js
const clientes = new Map([
  ["loja.padaria.com.br", { nome: "Padaria da Lu", cor: "trigo" }],
  ["pedidos.mercado.com.br", { nome: "Mercado Sol", cor: "laranja" }],
]);

export function atender(host) {
  const cliente = clientes.get(host.toLowerCase());
  if (!cliente) return { status: 404, texto: "Endereço não cadastrado" };
  return { status: 200, texto: `Loja: ${cliente.nome}` };
}

for (const h of ["loja.padaria.com.br", "Pedidos.Mercado.com.br", "intruso.example"])
  console.log(h, "→", atender(h));
```

```bash
node loja.js
```

```text saída
loja.padaria.com.br → { status: 200, texto: 'Loja: Padaria da Lu' }
Pedidos.Mercado.com.br → { status: 200, texto: 'Loja: Mercado Sol' }
intruso.example → { status: 404, texto: 'Endereço não cadastrado' }
```

## Preço em dezembro de 2026

Nos planos Free, Pro e Business: **100 domínios incluídos**, US$ 0,10 por domínio adicional, até 50 mil. No Enterprise, sob contrato.

Para ativar, a Cloudflare pede uma forma de pagamento, mesmo que você fique nos cem primeiros.

Com 350 clientes: `(350 − 100) × 0,10 =` 25 dólares por mês.

## O que não dá

- **Raiz** do cliente (`padaria.com.br`, sem nada na frente) depende de o DNS dele [achatar o CNAME](/conceitos/cname-na-raiz-do-dominio). Do seu lado, o recurso para isso é só do Enterprise. Oriente a usar `www` ou `loja`.
- **Curinga** no domínio do cliente também é só Enterprise.

> [!sim] Remova quem cancelou
>
> Apague o *custom hostname* no mesmo dia. Além do custo, um endereço abandonado que ainda aponta para você é uma porta esquecida.

> [!nao] Confiar no `Host` para dar permissão
>
> Ele diz qual loja mostrar. Quem pode **administrar** a loja se decide pelo login.

> [!atencao] O cliente também usa Cloudflare?
>
> Funciona. Quando os dois lados estão nela, a sua zona cuida do endereço, e parte das configurações do cliente deixa de valer ali. Se algo parecer "ignorado" do lado dele, é esse o motivo.
