> [!definicao]
>
> **Promover** é dizer: “o que funcionou ali, agora aqui”. O **carimbo** é a prova. Ele fica grudado no commit, no Git, onde qualquer pessoa ou programa pode ler.

> [!analogia] A corrida de bastão
>
> O segundo corredor só sai quando o bastão **encosta na mão** dele. Não adianta o primeiro gritar “estou chegando!”. O bastão na mão é a prova, e quem está na arquibancada também vê.

```animacao
corrida-de-bastao-argocd
```

## Quem carimba

O Argo CD já sabe se deu certo. Falta contar ao Git:

```yaml entregas/plataforma/carimbos.yaml
# Depois de cada publicação, o Argo CD carimba o commit: deu certo ou não, e em qual ambiente.
apiVersion: v1
kind: ConfigMap
metadata: { name: argocd-notifications-cm, namespace: argocd }
data:
  service.webhook.gitea: |
    url: http://gitea.git.svc/api/v1
    headers:
      - { name: Content-Type, value: application/json }
      - { name: Authorization, value: token $gitea-token }
  template.carimbo-bom: |
    webhook:
      gitea:
        method: POST
        path: /repos/jasmim/entregas/statuses/{{.app.status.sync.revision}}
        body: '{"context": "argocd/{{.app.metadata.name}}", "state": "success", "description": "No ar e saudável"}'
  template.carimbo-ruim: |
    webhook:
      gitea:
        method: POST
        path: /repos/jasmim/entregas/statuses/{{.app.status.sync.revision}}
        body: '{"context": "argocd/{{.app.metadata.name}}", "state": "failure", "description": "Adoeceu e foi recusado"}'
  trigger.publicou: |
    - when: app.status.sync.status == 'Synced' and app.status.health.status == 'Healthy'
      oncePer: app.status.sync.revision
      send: [carimbo-bom]
  trigger.adoeceu: |
    - when: app.status.sync.status == 'Synced' and app.status.health.status == 'Degraded'
      oncePer: app.status.sync.revision
      send: [carimbo-ruim]
```

Leia de baixo para cima. O **gatilho** `publicou` dispara quando a aplicação está igual ao Git e saudável. Ele usa o **modelo** `carimbo-bom`, que o **serviço** `gitea` envia para o commit. O `oncePer` garante um carimbo por commit, mesmo que a loja oscile.

`Saudável`, aqui, vale muito: em homologação, quer dizer que a prova de mesa passou. Em produção, que o fiscal aprovou **todos** os degraus.

## Quem lê

```bash entregas/carimbo.sh
# Funções comuns. Quem promove só conversa com o Git: não tem, nem precisa ter, a chave do cluster.
api=${GITEA:-http://127.0.0.1:31181}/api/v1/repos/jasmim/entregas
carimbo() { # commit, ambiente → success, failure ou nada
  curl -fsS "$api/commits/$1/status" | jq -r --arg c "argocd/floricultura-$2" '[.statuses[]? | select(.context == $c)][0].status // "nada"'
}
revisao() { sed -n 's/^revisao: *"\{0,1\}\([^"]*\)"\{0,1\}$/\1/p' "ambientes/$1.yaml"; }
apontar() { # ambiente, commit, motivo
  sed -i "s/^revisao: .*/revisao: \"$2\"/" "ambientes/$1.yaml"
  git commit -qm "$3" "ambientes/$1.yaml"
  git push -q origin HEAD:main
}
```

