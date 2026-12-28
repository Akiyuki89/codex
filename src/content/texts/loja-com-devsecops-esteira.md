> [!definicao]
>
> A **esteira** repete, a cada mudança, as conferências que ninguém faria à mão toda vez. Cada porta procura um tipo de problema. Se uma fecha, a mudança não segue, e o recado diz o que fazer.

> [!analogia] O embarque no aeroporto
>
> Uma máquina vê a forma, outra vê o metal, e o cão sente o cheiro. O cão não acha faca, e o raio X não sente cheiro. Ninguém discute qual é a melhor. E todas juntas não percebem a pessoa que **entrou no avião errado**.

```animacao
embarque-no-aeroporto-devsecops
```

## As quatro portas

```bash esteira/conferir.sh
#!/usr/bin/env bash
# As portas da esteira, da mais rápida para a mais lenta. Uso: esteira/conferir.sh [pasta]
set -uo pipefail
cd "$(dirname "$0")/.."; pasta=${1:-.}; fechadas=0
no_conteiner() { docker run --rm --label codex=lab --network "${REDE:-none}" -v "$PWD/$pasta:/codigo:ro" -v "$PWD/esteira:/esteira:ro" -w /codigo "$@"; }
porta() {
  local nome=$1 inicio=$EPOCHREALTIME saida; shift
  if saida=$("$@" 2>&1); then echo "aberta   $nome ($(((${EPOCHREALTIME/./} - ${inicio/./}) / 1000)) ms)"; else
    echo "FECHADA  $nome"; echo "$saida" | tail -n "${LINHAS:-6}" | sed 's/^/           /'; fechadas=$((fechadas + 1)); fi
}
segredos() { no_conteiner zricethezav/gitleaks:latest dir . --config /esteira/gitleaks.toml --no-banner --redact --verbose; }
padroes() { no_conteiner semgrep/semgrep:latest semgrep scan --config /esteira/regras.yml --error --quiet --metrics off --disable-version-check .; }
# O banco de falhas conhecidas fica num volume. Só este passo usa a rede, para renová-lo.
dependencias() { REDE=bridge no_conteiner -v "${VOLUME_TRIVY:-loja-trivy}:/root/.cache" ghcr.io/aquasecurity/trivy:0.76.2 fs --scanners vuln --severity HIGH,CRITICAL --exit-code 1 --quiet --disable-telemetry --skip-version-check --format template --template @/esteira/falhas.tpl --skip-dirs antes .; }

porta 'testes de segurança' npm run -s "$([[ $pasta == antes ]] && echo antes || echo teste)"
porta 'segredos no código' segredos
porta 'padrões perigosos' padroes
porta 'dependências com falha conhecida' dependencias
exit $((fechadas > 0))
```

As ferramentas rodam sem rede e só leem o código. A exceção é o Trivy, que precisa renovar a lista de falhas conhecidas. O modelo abaixo deixa a saída dele em uma linha por falha:

```text esteira/falhas.tpl
{{ range . }}{{ range .Vulnerabilities }}{{ .PkgName }} {{ .InstalledVersion }}  {{ .VulnerabilityID }}  {{ .Severity }}  corrigida em {{ .FixedVersion }}
{{ end }}{{ end }}
```

## Contra a primeira versão

```bash
esteira/conferir.sh antes
```

```text
FECHADA  testes de segurança
FECHADA  segredos no código
           RuleID:      chave-de-sessao
           File:        loja.ts
           Line:        7
FECHADA  padrões perigosos
           loja.ts
           22┆ banco.db.prepare(`SELECT … nome LIKE '%${busca('busca')}%'`).all()
              O texto entra na pergunta ao banco. Use ? e passe o valor em .all(), .get() ou .run().
           26┆ readFileSync(`${fotos}/${busca('nome')}`, 'utf8')
              O caminho no disco vem do pedido. Confira o nome contra uma lista do que é permitido.
FECHADA  dependências com falha conhecida
           jsonwebtoken 8.5.1  CVE-2022-23539  HIGH  corrigida em 9.0.0
           marked 0.3.5  CVE-2017-16114  HIGH  corrigida em 0.3.9
           marked 0.3.5  CVE-2022-21680  HIGH  corrigida em 4.0.10
           marked 0.3.5  CVE-2022-21681  HIGH  corrigida em 4.0.10
```

