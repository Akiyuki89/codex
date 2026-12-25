> [!definicao]
>
> Revisar é **ler o código de outra pessoa antes que ele entre**. Acha problemas cedo e espalha o conhecimento: mais de uma pessoa passa a entender aquela parte.

## Em que ordem olhar

1. **Entenda o objetivo.** Leia a descrição antes do código.
2. **Está certo?** Casos de borda, erros, dados vazios.
3. **É seguro?** Permissões, entrada do usuário, segredos.
4. **Dá para manter?** Nomes, tamanho, testes.
5. **Estilo.** Se é regra, quem cobra é o lint, não uma pessoa.

Se precisar rodar, traga o branch para o seu computador:

```bash
gh pr checkout 128
```

## Os três vereditos

- **Comment:** observações, sem decidir.
- **Approve:** pode entrar. Você assume junto.
- **Request changes:** algo precisa mudar antes.

## Comentar bem

> [!nao] “Isso está errado”
>
> Não diz o quê, nem por quê, nem o que fazer. Só irrita.

> [!sim] “Se a lista vier vazia, `itens[0]` quebra aqui”
>
> Mostra o caso e abre caminho para a solução. Uma pergunta também serve: “o que acontece se a lista vier vazia?”

Marque o peso de cada comentário, por exemplo com `nit:` para detalhe opcional. O GitHub também aceita uma sugestão pronta, que o autor aplica com um clique:

````text
```suggestion
const primeiro = itens.at(0) ?? null;
```
````

## Receber bem

- O comentário é sobre o código, não sobre você.
- Responda a todos, nem que seja com “feito”.
- Discordou? Explique. Depois de duas idas e voltas, conversem ao vivo e registrem a decisão.
