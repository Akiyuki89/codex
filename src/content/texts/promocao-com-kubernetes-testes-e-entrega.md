> [!definicao]
>
> Testar um cluster é **mexer nele de propósito**: bater nas portas fechadas, desligar peças e publicar uma versão ruim. Se nada disso assusta numa terça à tarde, o dia da promoção também não assusta.

> [!analogia] O simulado na escola
>
> A sirene toca numa manhã qualquer. A turma A chega ao pátio. A turma B encontra a porta **trancada**. Ninguém se machucou, porque era treino. Destrancam a porta, anotam e marcam o próximo.

```animacao
simulado-na-escola-kubernetes
```

## A regra, sem cluster nenhum

```ts loja/testes/loja.test.ts
import test from 'node:test';
import assert from 'node:assert/strict';
import { frete, lerItens, Recusa } from '../src/dominio/sacola.ts';
import { Loja } from '../src/aplicacao/loja.ts';
import { embalar } from '../src/aplicacao/embalar.ts';
import { vagas } from '../src/infra/vagas.ts';

const piao = { id: 1, nome: 'Pião', centavos: 1500, litros: 2, resta: 9 };
const chave = '0b8f2c1e-1111-4222-8333-444455556666';

test('o frete acha a divisão mais barata', () => {
  assert.equal(frete([2]), 900);
  assert.equal(frete([3, 3]), 900);
  assert.equal(frete([5, 5, 5]), 1600); // uma média custa menos que três pequenas
  assert.equal(frete([14, 14, 14]), 4700); // uma grande e uma média, e não três médias
  assert.equal(frete([50]), Infinity);
});

test('sacola estranha nem chega à regra', () => {
  for (const ruim of [undefined, [], [{ id: 1, quantidade: 0 }], [{ id: 1, quantidade: 14 }], [{ id: 1.5, quantidade: 1 }]])
    assert.throws(() => lerItens(ruim), Recusa);
});

test('sem banco, a vitrine continua mostrando o último catálogo', async () => {
  let ligado = true;
  const loja = new Loja({
    catalogo: async () => { if (!ligado) throw new Error('caiu'); return [piao]; },
    comprar: async () => 'nova',
  });
  assert.equal(loja.aberta, false);
  await loja.atualizarCatalogo();
  ligado = false;
  await assert.rejects(loja.atualizarCatalogo());
  assert.equal(loja.aberta, true);
  assert.equal((await loja.comprar(chave, { cliente: 'Bia', itens: [{ id: 1, quantidade: 2 }] })).total, 3900);
});

test('se a etiqueta falha, a compra não é dada como embalada', async () => {
  const prontas: string[] = [];
  const fila = { pegar: async () => ['a', 'b'], concluir: async (c: string) => { prontas.push(c); } };
  await assert.rejects(embalar(fila, async (c) => { if (c === 'b') throw new Error('sem papel'); }));
  assert.deepEqual(prontas, ['a']);
});

test('fila cheia recusa na hora, e depois volta a atender', async () => {
  const naVez = vagas(2);
  const quatro = await Promise.allSettled([1, 2, 3, 4].map((n) => naVez(() => n)));
  assert.deepEqual(quatro.map((r) => r.status), ['fulfilled', 'fulfilled', 'rejected', 'rejected']);
  assert.equal(await naVez(() => 5), 5);
});
```

Estes rodam dentro da construção da imagem, em menos de um segundo. O frete, a recusa e a vitrine sem banco são regras do programa, e não precisam de Kubernetes para serem conferidos.

## O cluster cutucado

