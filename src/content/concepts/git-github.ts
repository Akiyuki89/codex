import type { ConceptMap } from "../types";

export const gitGithub = {
  "commits-no-git": {
    slug: "commits-no-git",
    title: "Commits no Git",
    domain: "fundamentos-da-programacao",
    track: "git-github",
    aliases: ["Commit", "Staging area", "git add", "git commit"],
    keywords: ["versão", "histórico", "área de preparação", "repositório", "index"],
    summary: "Um commit registra um retrato do projeto, com autor, data e motivo da mudança.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Pasta de trabalho", detail: "Você edita os arquivos." },
        { title: "Área de preparação", detail: "`git add` escolhe o que entra." },
        { title: "Histórico", detail: "`git commit` grava o retrato." },
      ],
    },
    visualCaption: "A etapa do meio permite gravar só uma parte do que foi alterado.",
    whatItIs: ["Commit é uma versão gravada do projeto. Ele aponta para o commit anterior, e essa sequência forma o histórico. Cada um é identificado por um hash calculado a partir do conteúdo."],
    problem: ["Sem histórico, desfazer uma mudança ou descobrir quando um defeito entrou depende de cópias da pasta e da memória das pessoas. Commits pequenos, com uma boa mensagem, respondem o que mudou e por quê."],
    howItWorks: [
      "`git status` mostra o que mudou desde o último commit.",
      "`git add` copia a versão atual do arquivo para a área de preparação.",
      "`git commit` grava o que está preparado e move o branch atual para o novo commit.",
      "Arquivos listados em `.gitignore` ficam fora das sugestões, a menos que já estejam versionados.",
    ],
    whenToUse: ["A cada mudança que faz sentido sozinha.", "Antes de experimentar algo que talvez precise ser desfeito."],
    limitations: ["O commit existe só na sua máquina até ser enviado com `git push`.", "Arquivos binários grandes incham o repositório, porque cada versão é guardada."],
    example: {
      intro: "Crie dois arquivos e grave apenas um deles.",
      samples: [{ language: "Bash", code: `git init -q -b main loja
cd loja

echo "preco = 10" > preco.txt
echo "rascunho" > notas.txt

git add preco.txt
git commit -qm "Adiciona preço"

git log --format=%s
git status --short` }],
      result: "Adiciona preço\n?? notas.txt",
      explanation: "O histórico tem um commit. As interrogações indicam que `notas.txt` ainda não é acompanhado pelo Git.",
    },
    commonMistake: {
      title: "Versionar uma senha e apagá-la no commit seguinte",
      description: "O valor continua no histórico e em todas as cópias do repositório. Troque a credencial primeiro e só depois avalie limpar o histórico.",
      sample: { language: "Bash", code: `git rm --cached .env      # deixa de acompanhar
echo ".env" >> .gitignore # evita que volte
# A senha antiga ainda está no histórico: gere outra.` },
    },
    related: ["branches-e-merge", "pull-requests", "variaveis-de-ambiente"],
  },
  "branches-e-merge": {
    slug: "branches-e-merge",
    title: "Branches e merge",
    domain: "fundamentos-da-programacao",
    track: "git-github",
    aliases: ["Branch", "Merge", "Ramificação", "Conflito de merge"],
    keywords: ["git switch", "rebase", "fast-forward", "conflito", "main"],
    summary: "Um branch separa uma linha de trabalho, e o merge a reúne com outra.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Criar", detail: "O branch começa no commit atual." },
        { title: "Trabalhar", detail: "Novos commits não afetam `main`." },
        { title: "Integrar", detail: "O merge junta as duas linhas." },
      ],
    },
    visualCaption: "Enquanto o branch não é integrado, as duas versões evoluem separadas.",
    whatItIs: ["Branch é um nome que aponta para um commit e avança a cada novo commit. Criar um é barato: nenhum arquivo é copiado."],
    problem: ["Se todos trabalham na mesma linha, uma mudança pela metade atrapalha as outras. Em um branch, ela só chega às demais pessoas quando estiver pronta."],
    howItWorks: [
      "`git switch -c nome` cria o branch e passa a usá-lo.",
      "No merge, o Git compara as duas pontas com o ancestral comum.",
      "Se só um lado avançou, o Git pode apenas mover o ponteiro (fast-forward).",
      "Se os dois lados mudaram o mesmo trecho, há um conflito para uma pessoa resolver.",
    ],
    whenToUse: ["Uma funcionalidade ou correção que passará por revisão.", "Experimentos que podem ser descartados."],
    limitations: ["Quanto mais tempo o branch vive, maior a chance de conflito.", "Um merge sem conflito ainda pode quebrar o programa. Rode os testes depois dele."],
    example: {
      intro: "Crie um branch, faça um commit nele e integre com um commit de merge.",
      samples: [{ language: "Bash", code: `git init -q -b main loja && cd loja
echo "preco = 10" > preco.txt
git add . && git commit -qm "Adiciona preço"

git switch -qc desconto
echo "desconto = 2" >> preco.txt
git commit -qam "Adiciona desconto"

git switch -q main
git merge -q --no-ff -m "Integra desconto" desconto

git log --graph --format=%s
cat preco.txt` }],
      result: "*   Integra desconto\n|\\\n| * Adiciona desconto\n|/\n* Adiciona preço\npreco = 10\ndesconto = 2",
      explanation: "`--no-ff` cria um commit de merge mesmo quando bastaria mover o ponteiro, o que deixa registrado de onde a mudança veio. O desenho à esquerda mostra a linha que se separou e voltou.",
    },
    commonMistake: {
      title: "Fazer rebase de um branch que outras pessoas usam",
      description: "O rebase cria commits novos no lugar dos antigos. Quem já tinha os originais passa a ver históricos divergentes. Use-o em trabalho que ainda é só seu.",
    },
    related: ["commits-no-git", "pull-requests", "integracao-e-entrega-continuas"],
  },
  "pull-requests": {
    slug: "pull-requests",
    title: "Pull requests",
    domain: "fundamentos-da-programacao",
    track: "git-github",
    aliases: ["Pull request", "PR", "Code review", "Revisão de código"],
    keywords: ["GitHub", "gh", "revisão", "branch protegido", "squash"],
    summary: "Uma proposta de mudança em que a equipe revisa e testa o código antes de integrá-lo.",
    visual: {
      type: "fluxo",
      steps: [
        { title: "Proposta", detail: "O branch é enviado, e o PR, aberto." },
        { title: "Avaliação", detail: "Pessoas revisam e a automação testa." },
        { title: "Integração", detail: "O merge leva a mudança para `main`." },
      ],
    },
    visualCaption: "Novos commits enviados ao branch atualizam o mesmo pull request.",
    whatItIs: ["Pull request é um recurso do GitHub, não do Git. Ele reúne a diferença entre dois branches, a conversa sobre ela e o resultado das verificações automáticas."],
    problem: ["Revisar depois da integração é tarde: o defeito já está na linha principal. O PR cria um ponto de conferência antes disso e registra as decisões."],
    howItWorks: [
      "Você envia o branch com `git push` e abre o PR contra `main`.",
      "Workflows configurados para `pull_request` rodam a cada atualização.",
      "Revisores comentam, aprovam ou pedem mudanças.",
      "Regras do repositório podem exigir aprovações e verificações antes do merge.",
    ],
    whenToUse: ["Mudanças em código mantido por mais de uma pessoa.", "Contribuições de quem não tem permissão de escrita, a partir de um fork."],
    limitations: ["PRs grandes recebem revisões superficiais. Divida a mudança.", "Aprovação não prova que o código funciona. Ela complementa os testes."],
    example: {
      intro: "Abra e integre um PR pela linha de comando do GitHub, a `gh`.",
      samples: [{ language: "Bash", external: true, code: `git switch -c corrige-frete
git commit -am "Corrige cálculo do frete"
git push -u origin corrige-frete

gh pr create --title "Corrige cálculo do frete" \\
  --body "O frete ignorava o peso da embalagem."

gh pr checks --watch
gh pr merge --squash --delete-branch` }],
      result: "O PR é aberto, as verificações são acompanhadas até o fim\ne a mudança entra em main como um único commit.",
      explanation: "`--squash` junta os commits do branch em um só. O branch é apagado depois do merge.",
    },
    commonMistake: {
      title: "Misturar refatoração e mudança de comportamento",
      description: "Quem revisa não consegue separar o que deveria mudar do que não deveria. Envie primeiro a refatoração, sem alterar resultados, e depois a mudança.",
    },
    related: ["branches-e-merge", "workflow-do-github-actions", "quality-gate"],
  },
} satisfies ConceptMap;
