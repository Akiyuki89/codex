> [!definicao]
>
> Análise estática lê o código **sem rodar**. Ela é boa em achar a forma errada, como comparar uma coisa com ela mesma. Ela não sabe o que o programa **deveria** fazer. Conhecer esse limite evita dois erros: confiar demais e jogar fora.

> [!analogia] O corretor de texto
>
> O corretor sublinha “caza” na hora. Se você escrever “o cliente **deve** mil reais” no lugar de “a loja deve”, ele não diz nada: a frase está perfeita, e a conta vai para a pessoa errada. Ninguém desliga o corretor por isso. Só não o deixa **assinar o contrato**.

```animacao
corretor-de-texto-sonarqube
```

## Os doze

```js medir/pegadinhas/com-defeito.js
// Doze defeitos de verdade, um por função. Quantos a análise acusa?
import { createHash } from 'node:crypto'

export function d01AtribuiEmVezDeComparar(pedido) {
  if (pedido.situacao = 'pago') return true
  return false
}
export function d02SubtraiDeSiMesmo(movel) {
  return movel.altura - movel.altura
}
export function d03OrdenaNumeroComoTexto(precos) {
  return precos.sort()
}
export function d04UsaONulo(cliente) {
  if (cliente === null) return cliente.nome
  return 'balcão'
}
export function d05RamosIguais(urgente) {
  if (urgente) return 30
  else return 30
}
export function d06NuncaRoda(total) {
  if (total > 100 && total < 50) return 'desconto'
  return 'normal'
}
export function d07HashFraco(senha) {
  return createHash('md5').update(senha).digest('hex')
}
export function d08LimiteErrado(quantidade) {
  return quantidade > 10 ? 'atacado' : 'varejo' // a regra da loja diz: a partir de dez
}
export function d09DescontoDuasVezes(total, antigo) {
  const comDesconto = antigo ? total * 90 / 100 : total
  return antigo ? comDesconto * 90 / 100 : comDesconto
}
export async function d10EsqueceuOAwait(banco, pedido) {
  banco.salvar(pedido) // se falhar, ninguém fica sabendo
  return 'salvo'
}
export async function d11LeDepoisGrava(banco, id) {
  const estoque = await banco.ler(id)
  if (estoque > 0) await banco.gravar(id, estoque - 1) // dois ao mesmo tempo vendem a mesma peça
}
export function d12MetroPorCentimetro(larguraEmCentimetros, precoPorMetro) {
  return larguraEmCentimetros * precoPorMetro
}
```

## Os seis corretos

```js medir/pegadinhas/certo.js
// Seis funções corretas, com cara de suspeitas. Quantas a análise acusa à toa?
export function c01NuloOuIndefinido(valor) {
  return valor == null
}
export function c02EscolhaCurta(n) {
  return n > 10 ? 'muito' : n > 5 ? 'médio' : 'pouco'
}
export function c03Sorteio() {
  return Math.floor(Math.random() * 6) + 1 // um dado de jogo, sem segredo nenhum
}
export function c04SeisMedidas(largura, altura, fundo, portas, gavetas, prateleiras, pes, puxadores) {
  return [largura, altura, fundo, portas, gavetas, prateleiras, pes, puxadores]
}
export function c05EnderecoDaRede() {
  return '192.168.0.10' // a impressora de etiquetas
}
export function c06ConfereEmOrdem(texto) {
  switch (texto) {
    case 'pinus': return 1
    case 'carvalho': return 2
  }
  return 0
}
```

## A prova

