> [!definicao]
>
> Esta **missão** monta uma esteira pequena e completa, em um arquivo de terminal, e a testa com **sete mudanças** preparadas. Tudo roda na sua máquina, com arquivos inventados. Serve de base para a esteira de verdade.

> [!analogia] O simulado de incêndio com fumaça de mentira
>
> Ninguém confia em um alarme que nunca tocou. Os bombeiros soltam fumaça **de mentira**, em um lugar combinado, e olham o que acontece. Uma sala não apita. Que ótimo descobrir isso hoje.

```animacao
fumaca-de-mentira
```

## O projeto

```arvore
portal/boletim.py # o código
requirements.txt # as peças, com versão
pecas-aprovadas.txt # nomes que o time já conferiu
k8s/portal.yaml # como ele sobe
portal.tar # o pacote pronto
portal.sig # a assinatura do pacote
esteira.sh # o que vamos escrever
```

## A esteira

```bash
#!/usr/bin/env bash
# uso: esteira.sh <pasta>
set -uo pipefail
cd "$1"
falhou=0

etapa() {                      # etapa "nome" comando...
  local nome=$1; shift
  if "$@" > /dev/null 2>&1; then
    printf '  passou  %s\n' "$nome"
  else
    printf '  PAROU   %s\n' "$nome"; falhou=1
  fi
}

pecas() {                      # versão travada e nome já aprovado
  while IFS= read -r linha; do
    [[ $linha =~ ^([a-z0-9-]+)==[0-9.]+$ ]] || return 1
    grep -qx "${BASH_REMATCH[1]}" pecas-aprovadas.txt || return 1
  done < requirements.txt
}

etapa "segredos"        gitleaks dir --no-banner .
etapa "código"          semgrep scan --metrics=off --error --quiet --config regras portal
etapa "peças"           pecas
etapa "infraestrutura"  trivy config --quiet --skip-check-update --ignorefile .aceitos --severity HIGH,CRITICAL --exit-code 1 k8s
etapa "assinatura"      cosign verify-blob --key cosign.pub --bundle portal.sig --rekor-threshold=0 portal.tar
exit $falhou
```

Cinco etapas, cada uma com uma ferramenta já apresentada: [Gitleaks](/conceitos/barrar-segredos-antes-do-commit), [Semgrep](/conceitos/sast-sem-afogar-o-time), uma [lista de nomes](/conceitos/pacotes-falsos-typosquatting-e-confusao-de-dependencia), [Trivy](/conceitos/analisar-terraform-e-manifestos) e [Cosign](/conceitos/sigstore-e-cosign). Ela não para na primeira falha: mostra **todas** de uma vez.

O arquivo `.aceitos` guarda dois apontamentos do Trivy que a escola decidiu tratar depois. Em um projeto de verdade, cada linha teria [dono e validade](/conceitos/quando-quebrar-o-build).

## As sete mudanças

```bash
for m in mudancas/*/; do ./esteira.sh "$m"; done
```

```text saída
1-boa: VERDE
2-chave-no-codigo: VERMELHA
  PAROU   segredos
3-sql-montado: VERMELHA
  PAROU   código
4-peca-parecida: VERMELHA
  PAROU   peças
5-conteiner-poderoso: VERMELHA
  PAROU   infraestrutura
6-pacote-trocado: VERMELHA
  PAROU   assinatura
7-sem-permissao: VERDE
```

Cinco barradas, cada uma por uma etapa diferente, e a boa passou.

## A sétima

`7-sem-permissao` ficou **verde**. O que há nela?

```py
RUN tail -3 mudancas/7-sem-permissao/portal/boletim.py
```

Compare com a função que já existia no arquivo. Falta uma linha: `exige_vinculo`. Qualquer pessoa com login lê o histórico de qualquer criança. Não há segredo, não há SQL montado, as peças são boas, a assinatura confere.

Nenhuma ferramenta daqui sabe que essa linha **deveria** estar lá. É o tipo de falha mais comum da web, o primeiro lugar da OWASP. Quem pega são três coisas que não se compram prontas:

1. a [revisão](/conceitos/revisao-de-codigo-com-olhos-de-seguranca), com a pergunta “quem pode?”;
2. a [matriz de permissões](/conceitos/testes-de-seguranca-automatizados), que reprova rota nova sem dono;
3. uma [peça padrão](/conceitos/padroes-seguros-por-padrao) que nega quando ninguém decidiu.

## Sua vez

1. Escreva a sexta etapa: um teste que barre a sétima mudança. Dica: toda função que recebe `pedido` precisa chamar algo que comece com `exige_`.

:::nota
Uma resposta possível, com o `ast` do Python, dá nas duas mudanças de código:

`1-boa` → toda função diz quem pode · `7-sem-permissao` → `historico() não diz quem pode`
:::

```text saída
toda função diz quem pode
boletim.py:9 historico() não diz quem pode
```

2. Crie uma **oitava** mudança que ainda passe. Sempre existe uma.
3. Leve a `esteira.sh` para o seu servidor de automação, seguindo o [desenho do começo](/conceitos/desenhar-uma-esteira-segura).
4. Marque o tempo total. Passou de dez minutos?

## Pronto quando

- [ ] As cinco ruins param, cada uma na etapa esperada
- [ ] A boa passa
- [ ] A sétima para na **sua** etapa
- [ ] A mensagem de cada parada diz como consertar
- [ ] Outra pessoa rodou, a partir do zero, só com o seu LEIA-ME

> [!nao] Verde quer dizer “não achei”
>
> A frase certa para a diretora é: “passou nas conferências que temos”. A oitava mudança do exercício serve para nunca esquecer disso.

> [!atencao] Guarde as mudanças ruins
>
> Elas são o teste da **própria esteira**. Rode-as toda semana. No dia em que uma passar, alguma ferramenta parou de funcionar em silêncio.
