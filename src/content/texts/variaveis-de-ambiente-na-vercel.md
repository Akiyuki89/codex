> [!definicao]
>
> As **variáveis de ambiente** da Vercel ficam no projeto e são entregues ao build e às funções. Cada uma vale para os ambientes que você marcar.

> [!analogia] O carimbo no pacote
>
> Quando o pacote sai do depósito, leva um **carimbo** com o preço do dia. Mudar a tabela na parede não muda os pacotes que já saíram. Só os próximos.

```animacao
carimbo-no-pacote-vercel
```

## Pelo painel

1. No projeto, abra **Settings** e depois **Environment Variables**.
2. Escreva o nome e o valor. Dá para colar um `.env` inteiro.
3. Escolha o tipo e marque os ambientes.
4. Publique de novo.

| Tipo | Use para |
| --- | --- |
| **Config** | O que pode ser lido depois: endereço, nome, opção |
| **Secret** | Senha, chave, token. Depois de salvo, o painel não mostra |

## Pelo terminal

```bash
vercel env add DATABASE_URL --environment production --type secret
vercel env list
vercel env pull
```

O `env add` pergunta o valor. Assim ele não fica gravado no histórico do terminal.

## Os três ambientes

| Ambiente | Quando vale |
| --- | --- |
| **Production** | Deploy da branch principal ou `vercel --prod` |
| **Preview** | As outras branches e `vercel` |
| **Development** | `vercel dev` e `vercel env pull` |

## "Está undefined"

```ramos
A variável veio vazia
Só no navegador -> falta o prefixo VITE_ ou NEXT_PUBLIC_
Só no preview -> ela está marcada só para Production
Em tudo, depois de criar -> falta publicar de novo
Só em casa -> rode vercel env pull
```

> [!sim] Ponha o banco de teste no Preview
>
> Dois valores para o mesmo nome, um por ambiente.

> [!nao] `NEXT_PUBLIC_DATABASE_URL`
>
> O prefixo escreve o valor no JavaScript. Quem abrir o código da página leva a senha do banco.

> [!atencao] Existe um teto
>
> A soma de todas as variáveis de um deploy vai até 64 KB. Um certificado cabe; um arquivo de dados, não.
