> [!definicao]
>
> Um **acidente** é qualquer diferença entre o cluster e o Git que ninguém pediu. O Argo CD compara os dois o tempo todo e, com `selfHeal`, devolve o cluster ao que está escrito.

> [!analogia] O jardim e o desenho
>
> O jardineiro trabalha com o **desenho** na mão. Se uma visita planta uma muda por conta própria, ele tira. Se a chuva leva a roseira, ele planta outra. Quer mesmo a muda nova? **Peça para mudar o desenho**, e ele mesmo a planta.

```animacao
jardim-do-desenho-argocd
```

## Os acidentes provocados

```bash testes/acidentes.sh
#!/usr/bin/env bash
# Provoca cada acidente de propósito e cronometra o conserto. Uns quatro minutos.
set -uo pipefail
cd "$(dirname "$0")/../laboratorio/trabalho"; . ./carimbo.sh
falhas=0 p=floricultura-producao h=floricultura-homologacao
quanto() { kubectl get rollout vitrine -n "$1" -o jsonpath="{$2}" 2>/dev/null; }
certo() { # frase, limite em segundos, condição
  local i d; i=$(date +%s%N)
  until eval "$3" &>/dev/null; do
    (($(date +%s%N) - i < $2 * 1000000000)) || { echo "FALHOU  $1"; ((falhas++)); return; }
    sleep 0.3
  done
  d=$((($(date +%s%N) - i) / 100000000)); echo "ok  $1 ($((d / 10)),$((d % 10)) s)"
}
enviar() { git commit -qam "$1"; git push -q origin HEAD:main; }
desfazer() { git revert --no-edit HEAD >/dev/null; git push -q origin HEAD:main; }
git pull -q --ff-only origin main
certo "a loja começa saudável" 120 '[[ $(quanto $p .status.phase) == Healthy ]]'

echo "— à mão"
kubectl patch rollout vitrine -n $p --type merge -p '{"spec":{"replicas":1}}' >/dev/null
certo "cinco cópias de volta depois de alguém pedir uma" 60 '[[ $(quanto $p .spec.replicas) == 5 ]]'
kubectl delete service rua -n $p >/dev/null
certo "a porta da rua volta depois de apagada" 60 'kubectl get service rua -n $p'
kubectl delete namespace $h >/dev/null
certo "homologação inteira renasce" 300 '[[ $(quanto $h .status.phase) == Healthy ]]'

echo "— pelo Git, sem poder"
cat >loja/ambientes/teste/chave.yaml <<'Y'
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata: { name: chave-mestra }
roleRef: { apiGroup: rbac.authorization.k8s.io, kind: ClusterRole, name: admin }
subjects: [{ kind: ServiceAccount, name: default }]
Y
sed -i 's/resources: \[..\/..\/base\]/resources: [..\/..\/base, chave.yaml]/' loja/ambientes/teste/kustomization.yaml
git add loja; enviar "Uma permissão que a loja não pode ter"
certo "o projeto recusa a permissão" 90 'kubectl get application floricultura-teste -n argocd -o jsonpath="{.status.operationState.message}" | grep "not permitted"'
desfazer
antes=$(revisao homologacao)
apontar homologacao "$(git rev-parse HEAD)" "Homologa sem esperar o teste"
certo "sem carimbo, produção recusa" 1 '[[ $(SIM=1 ./promover.sh producao 2>&1) == recusado* ]]'
apontar homologacao "$antes" "Homologação volta"

echo "— a janela"
sed -i 's/schedule: 0 18 7 5 \*/schedule: "* * * * *"/' plataforma/projetos.yaml; enviar "Fecha produção agora"
certo "a janela chegou ao cluster" 240 'kubectl get appproject floricultura -n argocd -o jsonpath="{.spec.syncWindows[0].schedule}" | grep -F "* * * * *"'
kubectl patch rollout vitrine -n $p --type merge -p '{"spec":{"replicas":4}}' >/dev/null; sleep 20
certo "com a janela fechada, o remendo à mão fica" 1 '[[ $(quanto $p .spec.replicas) == 4 ]]'
desfazer
certo "janela aberta, remendo desfeito" 240 '[[ $(quanto $p .spec.replicas) == 5 ]]'

echo "— o molde"
nasceu=$(quanto $p .metadata.uid)
ficha() { kubectl get application $p -n argocd -o jsonpath='{.metadata.uid}'; }; velha=$(ficha)
kubectl delete applicationset floricultura -n argocd >/dev/null
certo "o molde renasce, e com ele as três aplicações" 120 '[[ $(ficha) != "$velha" ]] && (($(kubectl get applications -n argocd -l ambiente --no-headers | wc -l) == 3))'
certo "a loja é a mesma de antes" 1 '[[ $(quanto $p .metadata.uid) == "$nasceu" ]]'

echo "$falhas falha(s)"; ((falhas == 0))
```