```bash testes/cluster.sh
#!/usr/bin/env bash
# Com a loja no ar no laboratório: confere os muros e derruba as peças.
set -uo pipefail
cd "$(dirname "$0")/.." || exit 1
site=http://127.0.0.1:31080; falhas=0
confere() { if [[ $2 == "$3" ]]; then echo "ok    $1"; else echo "ERRO  $1: esperava [$3], veio [$2]"; falhas=$((falhas + 1)); fi; }
k() { kubectl -n piao "$@"; }
sql() { k exec banco-0 -- psql -h 127.0.0.1 -U dono piao -Atc "$1"; }
chave() { cat /proc/sys/kernel/random/uuid; }
comprar() { curl -s -m 8 -o /dev/null -w '%{http_code}\n' -X PUT "$site/compras/$1" -d "{\"cliente\":\"teste\",\"itens\":[{\"id\":$2,\"quantidade\":1}]}"; }
ate() { local fim=$((SECONDS + $1)); shift; until "$@"; do ((SECONDS < fim)) || return 1; sleep 0.5; done; }
alcanca() { # de onde, para onde, porta. Insiste por 6 s: um Pod recém-nascido demora a constar na lista dos muros
  kubectl run "curioso-$RANDOM" -n "$1" --rm -i --quiet --restart=Never --image=piao/loja:1 --command -- node -e "
    const fim = Date.now() + 6000;
    const bater = () => {
      const s = require('net').connect({ host: '$2', port: $3, timeout: 1000 });
      const falhou = () => { s.destroy(); if (Date.now() < fim) setTimeout(bater, 300); else { console.log('nao'); process.exit(); } };
      s.once('connect', () => { console.log('sim'); process.exit(); }).once('timeout', falhou).once('error', falhou);
    };
    bater();" 2>/dev/null
}

echo "— muros"
confere "a rua alcança a loja" "$(alcanca entrada loja.piao 80)" sim
confere "a rua não alcança o banco" "$(alcanca entrada banco.piao 5432)" nao
confere "a loja não sai para a internet" "$(k exec deploy/loja -- wget -q -T 3 -O /dev/null http://1.1.1.1 2>/dev/null && echo sai || echo presa)" presa
confere "contêiner com poderes é recusado" "$(k run forte --image=piao/loja:1 --privileged 2>&1 | grep -c 'violates PodSecurity')" 1
confere "a loja não grava no próprio disco" "$(k exec deploy/loja -- touch /app/x 2>/dev/null && echo grava || echo so-leitura)" so-leitura
senha=$(k get secret -o name | grep banco-loja | xargs kubectl -n piao get -o jsonpath='{.data.BANCO_SENHA}' | base64 -d)
confere "a loja não pode apagar compras" \
  "$(k exec banco-0 -- env PGPASSWORD="$senha" psql -h banco -U loja piao -c 'DELETE FROM compras' 2>&1 | grep -c 'permission denied')" 1

echo "— disputa"
sql "UPDATE brinquedos SET resta = 50 WHERE id = 60" >/dev/null
codigos=$(for _ in $(seq 300); do chave; done | xargs -P 50 -I{} bash -c "$(declare -f comprar); site=$site; comprar {} 60" | sort | uniq -c | tr -s ' ' | tr '\n' ',')
confere "300 pessoas, 50 brinquedos" "$codigos" " 50 201, 250 409,"
confere "o estoque parou em zero" "$(sql 'SELECT resta FROM brinquedos WHERE id = 60')" 0

echo "— o banco cai"
k delete pod banco-0 --wait=false >/dev/null
recusou() { [[ $(comprar "$(chave)" 1) == 503 ]]; }
confere "a compra pede para voltar já" "$(ate 20 recusou && echo sim)" sim
confere "a vitrine continua aberta" "$(curl -s -m 5 -o /dev/null -w '%{http_code}' "$site/brinquedos")" 200
c=$(chave)
insistir() { [[ $(comprar "$c" 1) == 20* ]]; }
confere "com a mesma chave, ela entra depois" "$(ate 60 insistir && echo sim)" sim
comprar "$c" 1 >/dev/null
confere "e só uma vez" "$(sql "SELECT count(*) FROM compras WHERE chave = '$c'")" 1

echo "— o embalador morre com trabalho na mão"
for _ in $(seq 60); do comprar "$(chave)" 2 >/dev/null & done; wait
ate 40 bash -c '[[ -n $(kubectl get pods -n piao -l app=embalador --field-selector=status.phase=Running -o name) ]]'
k delete pod -l app=embalador --grace-period=0 --force >/dev/null 2>&1
vazia() { [[ $(sql 'SELECT esperando FROM fila') == 0 ]]; }
confere "outro termina o serviço" "$(ate 90 vazia && echo sim)" sim
parado() { [[ $(k get deploy embalador -o jsonpath='{.spec.replicas}') == 0 ]]; }
confere "sem fila, ninguém fica ligado" "$(ate 120 parado && echo sim)" sim

echo "— uma versão que não existe"
confere "a publicação é recusada" "$(./publicar.sh laboratorio 1.0-errada >/dev/null 2>&1 && echo passou || echo recusada)" recusada
confere "e a antiga nem percebe" "$(k get deploy loja -o jsonpath='{.status.readyReplicas}')" "$(k get deploy loja -o jsonpath='{.spec.replicas}')"

echo; ((falhas == 0)) && echo "tudo certo" || { echo "$falhas falharam"; exit 1; }
```