Encurtamos a saída. As duas bibliotecas velhas foram postas na lista da loja antiga de propósito, e nunca foram instaladas:

```json antes/package.json
{
  "name": "loja-antiga",
  "private": true,
  "type": "module",
  "dependencies": { "jsonwebtoken": "8.5.1", "marked": "0.3.5" }
}
```

## Contra a versão atual

```text
aberta   testes de segurança (779 ms)
aberta   segredos no código (395 ms)
aberta   padrões perigosos (2412 ms)
aberta   dependências com falha conhecida (637 ms)
```

## A regra do segredo

```toml esteira/gitleaks.toml
[extend]
useDefault = true

# O formato das chaves desta casa. As regras de fábrica não o conhecem.
[[rules]]
id = "chave-de-sessao"
description = "Chave de sessão escrita no código"
regex = '''\bk\d+:([A-Za-z0-9+/=_-]{32,})'''
secretGroup = 1

[[allowlists]]
description = "A primeira versão, com falhas plantadas para os testes"
paths = ['''^antes/''']

[[allowlists]]
description = "Chaves de verdade, que o .gitignore mantém fora do Git"
paths = ['''^segredos/''']
```

O Gitleaks conhece o formato de centenas de serviços famosos. A chave `k1:…` é uma invenção nossa, e só uma regra nossa a encontra. As exceções têm **motivo escrito**. Exceção sem motivo vira buraco esquecido.

A segunda nasceu de um susto: a porta fechou assim que criamos as chaves de verdade, na pasta `segredos/`. Era o alarme certo. A pasta está no `.gitignore`, e só por isso ganhou a exceção:

```text .gitignore
segredos/
saida/
sbom.json
```

## A regra do código

```yaml esteira/regras.yml
rules:
  - id: pergunta-montada-com-texto
    languages: [typescript]
    severity: ERROR
    message: O texto entra na pergunta ao banco. Use ? e passe o valor em .all(), .get() ou .run().
    pattern: $BANCO.prepare(`...${$X}...`)
  - id: arquivo-escolhido-pelo-visitante
    languages: [typescript]
    severity: ERROR
    message: O caminho no disco vem do pedido. Confira o nome contra uma lista do que é permitido.
    patterns:
      - pattern-either:
          - pattern: readFileSync(`...${$F(...)}...`, ...)
          - pattern: createReadStream(`...${$F(...)}...`, ...)
```

O Semgrep procura a **forma** do código, e não o texto. Trocar o nome da variável não engana a regra. O recado diz o que usar no lugar: quem recebe um “não” precisa do caminho.

## O que cada porta não vê

| Falha | Testes | Segredos | Padrões | Bibliotecas |
| --- | --- | --- | --- | --- |
| Busca colada | sim | | sim | |
| Caminho da foto | sim | | sim | |
| Chave no código | | sim | | |
| Biblioteca velha | | | | sim |
| Pedido de outro cliente | **sim** | | | |
| Preço do navegador | **sim** | | | |

As duas últimas são as que mais doem, e nenhuma ferramenta pronta as encontrou. Elas dependem de saber **a regra da loja**.

> [!nao] Apagar a chave do código e seguir
>
> Se ela entrou no Git, está no histórico e na cópia de cada pessoa. Apagar a linha não desfaz nada. **Troque a chave** primeiro, e limpe depois.

> [!atencao] Aviso demais é porta aberta
>
> Comece só com o que é grave e tem correção. Quarenta avisos por mudança ensinam a equipe a clicar em “ignorar”. É melhor ter duas regras que **sempre** têm razão do que duzentas em que ninguém acredita.
