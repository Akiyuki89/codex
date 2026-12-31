> [!definicao]
>
> Um **preview** é um deploy fora da vitrine. **Promover** é pôr um deploy na vitrine. **Rollback** é devolver à vitrine o que estava antes.

> [!analogia] O pão na estante
>
> A padaria assa **fornadas numeradas**. Só uma fica no balcão. As outras esperam na estante, prontas. Queimou a de hoje? A de ontem vai para o balcão, sem acender o forno.

```animacao
fornadas-na-estante-vercel
```

## O preview de uma branch

```bash
git switch -c titulo-novo
git commit -am "Muda o título"
git push -u origin titulo-novo
```

A Vercel cria dois endereços: um **do deploy**, que nunca muda, e um **da branch**, que acompanha os próximos pushes. Mande o segundo para quem vai aprovar.

## "O preview pede login"

Previews nascem protegidos: só quem é do time entra. Para mostrar a um cliente, crie um link de compartilhamento no próprio preview, ou ajuste em **Settings**, **Deployment Protection**. A proteção por senha é um extra pago do plano Pro.

## Voltar

1. Na página do projeto, ache o quadro **Production Deployment**.
2. Clique em **Instant Rollback**.
3. Confira para qual deploy vai voltar e confirme.

Pelo terminal:

```bash
vercel rollback <endereço-do-deploy>
```

| Plano | Para onde dá para voltar |
| --- | --- |
| Hobby | O deploy de produção imediatamente anterior |
| Pro | Qualquer um que já esteve em produção |

## Depois do rollback

A Vercel para de colocar os novos deploys da `main` no domínio sozinha, para o defeito não voltar. Consertou? **Promova** o deploy novo, e o automático volta ao normal.

```bash
vercel promote <endereço-do-deploy>
```

## O que volta junto

| Volta | Não volta |
| --- | --- |
| Código e páginas | Dados do banco |
| Variáveis como eram naquele deploy | Mudanças em serviços de fora |
| Cron daquela versão | E-mail já enviado |

> [!sim] Promova o que você testou
>
> Promover um preview põe no ar exatamente o que foi aprovado.

> [!nao] Confiar que rollback resolve migração
>
> Se o deploy novo apagou uma coluna, o código velho volta e não encontra a coluna.

> [!atencao] Variável velha volta também
>
> O deploy antigo tem os valores daquela época. Trocou uma senha depois disso? O site volta com a senha morta.
