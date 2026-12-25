> [!definicao]
>
> O arquivo **CODEOWNERS** diz quem cuida de cada parte do código. Quando um PR mexe ali, o GitHub **chama essas pessoas** para revisar.

```text .github/CODEOWNERS
# Regra geral
*                       @empresa/plataforma

# Partes com dono
/apps/web/              @empresa/front
/apps/api/              @empresa/back
/infra/                 @empresa/sre
*.sql                   @empresa/dados

# O próprio arquivo de regras
/.github/               @empresa/plataforma
```

## Como ele lê

- Vale a **última** regra que combina com o arquivo. As gerais ficam em cima, e as específicas, embaixo.
- Uma linha com um caminho e **sem dono** deixa aquela parte livre.
- As equipes precisam ter permissão de escrita no repositório.
- Vale o arquivo que está no branch de **destino** do PR.

## Tornar obrigatório

Sozinho, ele só convida. Para bloquear o merge sem essa aprovação, ligue *Require review from Code Owners* nas [regras do branch](/conceitos/protecao-de-branches).

> [!sim] Use equipes, não pessoas
>
> A Ana sai de férias, e os PRs param. A equipe continua.

> [!nao] Uma pessoa dona de tudo
>
> Vira gargalo. Dê dono ao que é arriscado, como pagamento, segurança e infraestrutura, e deixe o resto leve.
