> [!definicao]
>
> O **Cloudflare Registrar** é a loja de domínios da Cloudflare. Ela cobra o que o dono da terminação cobra dela, sem acrescentar lucro.

> [!analogia] A cooperativa de compras
>
> O mercado compra por 10 e vende por 15. A **cooperativa** compra por 10 e repassa por 10. Em troca, você é sócio: combina de fazer as compras **por lá**.

```animacao
cooperativa-de-dominios-cloudflare
```

## O que é registrar um domínio

Ninguém compra um domínio para sempre. Você **aluga por ano**, e renova. Três papéis participam:

| Papel | Quem é |
| --- | --- |
| **Registro** | Cuida da terminação inteira. A Verisign cuida do `.com` |
| **Registrador** | A loja onde você compra. Aqui, a Cloudflare |
| **Registrante** | Você, o dono |

## O truque do primeiro ano

Muitas lojas vendem o primeiro ano por quase nada e cobram caro na renovação. Na Cloudflare, o preço da compra e o da renovação seguem a mesma regra: o custo do registro, mais a taxa da ICANN, a organização que coordena os nomes. Quando o registro sobe o preço, o seu sobe junto.

Em dezembro de 2026, a página da empresa anunciava domínios a partir de US$ 7,85 por ano. O valor exato depende da terminação, e a busca mostra antes de você pagar.

## As duas condições

**1. O DNS tem de ser o da Cloudflare.** Enquanto o domínio estiver registrado lá, os nameservers não podem ser trocados. Quer outro DNS? Primeiro transfira o domínio para outro registrador.

**2. Nem toda terminação está à venda.** São mais de 400, entre elas `.com`, `.net`, `.org`, `.dev` e `.app`. As terminações `.br` **não apareciam na lista** consultada em dezembro de 2026. Para um `.com.br`, registre no **Registro.br** e use a Cloudflare só como DNS. Tudo nesta trilha funciona igual.

Nomes com acento, como `pão.com`, também não são aceitos.

## Comprando

**Register domains**

```fluxo
Confirme o e-mail da sua conta antes
Busque o nome desejado
Selecione Purchase e escolha por quantos anos
Preencha os dados de contato, verdadeiros e sem acento
Pague
Clique no link de verificação que chega por e-mail
```

O último passo não é enfeite. A regra internacional exige um e-mail verificado do dono. Sem isso, o domínio é **suspenso** e o site sai do ar, dias depois da compra, sem ninguém entender.

## O que vem junto

- **Seus dados escondidos** na consulta pública (WHOIS), sem custo, quando a terminação permite.
- **Renovação automática** ligada, com a primeira tentativa cerca de 30 dias antes do fim.
- **DNSSEC** em um clique, porque a loja e o DNS são a mesma casa. Veja [DNSSEC](/conceitos/dnssec).
- **Trava** contra transferência sem autorização.

## Vale a pena?

```ramos
Onde registro?
.com.br ou outro .br -> Registro.br
.com, .dev, .app e vou usar a Cloudflare -> Cloudflare Registrar
Preciso de outro DNS -> Outro registrador
Quero telefone para reclamar -> Outro registrador
```

> [!sim] Cartão com folga na validade
>
> A renovação falha se o cartão vencer. Coloque um segundo meio de pagamento e um lembrete na agenda.

> [!nao] Registrar no nome do sobrinho que fez o site
>
> Quem está no contato é o dono. Coloque a empresa, com um e-mail que continue existindo quando as pessoas mudarem.

> [!atencao] Domínio vencido não volta fácil
>
> Depois do vencimento há um prazo curto de resgate, com taxa alta. Passado o prazo, qualquer pessoa pode registrar, e existem robôs esperando por isso.