```bash medir/pegadinhas.sh
#!/usr/bin/env bash
# Doze defeitos e seis códigos corretos, num projeto à parte, com o conjunto de regras pequeno e com o completo.
set -euo pipefail
cd "$(dirname "$0")/.."; . ./.env
url=http://127.0.0.1:${PORTA_SONAR:-9000}; api() { curl -sS -u "admin:$SENHA_ADMIN" "$@"; }
for perfil in core comprehensive; do
  p=pegadinhas-$perfil
  api -X POST "$url/api/projects/create" -d project=$p -d name=$p >/dev/null
  api -X POST "$url/api/qualityprofiles/add_project" -d project=$p -d language=js --data-urlencode "qualityProfile=Sonar way $perfil"
  chave=$(api -X POST "$url/api/user_tokens/generate" -d "name=$p-$(date +%s)" -d type=PROJECT_ANALYSIS_TOKEN -d projectKey=$p | jq -r .token)
  docker run --rm --name "${PROJETO:-qualidade}-scanner" --label codex=lab --network "${PROJETO:-qualidade}_casa" --user "$(id -u):$(id -g)" \
    -e SONAR_HOST_URL=http://sonar:9000 -e SONAR_TOKEN="$chave" -v "$PWD/medir/pegadinhas:/usr/src" sonarsource/sonar-scanner-cli:12.5 \
    -Dsonar.projectKey=$p -Dsonar.sources=. -Dsonar.userHome=/tmp/sonar -Dsonar.working.directory=/tmp/trabalho -Dsonar.qualitygate.wait=true >/dev/null || true
  echo "== regras: $perfil"
  { api "$url/api/issues/search?componentKeys=$p&ps=100" | jq -r '.issues[] | "\(.component)\t\(.line)\t\(.rule)\t\(.message)"'
    api "$url/api/hotspots/search?project=$p&ps=100" | jq -r '.hotspots[] | "\(.component)\t\(.line)\tpara revisar\t\(.message)"'; } |
    while IFS=$'\t' read -r arquivo linha regra texto; do
      funcao=$(head -n "$linha" "medir/pegadinhas/${arquivo#*:}" | grep -oE '[cd][0-9]{2}[A-Za-z]+' | tail -1)
      printf '%-28s %-18s %s\n' "$funcao" "$regra" "$texto"
    done | sort -u
done
```

| Defeito plantado | Pequeno | Completo |
| --- | --- | --- |
| Atribui em vez de comparar | | **achou** |
| Subtrai de si mesmo | **achou** | **achou** |
| Ramos iguais do `if` | **achou** | **achou** |
| Hash fraco para senha | **achou** | **achou** |
| Ordena número como texto | | |
| Usa o que acabou de ver que é nulo | | |
| Condição impossível (`> 100 && < 50`) | | |
| Limite errado: `>` no lugar de `>=` | | |
| Desconto aplicado duas vezes | | |
| Esqueceu o `await` | | |
| Lê o estoque e grava depois | | |
| Metro multiplicado por centímetro | | |
| **Acertos em 12** | **3** | **4** |
| **Alarmes falsos em 6** | 1 | 3 |

Os alarmes falsos foram o endereço da impressora, a escolha curta encadeada e a função com oito medidas. O sorteio do dado e o `== null` passaram sem queixa.

## Por que os oito escaparam

- **Falta de tipo.** Em JavaScript puro, a ferramenta não sabe que `precos` é uma lista de números, nem que `salvar` devolve uma promessa. Parte disso melhora com TypeScript, e **não testamos** essa versão.
- **Falta da regra.** “A partir de dez”, “um desconto só”, “a largura está em centímetros”. Isso mora na cabeça da marcenaria. Só um **teste** escreve essa informação.
- **Falta do outro.** Dois vendedores ao mesmo tempo não aparecem na leitura de um arquivo.

Com o usar-nulo e a condição impossível, esperávamos mais. Pode ser o jeito como escrevemos os exemplos: doze casos mostram o limite, e não dão nota para a ferramenta.

## O que fazer com um alarme falso

Marque como aceito **com o motivo**, na própria ferramenta, ou desligue a regra para a pasta. Se a mesma regra erra toda semana, tire-a do conjunto. O que não pode é a equipe aprender a passar os olhos por cima.

> [!nao] “O Sonar aprovou”
>
> O portão aberto diz que não há problema **conhecido** no código novo e que os testes passaram por ele. Não diz que o orçamento está certo. A frase honesta na revisão é: “o portão abriu, e eu li o teste do desconto”.

> [!atencao] Faça a sua dúzia
>
> Junte os doze últimos defeitos que chegaram ao cliente, reduza cada um a uma função e rode a análise. O número que sair é **seu**, e vale mais do que o desta página para decidir onde pôr esforço.