```text
— muros
ok    a rua alcança a loja
ok    a rua não alcança o banco
ok    a loja não sai para a internet
ok    contêiner com poderes é recusado
ok    a loja não grava no próprio disco
ok    a loja não pode apagar compras
— disputa
ok    300 pessoas, 50 brinquedos
ok    o estoque parou em zero
— o banco cai
ok    a compra pede para voltar já
ok    a vitrine continua aberta
ok    com a mesma chave, ela entra depois
ok    e só uma vez
— o embalador morre com trabalho na mão
ok    outro termina o serviço
ok    sem fila, ninguém fica ligado
— uma versão que não existe
ok    a publicação é recusada
ok    e a antiga nem percebe

tudo certo
```

Três coisas para olhar no arquivo:

- **`alcanca`** cria um Pod curioso em outro namespace e tenta conectar. “A rua não alcança o banco” passaria também com a rede quebrada. Por isso o primeiro teste é um caminho que **tem** de funcionar.
- **A disputa** usa a mesma porta que os clientes usam. O estoque para em zero, e não em menos três.
- **`insistir`** repete a compra com a **mesma chave** enquanto o banco volta. No fim há uma linha só na tabela.

## Produção

Este ambiente é um modelo. Conferimos o formato com `kubectl kustomize` e o `kubeconform`, e **não o aplicamos** em nenhuma nuvem.

```yaml piao/ambientes/producao/kustomization.yaml
# Um exemplo para adaptar: não foi aplicado em nuvem nenhuma.
apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: piao
resources: [../../base, banco-de-fora.yaml] # os segredos chegam de um cofre, com os mesmos nomes
images:
  - { name: piao/loja, newName: registro.exemplo.com/piao/loja, newTag: "1" }
patches:
  - target: { kind: ScaledObject, name: loja }
    patch: |
      - { op: replace, path: /spec/minReplicaCount, value: 6 }
      - { op: replace, path: /spec/maxReplicaCount, value: 30 }
  - target: { kind: Deployment, name: loja }
    patch: |
      - { op: replace, path: /spec/template/spec/topologySpreadConstraints/0/whenUnsatisfiable, value: DoNotSchedule }
  - target: { kind: NetworkPolicy, name: quem-usa-o-banco } # o banco agora mora fora do cluster
    patch: |
      - { op: replace, path: /spec/egress/0/to, value: [{ ipBlock: { cidr: 10.40.8.0/24 } }] }
```

```yaml piao/ambientes/producao/banco-de-fora.yaml
# Para a loja, o banco continua se chamando "banco".
apiVersion: v1
kind: Service
metadata: { name: banco }
spec: { type: ExternalName, externalName: piao.banco.exemplo.internal }
```

A base é a mesma, sem uma linha copiada. Mudam o tamanho, a exigência de espalhar as cópias e o banco, que agora mora fora.

## Antes de marcar a promoção

- [ ] HTTPS no `Gateway`, com certificado que se renova
- [ ] Conexão com o banco cifrada e conferida: aqui ela é aberta, dentro do cluster
- [ ] Banco com cópia em outra zona e **volta** ensaiada
- [ ] Mais de um porteiro, com o balanceador da nuvem na frente
- [ ] Imagens vindas de um registro, com etiqueta que nunca muda de conteúdo
- [ ] Alerta para recusas (503), fila de embalagem e cópias em `Pending`
- [ ] Máquinas chamadas antes da hora, e o teto de gasto conferido
- [ ] `medir/pico.sh` rodado **na nuvem**, com o dobro do público esperado
- [ ] Alguém de plantão que já rodou `testes/cluster.sh` uma vez

## Desmontar

```bash cluster/laboratorio/desligar.sh
#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
kind delete cluster --name codex-piao --kubeconfig "$PWD/kubeconfig"
docker network rm codex-piao
rm -f kubeconfig
```

Ele apaga só o cluster e a rede deste projeto, pelo nome.

## Para ir além

1. **Escalar por pedidos.** Exponha quantos pedidos cada cópia tem em andamento e use essa medida no KEDA, no lugar do processador. Meça se o reforço chega antes.
2. **Banco com cópia.** Troque o `StatefulSet` por um [operator](/conceitos/operators) de PostgreSQL, com uma segunda cópia em outra zona. Desligue a máquina do banco e cronometre a volta.
3. **Publicar no pico.** Rode `./publicar.sh laboratorio 2` no meio de `medir/pico.sh`. Descubra o que falta primeiro: processador, memória ou conexões.

> [!atencao] O que ficou de fora
>
> A loja acredita em quem chega: não há login nem pagamento. Não há painel nem alerta, que são assunto da trilha de [Prometheus](/tecnologias/prometheus-grafana). O banco é um só. E o laboratório inteiro cabe em 3 GB, num computador: ele ensina o comportamento, não a capacidade.
