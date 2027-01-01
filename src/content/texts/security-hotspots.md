> [!definicao]
>
> Um **security hotspot** é um trecho sensível que a ferramenta **não consegue julgar sozinha**. Ela não diz "isto está errado". Diz "alguém confira isto". A partir do fim de 2026, a Sonar começou a **aposentar** essa categoria e a tratar tudo como issue.

> [!analogia] A janela aberta
>
> O vigia passa e vê uma **janela aberta**. Pode ser esquecimento, e pode ser alguém que pediu para arejar a tinta. Ele não fecha nem chama a polícia: **anota e pergunta**. Com o tempo, a pilha de bilhetes "conferir janela" cresceu tanto que ninguém lia. A empresa mudou a regra: janela aberta entra na mesma lista dos outros problemas, com prazo e responsável.

```animacao
janela-aberta-sonar
```

## A diferença

| | Vulnerabilidade | Security hotspot |
| --- | --- | --- |
| O que a ferramenta diz | "Isto está errado" | "Isto merece um olhar" |
| Exemplo | Senha escrita no código | Sorteio com `Math.random()` |
| Por que não decide | Não há dúvida | Depende do uso: cor de botão ou senha temporária? |
| O que você faz | Corrige | Confere, e então corrige ou justifica |

O mesmo `Math.random()` é inofensivo para escolher uma frase de boas-vindas e grave para gerar um código de acesso. Nenhuma ferramenta adivinha qual é o seu caso.

## Os estados de um hotspot

| Estado | Significa |
| --- | --- |
| To review | Ninguém olhou ainda |
| Acknowledged | Olharam, há risco, e vai ser tratado depois |
| Fixed | Foi corrigido |
| Safe | Olharam, e ali não há perigo |

No quality gate padrão, a condição pedia 100% dos hotspots novos **revisados**. Não pedia que estivessem corrigidos: pedia que alguém tivesse olhado.

## O que mudou no fim de 2026

Quase ninguém revisava. Os hotspots ficavam em outra aba, com outros estados, fora da lista que o time lia. A Sonar decidiu unir tudo:

**De hotspot para issue**

```fluxo
A regra que criava hotspot passa a criar uma issue de segurança
A issue entra na lista comum, com gravidade e responsável
Os hotspots antigos podem ser migrados de uma vez
A aba de hotspots perde o sentido
```

Veja no servidor deste curso, com um arquivo que sorteia um código:

```js src/codigo.js
export function codigoDeRetirada() {
  const token = Math.floor(Math.random() * 10000)
  return token
}
```

```text o que a versão 26.12 criou
src/codigo.js:2  javascript:S2245  SECURITY MEDIUM
    Make sure that using this pseudorandom number generator is safe here.
hotspots: 0
```

Nenhum hotspot, e uma issue de segurança no lugar. Repare também no que a regra usou para desconfiar: a palavra `token`. O mesmo sorteio, guardado em uma variável chamada `posicao`, não foi apontado.

## Servidor antigo, com muitos hotspots

A partir da 26.11 existe uma chamada que converte os que já estão lá. Ela tem um **ensaio**, que só conta:

```bash
curl -s -u "$SONAR_TOKEN:" -X POST "$SONAR/api/hotspots/migrate_to_issues?dryRun=true" | jq
```

```text saída
{
  "dryRun": true,
  "migrated": 0,
  "skipped": 0,
  "projects": []
}
```

Rode o ensaio, avise o time de que a lista vai crescer e só então rode sem o `dryRun`.

```ramos
Math.random() apontado. E agora?
Gera senha, código ou token -> Troque por crypto.randomInt ou crypto.randomUUID
Escolhe cor, frase ou ordem de exibição -> Marque como aceito, com o motivo escrito
Não sei para que serve -> Procure quem chama a função antes de decidir
```

> [!nao] Números que mudam sem o código mudar
>
> Depois dessa migração, um projeto pode ganhar dezenas de issues e perder uma nota de um dia para o outro. Ninguém piorou o código. Mudou a régua. Anote a data, para não procurar culpado.

> [!atencao] A janela na lista certa
>
> Hotspot era o bilhete "alguém confira". Ninguém conferia. Agora a janela aberta está na mesma lista do resto, e a pergunta continua valendo: aqui, ela é perigosa?
