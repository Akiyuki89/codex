> [!definicao]
>
> Um **pull request** (PR) é um pedido: “olhem esta mudança antes de juntá-la à `main`”. No GitLab, chama-se *merge request*.

Ele é do **GitHub**, não do Git. Junta em uma página a diferença, a conversa e o resultado dos testes automáticos.

```fluxo
Branch
Commits
Push
Pull request
Revisão e testes
Merge
```

## Abrir

```bash
git push -u origin feature/frete-gratis
gh pr create --title "feat: frete grátis acima de R$ 200" --body-file descricao.md
gh pr create --draft    # ainda não está pronto
```

O **rascunho** mostra o caminho cedo e roda os testes, sem pedir revisão nem permitir o merge.

## Uma descrição que ajuda

```text
## Por quê
Metade dos carrinhos é abandonada na etapa do frete.

## O que muda
Pedidos a partir de R$ 200 têm frete zero, menos os de itens grandes.

## Como testar
1. Monte um carrinho de R$ 200
2. Informe um CEP: o frete deve ser R$ 0,00

Closes #42
```

O código já mostra **o que** mudou. Escreva o que ele não conta: o **motivo**, o que ficou de fora e os riscos. Para mudança visual, coloque uma imagem de antes e depois.

Para toda PR nascer com esse esqueleto, salve-o em `.github/pull_request_template.md`.

## Tamanho importa

> [!sim] PR pequeno
>
> Um assunto, que se lê em poucos minutos. Recebe comentários de verdade e entra rápido.

> [!nao] PR de 2.000 linhas
>
> Recebe um “LGTM” e reza. Separe a refatoração da mudança de comportamento, ou [empilhe](/conceitos/pull-requests-empilhados).

## Antes de pedir revisão

- [ ] Li a minha própria diferença, linha por linha
- [ ] Os testes passam
- [ ] Não sobrou `console.log` nem código comentado
- [ ] A descrição diz como testar
