> [!definicao]
>
> Uma **plataforma de comércio eletrônico** já traz catálogo, carrinho, pagamento, frete, pedidos e impostos. Em PHP há muitas, das que se instalam em uma tarde às que exigem uma equipe.

> [!analogia] A barraca, a loja e o shopping
>
> Para vender pastel, uma barraca abre amanhã. A loja na rua pede contrato e reforma. O shopping pede **administração, elevador e segurança**. Abrir um shopping para vender pastel quebra o pasteleiro. E pôr cinquenta lojas dentro da barraca também não dá certo.

```animacao
barraca-loja-shopping-php
```

## Por que não fazer do zero

A lista que ninguém escreve no primeiro dia: variações de produto, estoque que não pode ficar negativo, cupom que não soma com promoção, frete por peso e região, pagamento recusado e tentado de novo, Pix que vence, nota fiscal, troca, devolução parcial, carrinho abandonado, e-mail de cada etapa, relatório para o contador.

Uma plataforma já resolveu a maior parte disso, e já errou onde você erraria.

## As opções

| | Base | Tamanho | Precisa de |
| --- | --- | --- | --- |
| **WooCommerce** | WordPress | pequena a média | alguém que conheça WordPress |
| **PrestaShop**, **OpenCart** | própria | pequena a média | pouca programação |
| **Magento Open Source** / Adobe Commerce | própria | grande | equipe e servidor fortes |
| **Shopware** | Symfony | média a grande | equipe em Symfony |
| **Sylius** | Symfony | sob medida | equipe em Symfony |
| **Bagisto**, **Lunar** | Laravel | sob medida | equipe em Laravel |

E as **alugadas**, como Shopify, Nuvemshop, VTEX e Tray: você não hospeda nada. Para muitas lojas é a escolha certa, e o PHP entra só para ligar a loja a outros sistemas.

## Como escolher

```ramos
O que é diferente no seu negócio?
Nada, só quero vender | loja alugada
Já tenho um site em WordPress | WooCommerce
A venda segue regras muito próprias | Sylius, Bagisto ou Lunar
Milhares de produtos, várias lojas e países | Magento ou Shopware
```

## Estender sem quebrar

Todas têm a mesma regra do WordPress: **não altere o núcleo**. Use os ganchos. No WooCommerce, um desconto de 10% para compras acima de R$ 200:

```php
add_action('woocommerce_cart_calculate_fees', function (WC_Cart $carrinho): void {
    if ($carrinho->get_subtotal() > 200) {
        $carrinho->add_fee('Desconto da casa', -$carrinho->get_subtotal() * 0.10);
    }
});
```

A regra em si deve ficar em uma função à parte, que você testa sem ligar a loja:

```php desconto.php
<?php

function descontoDaCasa(int $subtotal): int
{
    return $subtotal > 200_00 ? intdiv($subtotal, 10) : 0;
}

foreach ([199_99, 200_00, 200_01, 350_00] as $subtotal) {
    printf("%6d centavos: desconto de %d\n", $subtotal, descontoDaCasa($subtotal));
}
```

Rodando com `php desconto.php`:

```text saída
 19999 centavos: desconto de 0
 20000 centavos: desconto de 0
 20001 centavos: desconto de 2000
 35000 centavos: desconto de 3500
```

Os exemplos de plataforma deste artigo seguem a documentação e não foram executados: nenhuma dessas lojas foi instalada aqui.

## Pagamento

:::perigo
**Número de cartão nunca passa pelo seu servidor.** O cliente digita em um campo do provedor de pagamento, dentro da sua página ou na página dele, e você recebe só um código. Guardar cartão exige seguir o PCI DSS, uma norma longa e cara, e um vazamento acaba com a loja.
:::

O resto do cuidado:

- [ ] O valor cobrado é calculado **no servidor**, e nunca vem do formulário.
- [ ] “Pago” é o que o provedor avisa por [webhook](/conceitos/receber-webhooks-em-php), com assinatura conferida, e não a página de “obrigado”.
- [ ] O mesmo aviso pode chegar duas vezes: trate como um só.
- [ ] Toda tentativa tem um número único, para não cobrar em dobro.

## Estoque

Duas pessoas compram o último buquê no mesmo segundo. A conferência e a baixa precisam ser **uma operação só** no banco:

```sql
UPDATE produtos SET estoque = estoque - 1
WHERE id = 71 AND estoque >= 1;
```

Uma linha alterada: vendeu. Nenhuma: acabou. Plataformas maiores fazem uma **reserva** com prazo enquanto o cliente paga.

## Velocidade

Página de produto pode ir para o cache. **Carrinho, conta e pagamento, nunca**: seria mostrar o carrinho de um para outro. Imagens em formato moderno e tamanho certo costumam render mais que qualquer ajuste em PHP.

Teste antes das datas grandes. Dia das Mães, para uma floricultura, é o pico do ano.

## O que é da lei

No Brasil, a venda pela internet dá ao cliente **7 dias para desistir**, contados do recebimento, pelo artigo 49 do Código de Defesa do Consumidor. O decreto do comércio eletrônico (7.962/2013) pede CNPJ e endereço visíveis, resumo antes de fechar e um canal de atendimento. E os dados dos clientes seguem a LGPD.

> [!nao] Atualizar faz parte
>
> Lojas atraem ataques, porque ali passa dinheiro. Um golpe frequente troca o código da página de pagamento para copiar cartões. Atualize núcleo e plugins, limite quem entra no painel, exija segundo fator e vigie mudanças nos arquivos.

> [!atencao] O que fica
>
> Escolha pelo tamanho e pelo que é diferente no negócio. Estenda por ganchos. Cartão com o provedor, valor calculado no servidor, estoque baixado de uma vez.
