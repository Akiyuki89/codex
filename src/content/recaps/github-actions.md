## workflow-do-github-actions
- Um arquivo YAML em `.github/workflows/` com gatilhos, jobs e steps.
- Sem o `actions/checkout`, o runner não tem o seu código.
- Jobs não compartilham disco: passe arquivos por artefatos. Fixe actions de terceiros pelo hash do commit.

## segredos-no-github-actions
- São variáveis cifradas, lidas por `secrets`, e não ficam no repositório.
- Não monte comandos com texto de terceiros, como o título de um PR: ele pode virar código.
- Workflows vindos de um fork não recebem os segredos.
