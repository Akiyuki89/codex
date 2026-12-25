> [!definicao]
>
> O **Dependabot** vigia as dependências do projeto e abre pull requests para atualizá-las.

## Três funções

- **Alertas:** avisa que uma dependência tem falha conhecida.
- **Segurança:** abre o PR com a versão corrigida.
- **Versões:** mantém o resto em dia, na frequência que você escolher.

As duas primeiras se ligam em *Settings → Advanced Security*. A terceira precisa de um arquivo:

```yaml .github/dependabot.yml
version: 2
updates:
  - package-ecosystem: npm
    directory: /
    schedule:
      interval: weekly
    cooldown:
      default-days: 7
    groups:
      menores:
        update-types: [minor, patch]

  - package-ecosystem: github-actions
    directory: /
    schedule:
      interval: monthly
```

- **`groups`:** junta as atualizações pequenas em um PR só.
- **`cooldown`:** espera alguns dias depois do lançamento. Pacote malicioso costuma ser descoberto nesse prazo. Não atrasa correções de segurança.
- **`github-actions`:** atualiza também as actions dos seus workflows.

## Aceitar com segurança

1. Leia as notas da versão, principalmente em mudança *major*.
2. Deixe os testes rodarem.
3. Junte e acompanhe em produção.

> [!nao] Deixar cinquenta PRs acumularem
>
> Quando a falha grave aparecer, você vai estar três versões *major* atrás. Atualizar pouco e sempre custa menos.

O **Renovate** faz o mesmo trabalho, com mais opções, e funciona também no GitLab.
