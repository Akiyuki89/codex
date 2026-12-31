> [!definicao]
>
> A **Netlify CLI** é o programa que controla a Netlify pelo terminal. Com ela você testa, publica e cuida das variáveis sem abrir o painel.

> [!analogia] O ensaio geral
>
> Antes da estreia, o elenco ensaia **no palco montado**, com luz e figurino. O rascunho é o ensaio com alguns convidados. O `--prod` abre as cortinas.

```animacao
ensaio-geral-netlify
```

## Instalar e entrar

```bash
npm install -g netlify-cli
netlify login
```

O `login` abre o navegador e pede a sua autorização.

## Ligar a pasta a um projeto

| Situação | Comando |
| --- | --- |
| O projeto já existe no painel | `netlify link` |
| Quero criar e já ligar o Git | `netlify init` |
| Quero só um projeto vazio | `netlify sites:create` |

O comando cria uma pasta `.netlify` com o número do projeto. Ela não vai para o Git.

## Testar em casa

```bash
netlify dev       # modo de desenvolvimento, em localhost:8888
netlify serve     # faz o build e serve o resultado final
```

Os dois leem o `netlify.toml`, aplicam os redirecionamentos e rodam as funções. O `serve` é o mais parecido com a produção.

## Publicar

```bash
netlify deploy           # rascunho, com endereço próprio
netlify deploy --prod    # produção
```

A CLI roda o build antes de enviar. Para mandar uma pasta que já está pronta:

```bash
netlify deploy --no-build --dir=dist
```

## Outros comandos úteis

| Comando | Faz |
| --- | --- |
| `netlify status` | Mostra a conta e o projeto ligados |
| `netlify logs` | Mostra o diário do projeto |
| `netlify env:list` | Lista as variáveis |
| `netlify open` | Abre o painel do projeto |
| `netlify build` | Só o build, com a configuração da plataforma |

> [!sim] Rascunho antes de produção
>
> O rascunho não gasta os 15 créditos e mostra o site igual ao final.

> [!nao] `--prod` por costume
>
> Com o Git conectado, publique pelo Git. Senão, o próximo push passa por cima do que você enviou à mão.

> [!atencao] Em robô de CI não há navegador
>
> Lá, o acesso vem de duas variáveis: `NETLIFY_AUTH_TOKEN`, criada na sua conta, e `NETLIFY_SITE_ID`, o número do projeto. Guarde o token como segredo.
