> [!definicao]
>
> Senha, token ou chave que entrou em um commit **está vazada**, mesmo que você a apague no commit seguinte.

```animacao
segredo-no-historico
```

Há robôs que procuram chaves em repositórios públicos o tempo todo. Conte o prazo em **minutos**.

## Vazou. E agora?

1. **Troque a credencial.** Gere outra e cancele a antiga no serviço de origem.
2. **Confira o uso.** Veja nos registros do serviço se alguém a usou.
3. **Tire do código.** Mova para uma variável de ambiente ou um cofre.
4. **Limpe o histórico**, se valer a pena: [como fazer](/conceitos/limpar-o-historico).

> [!nao] Começar pelo passo 4
>
> Reescrever o histórico leva tempo, e a senha já foi copiada. Cópias e forks continuam com ela. Credencial cancelada não serve para ninguém.

## Evitar

### No seu computador

Ponha `.env*` no `.gitignore` e versione um `.env.example`, só com os nomes. Um hook com o **gitleaks** procura senhas antes do commit.

### No GitHub

O **push protection** recusa o envio quando reconhece um token. Vem ligado para os seus envios a repositórios públicos. Em repositório privado, faz parte do GitHub Secret Protection, que é pago.

### No CI

Guarde em [segredos do Actions](/conceitos/segredos-no-github-actions). Melhor ainda é usar **OIDC**, que troca a chave fixa por um acesso temporário.

### No projeto

Cada ambiente com a sua credencial, com a menor permissão possível. O estrago de um vazamento fica pequeno.

---

## Está no histórico?

```bash
git log --all --oneline -- .env      # o arquivo já passou por aqui?
git log --all --oneline -S"sk_live"  # e este trecho?
```
