> [!definicao]
>
> O **Gitleaks** é uma ferramenta livre que procura **segredos** em repositórios Git: senhas, chaves, *tokens*. Lê o estado atual e **todos os commits** anteriores.

> [!analogia] O papel no lixo da rua
>
> Você escreveu a senha em um bilhete, leu, amassou e jogou fora. A mesa ficou limpa. O saco está na calçada desde ontem. A pergunta deixou de ser “onde está o papel?”. Passou a ser “quando troco a fechadura?”.

```animacao
papel-no-lixo
```

## Apagado, e ainda lá

Um repositório com três commits. No segundo, alguém pôs uma chave de teste. No terceiro, percebeu e apagou:

```bash
cat config.py
git log --oneline | wc -l
```

```text saída
BANCO = "https://banco.example"
3
```

O arquivo está limpo. Agora, a pergunta ao histórico:

```bash
gitleaks git --redact --no-banner --report-path achados.json .
jq -r '.[] | "\(.RuleID) em \(.File), \(.Author), \(.Date[:10]): \(.Message)"' achados.json
```

```text saída
generic-api-key em config.py, Leo, 2026-11-04: Integra com o banco
```

Qualquer pessoa com uma cópia do repositório lê essa chave. O `--redact` esconde o valor no relatório. **Use sempre.** Sem ele, o relatório vira outro vazamento.

## Achou. E agora?

A ordem importa:

1. **Troque** a chave no serviço que a emitiu. Já.
2. **Veja o uso** dela desde a data do commit. Alguém usou de um lugar estranho?
3. Ponha a nova [fora do código](/conceitos/segredos-fora-do-codigo).
4. **Só então** pense em limpar o histórico.

Quase todo mundo começa pelo quarto. Reescrever o histórico dá trabalho, quebra a cópia de todos, e **não resolve**: a chave pode ter sido copiada no primeiro minuto. Em repositório público, robôs acham em segundos.

Depois de trocada, a chave antiga no histórico é só um texto sem valor.

## Barrar antes

É muito mais barato impedir a entrada:

| Onde | O que faz |
| --- | --- |
| na máquina, antes do commit | [gancho](/conceitos/barrar-segredos-antes-do-commit) com `gitleaks git --pre-commit --staged` |
| na esteira | olha os commits do pedido de mudança |
| no servidor | proteção de envio do GitHub ou GitLab |

O gancho local pode ser pulado, e a esteira não. Use os dois.

## Um projeto antigo

A primeira busca em um repositório de anos traz dezenas de achados. Muitos são exemplos, chaves de teste, textos de documentação.

- [ ] Separe por **serviço**, e não por commit. Vinte linhas podem ser a mesma chave.
- [ ] Teste **no painel** do serviço se ainda está ativa.
- [ ] Troque as ativas, da mais poderosa para a menos.
- [ ] Guarde o resto como base (`--baseline-path`), para só ver novidade.
- [ ] Marque falsos positivos em `.gitleaksignore`, com revisão.

E olhe onde ele não olha: mensagens do chat, páginas da wiki, chamados antigos, imagens de contêiner. Segredo gosta desses lugares.

## O que escapa

Ele reconhece formatos conhecidos e textos que parecem sorteados. Uma senha como `escola2026` não parece sorteada e passa. Por isso a regra principal não é “rodar a ferramenta”. É não haver lugar no código onde se escreva uma senha.

> [!nao] Chave inventada
>
> O valor foi sorteado na hora e não abre nada. O Gitleaks 8.30.1 rodou de verdade no repositório de exemplo.

> [!atencao] Rode hoje no mais antigo
>
> Escolha o repositório mais velho da casa. É lá que moram as chaves de quando “era só um teste”. Peça antes a alguém que saiba trocá-las para ficar por perto.

## Fontes

- [Gitleaks](https://github.com/gitleaks/gitleaks)
- [GitHub: remover dado sensível](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository)
