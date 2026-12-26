> [!definicao]
>
> Um **segredo** é um valor cifrado, guardado nas configurações do GitHub e entregue ao workflow só durante a execução.

> [!analogia] O envelope lacrado
>
> O cozinheiro recebe um envelope com a senha do cofre, usa e devolve. Ele não anota a senha na receita, que **todo mundo lê**.

## Criando e usando

```bash
gh secret set TOKEN_DO_REGISTRO                 # pede o valor sem mostrar
gh secret set TOKEN_DO_REGISTRO --env producao  # só para este ambiente
gh secret list                                  # nomes, nunca valores
```

```yaml
- name: Publicar o pacote
  env:
    NODE_AUTH_TOKEN: ${{ secrets.TOKEN_DO_REGISTRO }}
  run: npm publish
```

| Nível | Quem usa |
| --- | --- |
| Organização | Os repositórios escolhidos |
| Repositório | Todos os workflows dele |
| **Environment** | Só o job daquele ambiente, depois da aprovação |

```animacao
envelope-lacrado
```

## Onde a máscara falha

O GitHub troca o segredo por `***` no log. Mas ele procura o **texto exato**. Testamos com o segredo `supersegredo`:

| Comando | No log |
| --- | --- |
| Mostrar o segredo | `***` |
| Mostrar em base64 | `c3VwZXJzZWdyZWRv` |

O segundo volta ao original com um comando. Se você transforma um segredo, registre o resultado:

```bash
CODIFICADO=$(printf '%s' "$TOKEN" | base64 -w0)
echo "::add-mask::$CODIFICADO"
```

> [!nao] Um JSON inteiro como segredo
>
> A máscara procura o JSON todo, e um pedaço dele escapa. Crie **um segredo para cada valor**.

## Boas práticas

- Segredo no `env` do **passo**, nunca no do workflow inteiro.
- Permissão mínima: um token que só publica não precisa apagar.
- Troque de tempos em tempos, e **na hora** se vazou. Apagar o log não basta.
- Nunca passe segredo como argumento de comando: ele aparece na lista de processos.

> [!atencao] Quem escreve no repositório alcança os segredos
>
> Qualquer pessoa com permissão de escrita pode criar uma branch com um workflow que lê os segredos do repositório. O que é de produção vai em um **environment** restrito à `main`.
