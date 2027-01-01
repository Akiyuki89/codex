> [!definicao]
>
> Em um perfil do time, você pode **ligar** regras que vêm desligadas, **desligar** as que não servem e **ajustar** as que têm parâmetros, como o tamanho máximo de uma função.

> [!analogia] O alarme da oficina
>
> O alarme tem dez sensores. O do **gato** dispara toda noite, e o dono acabou desligando o alarme **inteiro**. Bastava desligar um sensor, ou diminuir a **sensibilidade** dele. Alarme que toca à toa ensina todo mundo a não ouvir, inclusive no dia do ladrão.

```animacao
alarme-e-o-gato-sonar
```

## Ajuste um limite

A função abaixo tem complexidade cognitiva alta, e o limite de fábrica é 15:

```js src/escada.js
export function classe(o) {
  if (o.ativo) {
    for (const s of o.servicos) {
      if (s.aberto) {
        if (s.urgente) return 'A'
        else if (s.caro) return 'B'
      }
    }
  }
  return 'C'
}
```

```text com o limite de fábrica
cognitive_complexity = 11
```

Descubra a chave do perfil e peça o limite 5:

```bash
PERFIL=$(curl -s -u "$SONAR_TOKEN:" "$SONAR/api/qualityprofiles/search?language=js&qualityProfile=Ajustes" |
  jq -r '.profiles[0].key')
curl -s -u "$SONAR_TOKEN:" -X POST "$SONAR/api/qualityprofiles/activate_rule" \
  -d key=$PERFIL -d rule=javascript:S3776 -d params="threshold=5"
```

```text com o limite 5
src/escada.js:1  javascript:S3776  MAINTAINABILITY HIGH
    Refactor this function to reduce its Cognitive Complexity from 11 to the 5 allowed.
```

O código é o mesmo. A régua mudou.

## Desligue uma regra

```bash
curl -s -u "$SONAR_TOKEN:" -X POST "$SONAR/api/qualityprofiles/deactivate_rule" \
  -d key=$PERFIL -d rule=javascript:S3776
```

```text sem a regra
problemas: 0
```

A issue some da lista aberta: foi fechada, porque ninguém mais faz aquela pergunta.

## Na tela

**O mesmo, sem terminal**

```fluxo
Quality Profiles, e o perfil do time
Clique no número de regras ativas
Procure pela chave ou pelo nome
Change para ajustar, Deactivate para desligar
Rode uma análise para ver o efeito
```

## Desligar, excluir ou marcar?

```ramos
Um aviso que incomoda
Não serve para NENHUM código do time -> Desligue no perfil
Não serve para os arquivos de teste -> Exclua a regra só naquela pasta
Está errado só naquela linha -> Marque como falso positivo
Está certo, mas não vamos corrigir -> Aceite, com o motivo
O time discorda entre si -> Converse antes de clicar
```

> [!nao] Escreva o motivo
>
> O perfil guarda um histórico de mudanças: quem desligou, e quando. Ele não guarda **por quê**. Combine um lugar para anotar. Sem isso, daqui a um ano alguém religa, e a conversa recomeça.

> [!atencao] Um sensor, e não o alarme
>
> Regra barulhenta se ajusta ou se desliga, com motivo. O que não pode é o time aprender a ignorar o alarme.