```bash entregas/promover.sh
#!/usr/bin/env bash
# Uso: ./promover.sh homologacao|producao
set -euo pipefail
cd "$(dirname "$0")"; . ./carimbo.sh
para=${1:?para qual ambiente?}
git pull -q --ff-only origin main

case $para in
  homologacao) # o commit mais novo que deu certo em teste
    for c in $(git log -30 --format=%H); do [[ $(carimbo "$c" teste) == success ]] && break; c=; done ;;
  producao) c=$(revisao homologacao); [[ $(carimbo "$c" homologacao) == success ]] || c= ;;
  *) echo "não conheço o ambiente $para" >&2; exit 2 ;;
esac
[[ -n $c ]] || { echo "recusado: falta o carimbo do ambiente anterior" >&2; exit 1; }
[[ $(carimbo "$c" "$para") != failure ]] || { echo "recusado: ${c:0:8} já adoeceu em $para" >&2; exit 1; }
antes=$(revisao "$para")
git diff --quiet "$antes" "$c" -- loja && { echo "nada novo para $para: a loja é a mesma de ${antes:0:8}"; exit; }

echo "$para: ${antes:0:8} → ${c:0:8}"
git --no-pager log --oneline "$antes..$c" -- loja
if [[ $para == producao && ${SIM:-} != 1 ]]; then read -rp "promover? [s/N] " r; [[ $r == s ]] || exit 1; fi
apontar "$para" "$c" "Promove ${c:0:8} para $para"
```

```bash
cd laboratorio/trabalho
./promover.sh homologacao
./promover.sh producao
```

```text
$ ./promover.sh producao
recusado: falta o carimbo do ambiente anterior

$ ./promover.sh producao        # alguns segundos depois
producao: 73320324 → 80eb70ee
80eb70e Vitrine 7.1.0
```

A linha do meio mostra a troca de ponteiro. A de baixo lista **o que muda na loja** entre um commit e outro. É a última chance de alguém dizer “espera, isso não era para ir junto”.

Repare no que este roteiro **não** tem: `kubectl`, senha do cluster, endereço do Argo CD. Ele muda uma linha num arquivo e faz um `push`. Se o computador de quem promove for invadido, o invasor consegue propor uma versão. Não consegue entrar no cluster.

| Tentativa | O que o roteiro faz |
| --- | --- |
| Produção sem passar por homologação | Recusa: falta o carimbo |
| Commit que já adoeceu em produção | Recusa: o carimbo vermelho está lá |
| O mesmo commit duas vezes | Avisa e sai |

## Voltar

```bash entregas/voltar.sh
#!/usr/bin/env bash
# Uso: ./voltar.sh producao. Aponta para o último commit que já foi saudável ali.
set -euo pipefail
cd "$(dirname "$0")"; . ./carimbo.sh
onde=${1:?qual ambiente?}
git pull -q --ff-only origin main
atual=$(revisao "$onde")
for vez in $(git log --format=%H -- "ambientes/$onde.yaml"); do
  c=$(git show "$vez:ambientes/$onde.yaml" | sed -n 's/^revisao: *"\([0-9a-f]\{40\}\)"$/\1/p')
  [[ -n $c && $c != "$atual" && $(carimbo "$c" "$onde") == success ]] || continue
  apontar "$onde" "$c" "Volta $onde para ${c:0:8}, porque ${atual:0:8} adoeceu"
  echo "$onde: ${atual:0:8} → ${c:0:8}"; exit
done
echo "nenhuma versão anterior com carimbo bom" >&2; exit 1
```

Ele percorre a história da ficha, do mais novo ao mais antigo, até achar um commit **com carimbo bom naquele ambiente**. Não é “o anterior”. Se as duas últimas versões foram ruins, ele pula as duas.

A volta também é um commit. Daqui a um mês, a história mostra o que foi, o que voltou e por quê.

> [!nao] Promover copiando arquivos à mão
>
> Copiar o digest de uma pasta para outra funciona na segunda-feira. Na sexta, alguém copia a imagem e esquece o ajuste que ela exigia. O ponteiro leva **tudo junto**, porque é um commit inteiro.

> [!atencao] O carimbo é tão confiável quanto quem o segura
>
> Quem puder escrever no repositório pode carimbar também. No laboratório, uma conta só faz tudo. Numa empresa, dê ao Argo CD uma conta **só para carimbar**, proteja o `main` e peça a revisão de outra pessoa para mudar `ambientes/producao.yaml`.
