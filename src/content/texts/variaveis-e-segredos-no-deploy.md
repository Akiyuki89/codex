> [!definicao]
>
> **Variável de ambiente** é um valor que o programa recebe de fora, ao ligar. **Segredo** é uma variável que ninguém pode ver: senha de banco, chave de pagamento.

> [!analogia] O cardápio e a combinação do cofre
>
> O **cardápio** fica na mesa, e todo cliente lê. A **combinação do cofre** fica com o gerente. O front é cardápio: tudo o que está nele é público. A combinação só pode morar na cozinha, que é o back.

```animacao
cardapio-e-cofre-deploys
```

## Três lugares, três papéis

| Onde | O que fica | Vai para o Git? |
| --- | --- | --- |
| `.env` no seu computador | Valores de desenvolvimento | **Não** |
| `.env.example` | Só os nomes, sem valores | Sim |
| Painel da plataforma | Valores de produção | Não se aplica |

```properties .env.example
DATABASE_URL=
WEB_URL=
```

Quem baixar o projeto vê a lista de nomes e sabe o que preencher.

## O front não guarda segredo

No Vite, variáveis com prefixo `VITE_` são **escritas dentro do arquivo final**. Veja o teste: um build com o endereço da API na variável, e a busca pelo valor no resultado.

```bash
VITE_API_URL=https://api.exemplo.com npm run build
grep -o 'https://api.exemplo.com' dist/assets/*.js
```

```text
https://api.exemplo.com
```

O valor está lá, em texto puro. Para um endereço, tudo bem. Para uma senha, é o mesmo que publicar a senha.

| Prefixo | Ferramenta | Quem lê |
| --- | --- | --- |
| `VITE_` | Vite | Todo mundo |
| `NEXT_PUBLIC_` | Next.js | Todo mundo |
| Sem prefixo | API e servidor | Só o seu programa |

## Quando o valor novo começa a valer

**Mudei a variável, e agora?**

```fluxo
Front: o valor entra no build, então publique de novo
API: o valor é lido ao ligar, então reinicie
```

É a causa mais comum do "mudei no painel e não mudou no site".

## Vazou uma chave

1. Vá ao serviço que criou a chave e **gere outra**. A antiga precisa morrer.
2. Atualize o valor no painel e publique.
3. Confira os registros de uso do serviço.
4. Só então limpe o repositório. O histórico do Git guarda tudo, e robôs leem repositórios públicos o dia inteiro.

> [!sim] Um valor para cada ambiente
>
> Preview com banco de teste, produção com banco de produção. Um teste não pode apagar dados de verdade.

> [!nao] Mandar o `.env` junto no pacote
>
> Algumas ferramentas de envio incluem tudo o que está na pasta. Na [Square Cloud](/conceitos/cli-da-square-cloud), por exemplo, o `.env` entra no zip se você não pedir para ignorar.

> [!atencao] Log também vaza
>
> Um `console.log(process.env)` esquecido escreve todas as senhas no diário da plataforma, e o time inteiro lê o diário.
