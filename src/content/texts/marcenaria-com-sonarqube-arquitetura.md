> [!definicao]
>
> O SonarQube tem duas metades. O **analisador** (scanner) roda perto do código e manda um relatório. O **servidor** guarda a história, aplica o portão e responde “passou” ou “não passou”. Ele **não roda os seus testes**: só lê o arquivo que eles deixam.

> [!analogia] O laudo da vistoria
>
> O vistoriador vai à casa, mede e fotografa. O cartório guarda o laudo e diz se está dentro da regra. O vistoriador não aprova nada, e o cartório **nunca pisou na casa**. Se a foto não vier no envelope, para o cartório ela não existe.

```animacao
laudo-da-vistoria-sonarqube
```

## O caminho de uma análise

**Do código ao sim ou não**

```fluxo
testes: escrevem quanto do código passou por eles
regras da casa: o ESLint escreve o que achou
analisador: lê tudo e manda ao servidor
servidor: compara com o portão
esteira: segue ou para
```

## O servidor, por escrito

```bash sonar/preparar.sh
#!/usr/bin/env bash
# Deixa um servidor recém-nascido pronto: senha, projeto, portão e chave de análise. Pode rodar de novo.
set -euo pipefail
cd "$(dirname "$0")/.."; . ./.env
url=http://127.0.0.1:${PORTA_SONAR:-9000}
api() { curl -sS --fail-with-body -u "admin:$SENHA_ADMIN" -X POST "$url/api/$1" "${@:2}"; }
existe() { curl -sS -u "admin:$SENHA_ADMIN" "$url/api/$1" | jq -e "$2" >/dev/null; }

until [[ $(curl -s "$url/api/system/status" | jq -r .status 2>/dev/null) == UP ]]; do sleep 3; done
curl -s -o /dev/null -u admin:admin -X POST "$url/api/users/change_password" -d login=admin -d previousPassword=admin --data-urlencode "password=$SENHA_ADMIN"

existe "projects/search?projects=marcenaria" '.components | length > 0' ||
  api projects/create -d project=marcenaria -d name=Marcenaria -d newCodeDefinitionType=PREVIOUS_VERSION >/dev/null

# O portão só olha para o código novo. O antigo fica como está, e para de crescer.
if ! existe qualitygates/list '.qualitygates[] | select(.name == "Portao da casa")'; then
  api qualitygates/create --data-urlencode 'name=Portao da casa' >/dev/null
  while read -r medida comparacao limite; do
    api qualitygates/create_condition --data-urlencode 'gateName=Portao da casa' -d metric="$medida" -d op="$comparacao" -d error="$limite" >/dev/null 2>&1 ||
      echo "condição $medida já veio pronta"
  done <<'FIM'
new_violations GT 0
new_coverage LT 80
new_duplicated_lines_density GT 3
new_security_hotspots_reviewed LT 100
FIM
fi
# De fábrica, menos de vinte linhas novas não são cobradas por cobertura. Aqui, toda linha nova conta.
api settings/set -d component=marcenaria -d key=sonar.qualitygate.ignoreSmallChanges -d value=false
# O conjunto de regras que vem ligado é o pequeno. Pedimos o completo.
api qualityprofiles/add_project -d project=marcenaria -d language=js --data-urlencode "qualityProfile=${PERFIL:-Sonar way comprehensive}"
api qualitygates/select --data-urlencode 'gateName=Portao da casa' -d projectKey=marcenaria

if [[ ! -s segredos/token ]]; then
  mkdir -p segredos
  (umask 077; api user_tokens/generate -d "name=esteira-$(date +%s)" -d type=PROJECT_ANALYSIS_TOKEN -d projectKey=marcenaria | jq -r .token >segredos/token)
fi
curl -sS -u "admin:$SENHA_ADMIN" "$url/api/qualitygates/show" --get --data-urlencode 'name=Portao da casa' |
  jq -r '.conditions[] | "\(.metric) \(.op) \(.error)"'
```

Ele pergunta antes de criar, e por isso pode rodar de novo. Se o servidor se perder, outro igual nasce em poucos minutos.

## Duas opções que mudam tudo

Na nossa primeira tentativa, com tudo de fábrica, o portão **abriu** para a versão com pressa. Havia dois motivos:

1. **O conjunto de regras ligado é o pequeno.** O `Sonar way core` tem 200 regras para JavaScript, e o `comprehensive`, 425. Com o pequeno, o programa inteiro saiu com zero problemas.
2. **Mudança pequena não é cobrada.** Com menos de vinte linhas novas, a exigência de cobertura fica de fora. `ignoreSmallChanges=false` desliga essa folga.

As duas escolhas de fábrica têm sentido: evitam assustar quem chega. Mas alguém precisa **saber que elas existem**.

## O analisador

```properties sonar-project.properties
sonar.projectKey=marcenaria
sonar.sources=src
sonar.tests=testes
sonar.sourceEncoding=UTF-8
sonar.javascript.lcov.reportPaths=saida/lcov.info
# As regras da casa rodam no ESLint, e o resultado entra junto.
sonar.eslint.reportPaths=saida/eslint.json
```

```bash sonar/analisar.sh
#!/usr/bin/env bash
# Testa, aplica as regras da casa, envia e espera o portão. Sai com erro se ele fechar.
set -euo pipefail
cd "$(dirname "$0")/.."; versao=${1:?diga a versão}
npm run -s cobertura
npm run -s regras || true # quem decide é o portão
sed -i "s#$PWD/#/usr/src/#g" saida/eslint.json # o caminho dentro do contêiner é outro
docker run --rm --name "${PROJETO:-qualidade}-scanner" --label codex=lab --network "${PROJETO:-qualidade}_casa" --user "$(id -u):$(id -g)" \
  -e SONAR_HOST_URL=http://sonar:9000 -e SONAR_TOKEN="$(<segredos/token)" -v "$PWD:/usr/src" \
  sonarsource/sonar-scanner-cli:12.5 -Dsonar.projectVersion="$versao" -Dsonar.qualitygate.wait=true -Dsonar.userHome=/tmp/sonar "${@:2}"
```

- **`qualitygate.wait=true`** faz o comando esperar o veredito e sair com erro. Sem isso, a esteira fica verde, e o “não” só aparece numa página que ninguém abre.
- **O `sed`** corrige os caminhos: o ESLint rodou fora do contêiner, e o analisador, dentro. Sem ele, os achados da casa somem **com um aviso discreto** no meio do registro. Caímos nessa.

> [!nao] Usar a senha do administrador na esteira
>
> A chave do tipo `PROJECT_ANALYSIS_TOKEN` só envia análise de um projeto. Se vazar, o estrago é pequeno. A do administrador apaga tudo.

> [!atencao] Community Build e os ramos
>
> A edição gratuita guarda a análise de **um ramo só**. Ver o portão dentro de cada pedido de mudança exige uma edição paga ou a versão na nuvem. Aqui, rodamos a análise antes de juntar o código, com a versão da próxima entrega.
