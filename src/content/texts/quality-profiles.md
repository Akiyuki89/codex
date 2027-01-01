> [!definicao]
>
> Um **quality profile** é o conjunto de regras **ligadas** para uma linguagem. O servidor já vem com perfis de fábrica, da família **Sonar way**. Projetos usam o perfil padrão, a menos que você escolha outro.

> [!analogia] O cardápio de exames
>
> O médico não pede **todos** os exames que existem. Há um pacote para o check-up, outro para o atleta, outro para a gestante. O pacote diz **o que procurar**. Quem diz se você pode viajar é outra conversa: o **resultado**, com um limite. Mudar o pacote não cura ninguém; só muda o que aparece no papel.

```animacao
pacote-de-exames-sonar
```

## Perfil e portão são coisas diferentes

| | Quality profile | Quality gate |
| --- | --- | --- |
| Pergunta | O que procurar? | O que reprova a entrega? |
| Contém | Regras | Condições, como "zero problemas novos" |
| Quantos por projeto | Um por **linguagem** | Um |
| De fábrica | Sonar way **core** | Sonar way |

O nome quase igual confunde muita gente.

## Os que já vêm

```bash
curl -s -u "$SONAR_TOKEN:" "$SONAR/api/qualityprofiles/search" |
  jq -r '.profiles[] | select(.language | IN("js","ts","java","py")) |
         "\(.languageName): \(.name), \(.activeRuleCount) regras"'
```

```text perfis de quatro linguagens
Java: Sonar way core, 263 regras
Java: Sonar way extended, 326 regras
Java: Sonar way comprehensive, 608 regras
Java: Sonar agentic AI, 463 regras
JavaScript: Sonar way core, 200 regras
JavaScript: Sonar way extended, 252 regras
JavaScript: Sonar way comprehensive, 425 regras
JavaScript: Sonar agentic AI, 364 regras
Python: Sonar way core, 235 regras
Python: Sonar way extended, 268 regras
Python: Sonar way comprehensive, 409 regras
Python: Sonar agentic AI, 306 regras
TypeScript: Sonar way core, 199 regras
TypeScript: Sonar way extended, 252 regras
TypeScript: Sonar way comprehensive, 440 regras
TypeScript: Sonar agentic AI, 376 regras
```

JavaScript e TypeScript têm perfis **separados**. Um projeto com as duas usa os dois.

O `Sonar agentic AI` aparece em algumas linguagens, pensado para código escrito por assistentes. Em janeiro de 2027 a documentação ainda não o explicava, e por isso ele fica fora da comparação a seguir.

## Enxuto, médio ou completo

| Perfil | Segurança | Confiabilidade | Manutenibilidade |
| --- | --- | --- | --- |
| Sonar way **core** | Todas | Da gravidade média para cima | Só as mais graves |
| Sonar way **extended** | Todas | Também as leves | Da gravidade alta para cima |
| Sonar way **comprehensive** | Todas | Todas as recomendadas | Todas as recomendadas |

Um servidor **novo** começa no `core`. Ele aponta pouco, e o que aponta importa. Por isso uma variável esquecida **não aparece** nele. O `comprehensive` é o antigo `Sonar way`, com outro nome, e quem atualizou um servidor antigo continua com ele.

O mesmo arquivo, com defeitos de tamanhos diferentes, em cada um:

```js src/troco.js
export function troco(pago, total) {
  var sobra = 1
  if (pago === pago) {
    return pago - total
  } else {
    return pago - total
  }
}
```

```text quantos problemas cada perfil aponta
core: 2  javascript:S3923, javascript:S6679
extended: 3  javascript:S3504, javascript:S3923, javascript:S6679
comprehensive: 4  javascript:S3504, javascript:S1481, javascript:S3923, javascript:S6679
```

**Neste curso, o servidor usa o `comprehensive`**, para você ver todos os tipos de problema. Para fazer igual no seu, abra o perfil em **Quality Profiles** e escolha **Set as Default**, uma linguagem por vez:

```bash
curl -s -u "$SONAR_TOKEN:" -X POST "$SONAR/api/qualityprofiles/set_default" \
  -d language=js --data-urlencode "qualityProfile=Sonar way comprehensive"
```

```ramos
Com qual eu começo?
Projeto novo, time pequeno -> comprehensive: a lista nasce vazia e fica vazia
Código antigo, enorme -> core: poucos avisos, e todos importam
O time reclamou de barulho -> Desça um nível antes de desligar a ferramenta
```

## Crie o do time

Os perfis de fábrica são só de leitura, para poder ser atualizado. Crie o seu como **filho** dele: ele recebe tudo do pai e guarda só as suas diferenças.

```bash
curl -s -u "$SONAR_TOKEN:" -X POST "$SONAR/api/qualityprofiles/create" \
  -d language=js -d name="Oficina" | jq -r '.profile.name'
curl -s -u "$SONAR_TOKEN:" -X POST "$SONAR/api/qualityprofiles/change_parent" \
  -d language=js -d qualityProfile="Oficina" -d parentQualityProfile="Sonar way comprehensive"
```

```text o perfil novo
Oficina
Sonar way core: 200 regras, pai: nenhum
Sonar way extended: 252 regras, pai: nenhum
Sonar way comprehensive: 425 regras, pai: nenhum
Oficina: 425 regras, pai: Sonar way comprehensive
Sonar agentic AI: 364 regras, pai: nenhum
```

Na tela, é em **Quality Profiles**, botão **Create**, opção de estender um perfil.

## Ligue ao projeto

```bash
curl -s -u "$SONAR_TOKEN:" -X POST "$SONAR/api/qualityprofiles/add_project" \
  -d language=js -d qualityProfile="Oficina" -d project=oficina
```

Ou marque o perfil como **padrão**, e todo projeto sem escolha própria passa a usá-lo.

```ramos
Filho ou cópia?
Quero acompanhar as regras novas de fábrica -> Filho
Preciso que nada mude sem a minha aprovação -> Cópia, e revise a cada atualização
Só quero desligar uma regra -> Filho
Só quero desligar em um arquivo -> Não mexa no perfil: exclua o arquivo daquela regra
```

> [!nao] Mudou o perfil, mudou a régua
>
> Ligar cem regras hoje faz aparecer centenas de problemas em código antigo amanhã. O SonarQube tenta datá-los pela idade da linha, para não reprovar o código novo por isso. Ainda assim, avise o time antes.

> [!atencao] O pacote de exames
>
> O perfil escolhe o que procurar. O portão decide se você viaja. Comece pelo pacote de fábrica e mude aos poucos.