```text
$ testes/acidentes.sh
ok  a loja começa saudável (0,1 s)
— à mão
ok  cinco cópias de volta depois de alguém pedir uma (0,5 s)
ok  a porta da rua volta depois de apagada (5,1 s)
ok  homologação inteira renasce (10,1 s)
— pelo Git, sem poder
ok  o projeto recusa a permissão (0,5 s)
ok  sem carimbo, produção recusa (0,0 s)
— a janela
ok  a janela chegou ao cluster (1,0 s)
ok  com a janela fechada, o remendo à mão fica (0,1 s)
ok  janela aberta, remendo desfeito (88,1 s)
— o molde
ok  o molde renasce, e com ele as três aplicações (0,7 s)
ok  a loja é a mesma de antes (0,1 s)
0 falha(s)
```

## O que olhar

| Acidente | Tempo até voltar | O que ensina |
| --- | --- | --- |
| Alguém pede uma cópia só | 0,5 s | O cliente nem nota |
| A porta da rua é apagada | 1 a 17 s | Consertos **seguidos** esperam cada vez mais |
| O namespace inteiro some | 10 a 24 s | Ele volta com o commit certo, e não com o mais novo |
| O molde é apagado | 0,7 s | As aplicações nascem de novo, e a **mesma** loja continua de pé |
| Uma permissão entra pelo Git | Nunca entra | A cerca vale também para quem tem acesso ao repositório |

O segundo caso variou muito: 1, 5, 17 e 17 segundos. O Argo CD desconfia de quem precisa ser consertado toda hora: a cada conserto seguido ele aumenta a espera, para não brigar com outro programa cem vezes por minuto. Se um conserto “demorou”, procure **o outro lado da briga**.

No quarto, repare no teste: ele compara o código de identidade da loja antes e depois. É o mesmo. O `preserveResourcesOnDeletion` fez o que prometeu.

## A janela do Dia das Mães

A regra está em `projetos.yaml`: em 2027, das 18 h da sexta-feira, 7 de maio, por 60 horas, a produção não aceita entrega automática. Uma entrega manual, feita por alguém com permissão, ainda passa: é o `manualSync`.

A pegadinha: a janela **também desliga o conserto automático**. Durante a festa, um remendo feito à mão em produção fica lá até a janela abrir. Faz sentido, já que consertar é publicar. Mas quem está de plantão precisa saber.

Quando a janela abre, o conserto também não é na hora. No teste, o remendo sobreviveu mais 88, 112 e 174 segundos, até a próxima ronda do Argo CD.

E o cron não conhece “segundo domingo de maio”. A data muda todo ano, e alguém precisa mudar a linha. Ponha isso na agenda de janeiro.

## Perder tudo

```bash laboratorio/desligar.sh
#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
kind delete cluster --name codex-floricultura --kubeconfig "$PWD/kubeconfig"
docker network rm codex-floricultura
rm -rf kubeconfig trabalho
```

```bash
laboratorio/desligar.sh
laboratorio/ligar.sh
```

Fizemos isso quatro vezes. De nada até os três ambientes saudáveis, contando criar o cluster e baixar as imagens, levou de **123 a 141 segundos**.

| Volta sozinho do Git | Não volta |
| --- | --- |
| As lojas, os projetos e as ferramentas | Os segredos (o selo do Git, a senha do webhook) |
| O commit exato de cada ambiente | Os dados de um banco |
| As mensagens e os gatilhos | A história de publicações da tela do Argo CD |

Repare: quem guarda a verdade agora é o **servidor Git**. Ele virou a peça que precisa de cópia de segurança. No laboratório ele mora dentro do cluster e morre junto, então o roteiro recria o repositório a partir da pasta. Numa empresa, ele fica **fora**.

> [!nao] Desligar o `selfHeal` “só por hoje”
>
> Na madrugada do incidente, alguém desliga o conserto para mexer à mão. Ninguém religa. Três meses depois, o cluster tem vinte diferenças que ninguém sabe explicar. Se precisar mesmo, desligue **por um commit**, que deixa rastro.

> [!atencao] O Git diz o que deveria existir, e não se está funcionando
>
> O Argo CD devolve a loja ao desenho. Se o **desenho** estiver errado, ele o cumpre com todo o capricho. Por isso o fiscal existe, e por isso o alarme continua necessário.
